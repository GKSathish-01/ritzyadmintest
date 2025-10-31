import { useState, useMemo, useEffect } from 'react';
import {
  Grid2 as Grid,
  Typography,
  TextField,
  MenuItem,
  Button,
  Box,
  Paper,
  InputAdornment,
  useTheme,
  useMediaQuery,
  TablePagination
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Search as SearchIcon } from '@mui/icons-material';
import DateRangePicker from 'ui-component/extended/DateRangePicker';
import useConfig from 'hooks/useConfig';

// Import separated data and columns
import { getBetListColumns } from './columns';
import { tablesData, statusData, apiService } from '../mockData';
import { getDataGridTheme, getDataGridProps } from 'themes/dataGridTheme';
import ResultDetailsModal from './modals/ResultDetailsModal';
import OperatorResponseModal from './modals/OperatorResponseModal';

const BetList = () => {
  const theme = useTheme();
  const { mode } = useConfig();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Local state for filters
  const [filters, setFilters] = useState({
    dateRange: {
      startDate: new Date(new Date().setDate(new Date().getDate() - 7)),
      endDate: new Date()
    },
    selectedGame: 'all',
    selectedTable: 'all',
    selectedStatus: 'all',
    searchOperatorId: '',
    searchUserId: '',
    searchRoundId: '',
    searchBetId: ''
  });

  // State for table data and pagination
  const [betData, setBetData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [pageLimit, setPageLimit] = useState(10);
  const [totalRows, setTotalRows] = useState(0);

  // Data from imported mock data (will be replaced with API calls)
  const [games, setGames] = useState([]);
  const [tables, setTables] = useState(tablesData);
  const [statuses, setStatuses] = useState(statusData.map(status => ({
    value: status.StatusId,
    label: status.StatusName
  })));

  // Modal states
  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [operatorModalOpen, setOperatorModalOpen] = useState(false);
  const [selectedBetData, setSelectedBetData] = useState(null);

  // Event handlers for modals
  const handleResultDetails = (row) => {
    console.log('Opening result details for:', row);
    setSelectedBetData(row);
    setResultModalOpen(true);
  };

  const handleOperatorResponse = (row) => {
    console.log('Opening operator response for:', row);
    setSelectedBetData(row);
    setOperatorModalOpen(true);
  };

  const handleCloseResultModal = () => {
    setResultModalOpen(false);
    setSelectedBetData(null);
  };

  const handleCloseOperatorModal = () => {
    setOperatorModalOpen(false);
    setSelectedBetData(null);
  };

  // Table columns configuration - imported from separate file
  const columns = useMemo(() => getBetListColumns(handleResultDetails, handleOperatorResponse), [handleResultDetails, handleOperatorResponse]);

  // Load games data from API
  const loadGamesData = async () => {
    try {
      const fetchedGamesData = await apiService.getGames();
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
      loadBetData();
    }
  }, [page, pageLimit]);

  // Load bet data using API service
  const loadBetData = async () => {
    setLoading(true);
    try {
      const paginationParams = { page, pageSize: pageLimit };
      const response = await apiService.getBets(filters, paginationParams);
      setBetData(response.data);
      if(response.page==1){
      setTotalRows(response.total);
    }
    } catch (error) {
      console.error('Error loading bet data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Event handlers
  const handleApplyFilters = () => {
    console.log('Applying filters:', filters);
    setPage(0); // Reset to first page when applying filters
    loadBetData();
  };

  const handleChange = (_, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setPageLimit(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
 
      <Box sx={{ width: '100%' }}>
        <Box>
          <Typography variant="h4" sx={{ mb: 1 }}>
            Bet List
          </Typography>
        </Box>
        {/* Filter Section */}
        <Paper
          elevation={1}
          sx={{
            p: 1,
            mb: 1,
            bgcolor: 'background.default'
          }}
        >
          {/* Top Filter Row */}
          <Grid container spacing={isMobile ? 1 : 2} alignItems="center" sx={{ mb: 1,mt:1 }}>
            <Grid item xs={12} sm={6} md={6} lg={6}>
              <DateRangePicker
                value={filters.dateRange}
                onChange={(newDateRange) => handleFilterChange('dateRange', newDateRange)}
                label="Date Range"
                size="small"
                fullWidth
              />
            </Grid>

            <Grid item xs={12} sm={6} md={6} lg={6}>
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

            <Grid item xs={12} sm={6} md={3} lg={2.3}>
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

            <Grid item xs={12} sm={6} md={3} lg={3}>
              <TextField
                select
                fullWidth
                size="small"
                label="Status"
                value={filters.selectedStatus}
                onChange={(e) => handleFilterChange('selectedStatus', e.target.value)}
              >
                {statuses.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>

          {/* Search Fields Row */}
          <Grid container spacing={isMobile ? 1 : 2} alignItems="center" sx={{ mb: 2 }}>
            <Grid item xs={12} sm={6} md={3} lg={3}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search Operator Id"
                value={filters.searchOperatorId}
                onChange={(e) => handleFilterChange('searchOperatorId', e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon color="action" />
                      </InputAdornment>
                    )
                  }
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3} lg={3}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search User Id/Name"
                value={filters.searchUserId}
                onChange={(e) => handleFilterChange('searchUserId', e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon color="action" />
                      </InputAdornment>
                    )
                  }
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3} lg={3}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search Round Id"
                value={filters.searchRoundId}
                onChange={(e) => handleFilterChange('searchRoundId', e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon color="action" />
                      </InputAdornment>
                    )
                  }
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={2} lg={2.4}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search Bet Id"
                value={filters.searchBetId}
                onChange={(e) => handleFilterChange('searchBetId', e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon color="action" />
                      </InputAdornment>
                    )
                  }
                }}
              />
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

        {/* Data Table */}
        <Paper elevation={1}>
          <DataGrid
            rows={betData}
            columns={columns}
            loading={loading}
            rowCount={totalRows}
            sx={{
              ...getDataGridTheme(mode),
              height: "auto"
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

        {/* Modals */}
        <ResultDetailsModal
          open={resultModalOpen}
          onClose={handleCloseResultModal}
          betData={selectedBetData}
          dateRange={filters.dateRange}
        />

        <OperatorResponseModal
          open={operatorModalOpen}
          onClose={handleCloseOperatorModal}
          betData={selectedBetData}
        />
      </Box>
    );
};

export default BetList;







