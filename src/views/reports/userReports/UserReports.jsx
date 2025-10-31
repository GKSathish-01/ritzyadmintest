import { useState, useEffect } from 'react';
import {
  Grid2 as Grid,
  Typography,
  TextField,
  Button,
  Box,
  CircularProgress,
  Alert,
  Paper,
  Autocomplete,
  IconButton,
  useTheme,
  useMediaQuery
} from '@mui/material';
import { Info as InfoIcon, ArrowForwardIos, ArrowBackIos } from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import DateRangePicker from 'ui-component/extended/DateRangePicker';
import { getUsers } from '../../../services/userService';
import { getUserDetails } from '../../../utils/jwtDecode';
import { getLoginLogsColumns } from './columns';
import { apiService } from '../mockData'; // or your actual service
import PermissionWrapper from '../../../utils/PermissionWrapper';
import { getDataGridTheme, getDataGridProps } from 'themes/dataGridTheme';
import useConfig from 'hooks/useConfig';

function LoginLogs() {
  const [loginData, setLoginData] = useState({
    items: [],
    pagination: { totalPages: 0, currentPage: 0, totalItems: 0, limit: 0 }
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [limit] = useState(20);
  const [userList, setUserList] = useState([]);

  const theme = useTheme();
  const { mode } = useConfig();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const userDetails = getUserDetails();
  const [searchApplied, setSearchApplied] = useState(false);


  const [filters, setFilters] = useState({
    userId: '',
    startDate: new Date(new Date().setDate(new Date().getDate() - 7)),
    endDate: new Date()
  });

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };


const loadLoginLogs = async (pageNum = page, applyFilters = false) => {
  setLoading(true);
  setError(null);

  if (applyFilters) {
    setSearchApplied(true);
  }

  try {
    const params = {
      page: pageNum,
      limit
    };

    if (applyFilters || filters.userId || filters.startDate || filters.endDate) {
      if (filters.userId) params.userId = filters.userId;
      if (filters.startDate) params.start = Math.floor(filters.startDate.getTime() / 1000);
      if (filters.endDate) params.end = Math.floor(filters.endDate.getTime() / 1000);
    }

    const response = await apiService.getLoginLogs(params, { page: pageNum, pageSize: limit });

    if (response.status === 'success') {
      setLoginData({
        items: response.items,
        pagination: {
          totalPages: response.meta.pages,
          currentPage: response.meta.page,
          totalItems: response.meta.total,
          limit: response.meta.limit
        }
      });
      setPage(pageNum);
    } else {
      setError(response.error || 'Failed to fetch login logs');
    }
  } catch (err) {
    setError('Network error occurred');
  } finally {
    setLoading(false);
  }
};

  const loadUsers = async () => {
    try {
      const uid = userDetails?.user_id;
      const response = await getUsers(uid, 'US', 'active', '', '', 1, 100);
      if (response.status === 'success' && response.data?.users) {
        const formatted = response.data.users.map((u) => ({
          id: u.user_id,
          label: `${u.email} (${u.username || u.user_id})`
        }));
        formatted.unshift({ id: '', label: '' });
        setUserList(formatted);
      }
    } catch (err) {
      setUserList([{ id: '', label: '' }]);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

 const handleSearch = () => {
  setPage(0);
  setSearchApplied(true); // Mark that a search was made
  loadLoginLogs(0, true);
};

const handleClearFilters = () => {
  setFilters({
    userId: '',
    startDate: new Date(new Date().setDate(new Date().getDate() - 7)),
    endDate: new Date()
  });
  setPage(0);
  setSearchApplied(false); // Reset search state
  loadLoginLogs(0, false);
};


  const selectedUser = userList.find((user) => user.id === filters.userId);

  const hasActiveFilters = filters.userId || filters.startDate || filters.endDate;

  return (
    <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
    <Box
      sx={{
                top: '10',

        zIndex: 1,
        mb:1,

      }}
    >
      <Typography variant="h4" sx={{ mb: 1 , fontWeight: 'bold' }}>
        Login Logs
      </Typography>

      <Paper elevation={1} sx={{ p: 1.5 }}>
        <Grid container spacing={1}
        sx={{ display:'flex',flexDirection: {
            xs: 'column', // mobile
            sm: 'row'
          },
          alignItems: 'center',}}
        >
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
          <Grid xs={12} sm={6} md={3}>
            <Autocomplete
              options={userList}
              getOptionLabel={(o) => o.label}
              value={selectedUser || null}
              sx={{ minWidth: { xs: 250, sm: 220 } }}
              onChange={(e, value) => handleFilterChange('userId', value ? value.id : '')}
              renderInput={(params) => <TextField {...params} label="Select User" size="small"               sx={{ minWidth: { xs: 250, sm: 220 } }}
 />}
            />
          </Grid>
          <Grid xs={12} md={2}>
            {/* <PermissionWrapper allowedRoles={['SAD', 'AD', 'SA', 'AG']} allowedPermissions={['WRITE']}> */}
              <Button fullWidth variant="contained" onClick={handleSearch} disabled={loading} sx={{ bgcolor: 'secondary.main' }}>
                {loading ? <CircularProgress size={24} /> : 'Apply Filters'}
              </Button>
            {/* </PermissionWrapper> */}
          </Grid>
        </Grid>
      </Paper>
    </Box>
   <Box
      sx={{
        flex: 1,
        overflowY: 'auto',
        maxHeight: 'calc(100vh - 200px)',
        width: '100%'
      }}
    >
      {loginData?.items?.length > 0 && (
        <Paper elevation={1} >
          <Box sx={{ height: 'auto' }}>
            <DataGrid
              rows={loginData?.items || []}
              columns={getLoginLogsColumns()}
              getRowId={(row) => row._id || `${row.user_id}-${row.login_time}`}
              loading={loading}
              sx={{
                ...getDataGridTheme(mode),
                height: userDetails.length,
                '& .MuiDataGrid-virtualScroller': {
                  // maxHeight: 'calc(10 * 52px + 56px)'
                      maxHeight: {md: '60vh' }  // responsive for screen size

                },
                '& .MuiDataGrid-cell': {
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center'
                },
                '& .MuiDataGrid-columnHeaderTitle': {
                  fontWeight: 'bold',
                  whiteSpace: 'normal',
                  lineHeight: 1.2,
                  textAlign: 'center'
                }
              }}
              {...getDataGridProps(loginData)}
              hideFooterPagination
              hideFooter
            />
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1, }}>
            <IconButton
              onClick={() => loadLoginLogs(page - 1, hasActiveFilters)}
              disabled={( page +1) <= 1}
              sx={{
                bgcolor: 'secondary.main',
                color: '#fff',
                width: 32,
                height: 32,
                borderRadius: '4px',
                fontSize: '0.8rem',
                '&:hover': {
                  bgcolor: 'secondary.dark'
                },
                '&.Mui-disabled': {
                  bgcolor: '#ccc',
                  color: '#666'
                }
              }}
            >
              <ArrowBackIos sx={{ fontSize: 16 }} />
            </IconButton>
            <Typography variant="contained" sx={{ alignSelf: 'center' }}>
              Page {page+1} of {loginData.pagination?.totalPages || 1} (Showing {loginData.pagination.limit} per page)
            </Typography>
            <IconButton
              disabled={(page+1) >= (loginData.pagination?.totalPages)}
              onClick={() => loadLoginLogs(page + 1, hasActiveFilters)}
              sx={{
                bgcolor: 'secondary.main',
                color: '#fff',
                width: 32,
                height: 32,
                borderRadius: '4px',
                fontSize: '0.8rem',
                '&:hover': {
                  bgcolor: 'secondary.dark'
                },
                '&.Mui-disabled': {
                  bgcolor: '#ccc',
                  color: '#666'
                }
              }}
            >
              <ArrowForwardIos sx={{ fontSize: 16 }} />
            </IconButton>
          </Box>
        </Paper>
      )}
      </Box>

 {!loading && (
  <>
    {loginData?.items?.length > 0 ? null : searchApplied ? (
      <Paper sx={{ color: 'secondary.main', textAlign: 'center', padding: 1 }}>
        <Box>
          <InfoIcon sx={{ fontSize: 32, color: 'secondary.main', mb: 2 }} />
          <Typography variant="h6" sx={{ mb: 1, color: 'text.color' }}>
            No data available
          </Typography>
        </Box>
      </Paper>
    ) : (
      <Paper sx={{ color: 'secondary.main', textAlign: 'center', padding: 1 }}>
        <Box>
          <InfoIcon sx={{ fontSize: 32, color: 'secondary.main', mb: 2 }} />
          <Typography variant="h6" sx={{ mb: 1, color: 'text.color' }}>
            Search with User Id
          </Typography>
        </Box>
      </Paper>
    )}
  </>
)}


    </Box>
  );
}

export default LoginLogs;
