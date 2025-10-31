import { useState, useMemo, useEffect } from 'react';
import {
  Grid2 as Grid,
  Typography,
  TextField,
  MenuItem,
  Button,
  Box,
  Paper,
  useTheme,
  useMediaQuery,
  TablePagination
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import DateRangePicker from 'ui-component/extended/DateRangePicker';
import useConfig from 'hooks/useConfig';

// Import separated data and columns
import { getGameReportsColumns } from './columns';
import { tablesData, apiService } from '../mockData';
import { getDataGridTheme, getDataGridProps } from 'themes/dataGridTheme';

function GameReports() {
  const theme = useTheme();
  const { mode } = useConfig();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [filters, setFilters] = useState({
    dateRange: {
      startDate: new Date(new Date().setDate(new Date().getDate() - 7)),
      endDate: new Date()
    },
    selectedOperator: 'all',
    selectedGame: 'all',
    selectedTable: 'all'
  });
  // State for table data and pagination
  const [betData, setBetData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [pageLimit, setPageLimit] = useState(10);
  const [totalRows, setTotalRows] = useState(0);
  // Data from imported mock data (will be replaced with API calls)
  const [games, setGames] = useState([]);
  const [operators, setOperators] = useState([]);
  const [tables] = useState(tablesData);

  // Table columns configuration - imported from separate file
   const columns = useMemo(() => getGameReportsColumns());

  const loadGamesData = async () => {
    try {
      const fetchedGamesData = await apiService.getGames();
      const fetchedOperatorsData = await apiService.getOperators();
      console.log(fetchedOperatorsData);
      setOperators(fetchedOperatorsData);
      setGames(fetchedGamesData);
    } catch (error) {
      console.error('Error loading games:', error);
      // Fallback to basic "All Games" option if API fails
    }
  };
  // Load initial data on component mount
  useEffect(() => {
    // Only load games data, not bet data (bet data loads only when Apply is clicked)
    loadGamesData();
  }, []);

  // Reload data when pagination changes
  useEffect(() => {
    if (betData.length > 0 || totalRows > 0) {
      loadGameReportsData();
    }
  }, [page, pageLimit]);

  // Load game reports data using API service
  const loadGameReportsData = async () => {
    setLoading(true);
    try {
      const paginationParams = { page, pageSize: pageLimit };
      const response = await apiService.getGameReports(filters, paginationParams);
      setBetData(response.data);
      if(response.page == 1){
        setTotalRows(response.total);
      }
    } catch (error) {
      console.error('Error loading game reports data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFilters = () => {
    console.log('Applying filters:', filters);
    setPage(0); // Reset to first page when applying filters
    loadGameReportsData();
  };

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  // Pagination handlers
  const handleChange = (_, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setPageLimit(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Box>
        <Typography variant="h4" sx={{ m: 2 }}>
          Game Reports
        </Typography>
      </Box>
      <Paper
        elevation={1}
        sx={{
          p: 1,
          mb: 1,
          bgcolor: 'background.default'
        }}
      >
        <Grid container spacing={isMobile ? 1 : 2} alignItems="center" sx={{ mb: 1, mt: 1 }}>
          <Grid item xs={12} sm={6} md={4} lg={4}>
            <DateRangePicker
              value={filters.dateRange}
              onChange={(newDateRange) => handleFilterChange('dateRange', newDateRange)}
              label="Date Range"
              size="small"
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={6} md={2} lg={2.4}>
            <TextField
              select
              fullWidth
              size="small"
              label="Operators"
              value={filters.selectedOperator}
              onChange={(e) => handleFilterChange('selectedOperator', e.target.value)}
            >
              {operators.map((op) => (
                <MenuItem key={op.OperatorId} value={op.OperatorId}>
                  {op.OperatorName}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6} md={2} lg={2.4}>
            <TextField
              select
              fullWidth
              size="small"
              label="Games"
              value={filters.selectedGame}
              onChange={(e) => handleFilterChange('selectedGame', e.target.value)}
            >
              {games.map((game) => (
                <MenuItem key={game.GameId || game.id} value={game.GameId || game.id}>
                  {game.GameName || game.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6} md={2} lg={2.4}>
            <TextField
              select
              fullWidth
              size="small"
              label="Tables"
              value={filters.selectedTable}
              onChange={(e) => handleFilterChange('selectedTable', e.target.value)}
            >
              <MenuItem value="all">All Tables</MenuItem>
              {tables.map((table) => (
                <MenuItem key={table.TableId || table.id} value={table.TableId || table.id}>
                  {table.TableName || table.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={12} md={2} lg={2.4}>
            <Button
              fullWidth
              variant="contained"
              onClick={handleApplyFilters}
              disabled={loading}
              sx={{
                bgcolor: 'secondary.main',
                py: isMobile ? 1.5 : 1,
                minHeight: isMobile ? '48px' : 'auto'
              }}
            >
              Apply
            </Button>
          </Grid>
        </Grid>
      </Paper>
      <Paper elevation={1}>
        <DataGrid
          getRowId={(data) => `${data.game_name}`}
          rows={betData}
          columns={columns}
          loading={loading}
          rowCount={totalRows}
          sx={{
            ...getDataGridTheme(mode),
            height: "auto",
            minHeight: "auto"
          }}
          {...getDataGridProps(betData)}
          hideFooterPagination
          hideFooter={true}
        />
        <Box display={'flex'} justifyContent={'flex-end'}>
          <TablePagination
            component="div"
            count={totalRows}
            page={page}
            onPageChange={handleChange}
            rowsPerPage={pageLimit}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </Box>
      </Paper>
    </Box>
  );
}

export default GameReports;
