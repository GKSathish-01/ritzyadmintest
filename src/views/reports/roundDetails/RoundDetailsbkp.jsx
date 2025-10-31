import { useState, useEffect } from 'react';
import {
  Grid2 as Grid,
  Typography,
  TextField,
  Button,
  Box,
  Chip,
  CircularProgress,
  Alert,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Autocomplete,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  useTheme,
  useMediaQuery
} from '@mui/material';
import { Info as InfoIcon, Close as CloseIcon, Visibility as ViewIcon, ArrowForwardIos, ArrowBackIos } from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import { getRoundDetailsColumns } from './columns';
import { getDataGridTheme, getDataGridProps } from 'themes/dataGridTheme';
import useConfig from 'hooks/useConfig';
import { apiService } from '../mockData';
import ViewModal from './modals/Viewmodal';
import { getUsers } from '../../../services/userService';
import { getUserDetails } from '../../../utils/jwtDecode';
import PermissionWrapper from '../../../utils/PermissionWrapper';
import DateRangePicker from 'ui-component/extended/DateRangePicker';

function RoundDetails() {
  const [roundId, setRoundId] = useState('');
  const [gameName, setGameName] = useState(''); // New state for game name
  const [roundData, setRoundData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [selectedRow, setSelectedRow] = useState(null);
  const [open, setOpen] = useState(false);

  const [openDialog, setOpenDialog] = useState(null);
  const theme = useTheme();
  const { mode } = useConfig();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const userDetails = getUserDetails();

  const [filters, setFilters] = useState({
    type: '',
    userId: '',
    startDate: new Date(new Date().setDate(new Date().getDate() - 7)),
    endDate: new Date()
  });
  const [userList, setUserList] = useState([]);

  // Helper function to update filters
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  // Load round details data with all filters
  const loadRoundDetails = async (pageNum = 1, applyFilters = false) => {
    setLoading(true);
    setError(null);

    try {
      const params = { page: pageNum, limit };

      // Apply filters only if explicitly requested or if any filter has a value
      const hasActiveFilters = roundId.trim() || gameName.trim() || filters.userId || 
        (applyFilters && (filters.startDate || filters.endDate));

      if (hasActiveFilters || applyFilters) {
        // Add round ID filter
        if (roundId.trim()) {
          params.roundId = roundId.trim();
        }

        // Add game name filter (using tableName parameter based on API)
        if (gameName.trim()) {
          params.tableName = gameName.trim();
        }

        // Add user filter
        if (filters.userId) {
          params.userId = filters.userId;
        }

        // Add date range filters (convert to epoch milliseconds)
        if (filters.startDate) {
          params.startDate = filters.startDate.getTime();
        }
        if (filters.endDate) {
          params.endDate = filters.endDate.getTime();
        }
      }

      console.log('API params:', params); // Debug log

      const response = await apiService.getRoundDetails(params);

      if (response.success) {
        setRoundData(response.data);
        setPage(pageNum);
      } else {
        setError(response.error || 'Failed to fetch round details');
      }
    } catch (error) {
      console.error('Error loading round details:', error);
      setError('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  // Load all data on component mount
  // useEffect(() => {
  //   loadRoundDetails(1, false);
  // }, []);

  // Handle search/apply filters
  const handleSearch = () => {
    setPage(1); // Reset to first page when applying new filters
    loadRoundDetails(1, true);
  };

  // Clear all filters and reload all data
  const handleClearFilters = () => {
    setRoundId('');
    setGameName('');
    setFilters({
      type: '',
      userId: '',
      startDate: new Date(new Date().setDate(new Date().getDate() - 7)),
      endDate: new Date()
    });
    setPage(1);
    loadRoundDetails(1, false);
  };

  // Auto-search when individual fields are cleared
  useEffect(() => {
    if (!roundId.trim() && !gameName.trim() && !filters.userId) {
      loadRoundDetails(1, false);
    }
  }, [roundId, gameName, filters.userId]);

  const handleS2Action = (row) => {
    setSelectedRow({
      requestKey: 'placebet_req_raw_body',
      raw_payload: row.placebet_req_raw_body,
      responseKey: 'placebet_req_response',
      response: row.placebet_req_response
    });
    setOpen(true);
  };

  const handlereportDetails = (row) => {
    setSelectedRow({
      requestKey: 'settlement_req_raw_body',
      raw_payload: row.settlement_req_raw_body,
      responseKey: 'settlement_req_response',
      response: row.settlement_req_response
    });
    setOpen(true);
  };

  const loadUsers = async () => {
    try {
      setLoading(true);
      let formattedUsers = [];

      if (userDetails) {
        const userId = userDetails.user_id;
        const response = await getUsers(userId, 'US', 'active', 'WRITE', '', 1, 100);

        if (response.status === 'success' && response.data?.users) {
          formattedUsers = response.data.users.map((user) => ({
            id: user.user_id,
            label: `${user.email} (${user.username || user.user_id})`,
            role: 'US'
          }));
        }

        formattedUsers.unshift({ id: '', label: '', role: 'all' });
        setUserList(formattedUsers);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      // toast.error('Failed to load users');
      setUserList([{ id: '', label: '', role: 'all' }]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleUserSelection = (event, value) => {
    setFilters((prev) => ({ ...prev, userId: value ? value.id : '' }));
  };

  const selectedUser = userList.find((user) => user.id === filters.userId);

  const formatDateTime = (timestamp) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp).toLocaleString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZoneName: 'short'
    });
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'closed':
        return 'success';
      case 'open':
        return 'warning';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const handleOpenDialog = (dialogType) => {
    setOpenDialog(dialogType);
  };

  const handleCloseDialog = () => {
    setOpenDialog(null);
  };

  // Check if any filters are applied
  const hasActiveFilters = roundId.trim() || gameName.trim() || filters.userId || 
    filters.startDate || filters.endDate;

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header */}
      <Typography variant="h4" sx={{ m: 3, fontWeight: 'bold' }}>
        Round Details
      </Typography>

      {/* Search Section */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid xs={12} sm={6} md={3}>
            <DateRangePicker
              value={{ startDate: filters.startDate, endDate: filters.endDate }}
              onChange={(newDateRange) => {
                handleFilterChange('startDate', newDateRange.startDate);
                handleFilterChange('endDate', newDateRange.endDate);
              }}
              label="Date Range"
              size="small"
              sx={{ minWidth: { xs: 250, sm: 250 } }}
            />
          </Grid>
          
          <Grid xs={12} md={3}>
            <TextField
              fullWidth
              label="Round ID"
              placeholder="Enter Round ID"
              value={roundId}
              onChange={(e) => {
                const value = e.target.value;
                setRoundId(value);
              }}
              variant="outlined"
              size="small"
              sx={{ minWidth: { xs: 250, sm: 250 } }}
            />
          </Grid>
          
          <Grid xs={12} md={3}>
            <TextField
              fullWidth
              label="Game Name"
              placeholder="Enter Game Name"
              value={gameName}
              onChange={(e) => {
                const value = e.target.value;
                setGameName(value);
              }}
              variant="outlined"
              size="small"
              sx={{ minWidth: { xs: 250, sm: 250 } }}
            />
          </Grid>
          
          <Grid xs={12} sm={12} md={3}>
            <Autocomplete
              sx={{ minWidth: { xs: 250, sm: 250 } }}
              options={userList}
              getOptionLabel={(option) => option.label}
              value={selectedUser || null}
              onChange={handleUserSelection}
              loading={loading}
              renderInput={(params) => <TextField {...params} label="Select User" size="small" />}
            />
          </Grid>
          
          <Grid xs={12} md={2}>
                        <PermissionWrapper allowedRoles={['SAD', 'AD', 'SA', 'AG']} allowedPermissions={['WRITE']}>
            
            <Button
              fullWidth
              variant="contained"
              onClick={handleSearch}
              disabled={loading}
              sx={{
                bgcolor: 'secondary.main',
                py: isMobile ? 0 : 1,
                minHeight: isMobile ? '38px' : 'auto'
              }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Apply Filters'}
            </Button>
            </PermissionWrapper>
          </Grid>
          
     
        </Grid>

    
      </Paper>

      {/* Error Display */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {roundData?.items && roundData.items.length > 0 && (
        <Paper elevation={1} sx={{ width: '100%', overflowX: 'auto' }}>
          <Box sx={{ minWidth: '900px' }}>
            <DataGrid
              rows={roundData?.items || []}
              columns={getRoundDetailsColumns(handlereportDetails, handleS2Action)}
              getRowId={(row) => `${row.round_id}-${row.user_id}`}
              loading={loading}
              sx={{
                ...getDataGridTheme(mode),
                minHeight: Math.max(roundData?.items?.length),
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
              {...getDataGridProps(roundData?.items || [])}
              hideFooterPagination
              hideFooter={true}
            />
          </Box>
          
          {/* Pagination Buttons */}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 2, gap: 2 }}>
            <IconButton
              onClick={() => loadRoundDetails(page - 1, hasActiveFilters)}
              disabled={page <= 1}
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
            <Typography variant="body2" sx={{ alignSelf: 'center' }}>
              Page {page} of {roundData.pagination?.totalPages || 1} (Showing {limit} per page)
            </Typography>
            <IconButton
              disabled={page >= (roundData.pagination?.totalPages || 1)}
              onClick={() => loadRoundDetails(page + 1, hasActiveFilters)}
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
          <ViewModal open={open} onClose={() => setOpen(false)} data={selectedRow} />
        </Paper>
      )}

      {/* No Data State */}
      {roundData?.items && roundData.items.length === 0 && !loading && (
        <Paper
          elevation={1}
          sx={{
            p: 6,
            textAlign: 'center',
            bgcolor: 'grey.50',
            border: '2px dashed',
            borderColor: 'grey.300'
          }}
        >
          <InfoIcon sx={{ fontSize: 64, color: 'grey.400', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
            No Data Found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {hasActiveFilters 
              ? 'No round details found matching your filter criteria. Try adjusting your filters.'
              : 'No round details available at the moment.'
            }
          </Typography>
        </Paper>
      )}

      {/* Empty State - Initial Load */}
      {!roundData && !loading && !error && (
        <Paper
          elevation={1}
          sx={{
            p: 6,
            textAlign: 'center',
            bgcolor: 'grey.50',
            border: '2px dashed',
            borderColor: 'grey.300'
          }}
        >
          <InfoIcon sx={{ fontSize: 64, color: 'grey.400', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
            Round Details
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Use the filters above to search for specific round details or view all data
          </Typography>
        </Paper>
      )}
    </Box>
  );
}

export default RoundDetails;