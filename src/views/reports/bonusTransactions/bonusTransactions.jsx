import { useState, useMemo, useEffect } from 'react';
import {
  Grid2 as Grid,
  Typography,
  TextField,
  Button,
  Box,
  Paper,
  useTheme,
  useMediaQuery,
  Autocomplete,
  IconButton
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { ArrowBackIos, ArrowForwardIos } from '@mui/icons-material';
import DateRangePicker from 'ui-component/extended/DateRangePicker';
import useConfig from 'hooks/useConfig';
import { toast } from 'react-toastify';

import { getBonusColumns } from './columns';
import { apiService } from '../mockData';
import { getUsers } from '../../../services/userService';
import { getUserDetails } from '../../../utils/jwtDecode';
import { getDataGridTheme, getDataGridProps } from 'themes/dataGridTheme';
import PermissionWrapper from '../../../utils/PermissionWrapper';


function BonusTransactions() {
  const theme = useTheme();
  const { mode } = useConfig();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const userDetails = getUserDetails();

  const [filters, setFilters] = useState({
    type: 'all',
    userId: '',
    startDate: new Date(new Date().setDate(new Date().getDate() - 7)),
    endDate: new Date()
  });

  const [transactions, setTransactions] = useState([]);
  const [userList, setUserList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [pageLimit, setPageLimit] = useState(10);
  const [totalRows, setTotalRows] = useState(0);

  const columns = useMemo(() => getBonusColumns(), []);

  // Fetch only US role users
  const loadUsers = async () => {
    try {
      setLoading(true);
      let formattedUsers = [];

      if (userDetails) {
        const userId = userDetails.user_id;
        const response = await getUsers(userId, 'US', 'active', '', '', 1, 100);

        if (response.status === 'success' && response.data?.users) {
          formattedUsers = response.data.users.map((user) => ({
            id: user.user_id,
            label: `${user.email} (${user.username || user.user_id})`,
            role: 'US'
          }));
        }

        formattedUsers.unshift({
          id: '',
          label: '',
          role: 'all'
        });

        setUserList(formattedUsers);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      toast.error('Failed to load users');
      setUserList([{ id: '', label: ' ', role: 'all' }]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const loadCryptoTransactions = async () => {
    setLoading(true);
    try {
      const paginationParams = { page, pageSize: pageLimit };
      const queryFilters = {
        userId: filters.userId,
        startDate: filters.startDate ? filters.startDate.getTime() : '',
        endDate: filters.endDate ? filters.endDate.getTime() : ''
      };

      const response = await apiService.getBonusCredits(queryFilters, paginationParams);
console.log(response)
      setTransactions(response.items || []);
      setTotalRows(response.pagination?.total || 0);
    } catch (error) {
      console.error('Error loading crypto transactions:', error);
      toast.error(error.message || 'Failed to load crypto transactions');
      setTransactions([]);
      setTotalRows(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCryptoTransactions();
  }, [page, pageLimit, filters]);

  const handleApplyFilters = () => {
    setPage(0);
    loadCryptoTransactions();
  };

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleUserSelection = (_, value) => {
    setFilters((prev) => ({
      ...prev,
      userId: value ? value.id : ''
    }));
  };

  const handleNextPage = () => {
    const totalPages = Math.ceil(totalRows / pageLimit);
    if (page + 1 < totalPages) {
      setPage(page + 1);
    }
  };

  const handlePrevPage = () => {
    if (page > 0) {
      setPage(page - 1);
    }
  };

  const selectedUser = userList.find((user) => user.id === filters.userId);
console.log(transactions)
  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h4" sx={{ mb: 1,fontWeight: 'bold' }}>
        Bonus Credit Transactions
   
      </Typography>

      <Paper elevation={1} sx={{ p: 1.5, mb: 2, bgcolor: 'background.default' }}>
        <Grid container spacing={isMobile ? 1 : 1} 
        sx={{
          display: 'flex',
            flexDirection: {
            xs: 'column', // mobile
            sm: 'row'
          },
          alignItems: 'center',
        }}>
          <Grid xs={12} sm={6} md={3}>
            <DateRangePicker
              value={{ startDate: filters.startDate, endDate: filters.endDate }}
              onChange={(newDateRange) => {
                handleFilterChange('startDate', newDateRange.startDate);
                handleFilterChange('endDate', newDateRange.endDate);
              }}
              label="Date Range"
              size="small"
                            sx={{ minWidth: { xs: 250, sm: 220 } }}

            />
          </Grid>

          <Grid xs={12} sm={12} md={4}>
            <Autocomplete
              sx={{
                minWidth: { xs: 250, sm: 220 }
              }}
              options={userList}
              getOptionLabel={(option) => option.label}
              value={selectedUser || null}
              onChange={handleUserSelection}
              loading={loading}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select User"
                  size="small"
                  variant="outlined"
                />
              )}
              renderOption={(props, option) => (
                <Box component="li" {...props}>
                  <Typography variant="body2">{option.label}</Typography>
                </Box>
              )}
            />
          </Grid>

           <Grid xs={12} sm={12} md={3}>
            {/* <PermissionWrapper allowedRoles={['SAD', 'AD', 'SA', 'AG']} allowedPermissions={['WRITE']}> */}
              <Button
                fullWidth
                variant="contained"
                onClick={handleApplyFilters}
                disabled={loading}
                sx={{
                  bgcolor: 'secondary.main',
                  py: 0.7,
                  '&:hover': { bgcolor: 'secondary.dark' }
                }}
              >
                {loading ? 'Loading...' : 'Apply Filters'}
              </Button>
            {/* </PermissionWrapper> */}
          </Grid>
        </Grid>
      </Paper>

      <Paper elevation={1} sx={{ width: '100%', overflowX: 'auto'}}>
  {loading ? (
    <Typography align="center" variant="h6" sx={{ mb: 1, color: 'text.color',py:2 }}>
      Loading...
    </Typography>
  ) : transactions.length === 0 ? (
    <Box
      sx={{
        height: '20',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <Typography variant="h6" sx={{ m: 1, color: 'text.color' ,fontWeight:'bold'}}>
        No Transactions Found
      </Typography>
    </Box>
  ) : (
    <>
      <Box sx={{ minWidth: '800px' }}>
        <DataGrid
          getRowId={(row) => row.tx_id || `${row.created_at}-${row.user_id}`}
          rows={transactions}
          columns={columns}
          loading={loading}
          rowCount={totalRows}
          {...getDataGridProps(transactions)}
          sx={{
            ...getDataGridTheme(mode),
            height: transactions.length,
            '& .MuiDataGrid-cell': {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              fontSize: isMobile ? '0.6875rem' : '0.6875rem',
              padding:'0.65rem'
            },
            '& .MuiDataGrid-columnHeaderTitle': {
              fontWeight: 'bold',
              whiteSpace: 'normal',
              lineHeight: 1.2,
              textAlign: 'center',
              fontSize: isMobile ? '0.6875rem' : '0.6875rem'
            }
          }}
          hideFooter
        />
      </Box>

      {/* Custom Pagination */}
      <Box display="flex" justifyContent="flex-end" alignItems="center" sx={{ p: 1 }}>
        <IconButton
          onClick={handlePrevPage}
          disabled={page <= 0}
          sx={{
            bgcolor: 'secondary.main',
            color: '#fff',
            width: 32,
            height: 32,
            borderRadius: '4px',
            fontSize: '0.8rem',
            '&:hover': { bgcolor: 'secondary.dark' },
            '&.Mui-disabled': { bgcolor: '#ccc', color: '#666' }
          }}
        >
          <ArrowBackIos sx={{ fontSize: 16 }} />
        </IconButton>

        <Typography variant="body2" sx={{ mx: 1 }}>
          Page {page + 1} of {Math.max(1, Math.ceil(totalRows / pageLimit))} (Showing {pageLimit} per page)
        </Typography>

        <IconButton
          onClick={handleNextPage}
          disabled={page + 1 >= Math.ceil(totalRows / pageLimit)}
          sx={{
            bgcolor: 'secondary.main',
            color: '#fff',
            width: 32,
            height: 32,
            borderRadius: '4px',
            fontSize: '0.8rem',
            '&:hover': { bgcolor: 'secondary.dark' },
            '&.Mui-disabled': { bgcolor: '#ccc', color: '#666' }
          }}
        >
          <ArrowForwardIos sx={{ fontSize: 16 }} />
        </IconButton>
      </Box>
    </>
  )}
</Paper>

    </Box>
  );
}

export default BonusTransactions;
