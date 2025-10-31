
import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid2 as Grid,
  Paper,
  Typography,
  TextField,
  Button,
  CircularProgress,
  Autocomplete,
  IconButton,
  useTheme,
  Chip,
  Tooltip,
  useMediaQuery,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Divider,
  Tabs,
  Tab,
  Badge,
  InputAdornment
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { ArrowBackIos, ArrowForwardIos, Info as InfoIcon, Visibility as IconEye, Image } from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import DateRangePicker from 'ui-component/extended/DateRangePicker';
import { getUsers } from '../../services/userService';
import { getUserDetails } from '../../utils/jwtDecode';
import { dailyLoginApiService } from './mockData';
import useConfig from 'hooks/useConfig';
import { getDataGridTheme, getDataGridProps, getCommonCellStyle } from 'themes/dataGridTheme';
import PermissionWrapper from '../../utils/PermissionWrapper';

const Ticket = () => {
  const [dialogMode, setDialogMode] = useState("resolve"); // "resolve" or "view"
  const [ticketsData, setTicketsData] = useState({
    items: [],
    pagination: { totalPages: 0, currentPage: 1, totalItems: 0, limit: 20 }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [userList, setUserList] = useState([]);
  const [filters, setFilters] = useState({
    userId: '',
    status: '',
    startDate: new Date(new Date().setDate(new Date().getDate() - 7)),
    endDate: new Date()
  });
  const [searchApplied, setSearchApplied] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [dialogError, setDialogError] = useState(null);
  const [activeTab, setActiveTab] = useState('active'); // Tab state for Active/Resolved
  const [imageUrls, setImageUrls] = useState([]);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError] = useState(null);

  const theme = useTheme();
  const { mode } = useConfig();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const userDetails = getUserDetails();

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    const fetchImages = async () => {
      if (!selectedTicket?.images) return;
      setImageLoading(true);
      setImageError(null);

      try {
        const keys = Array.isArray(selectedTicket.images)
          ? selectedTicket.images
          : [selectedTicket.images];

        const urls = [];
        for (const key of keys) {
          const res = await dailyLoginApiService.getTicketImageUrl(key);
          if (res.success && res.data?.url) {
            urls.push(res.data.url);
          }
        }
        setImageUrls(urls);
      } catch (err) {
        console.error("Error fetching image URLs", err);
        setImageError("Failed to load images");
      } finally {
        setImageLoading(false);
      }
    };

    if (openDialog && dialogMode === "view") {
      fetchImages();
    } else {
      setImageUrls([]);
    }
  }, [openDialog, dialogMode, selectedTicket]);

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
      } else {
        setUserList([{ id: '', label: '' }]);
      }
    } catch (err) {
      console.error('Error loading users:', err);
      setUserList([{ id: '', label: '' }]);
    }
  };

  const loadTickets = async (pageNum = 1, applyFilters = false) => {
    setLoading(true);
    setError(null);

    if (applyFilters) {
      setSearchApplied(true);
    }

    try {
      const params = {
        page: pageNum,
        limit,
        status: activeTab === 'active' ? 'ACTIVE' : 'RESOLVED'
      };

      if (applyFilters || filters.userId || filters.status || filters.startDate || filters.endDate) {
        if (filters.userId) params.user_id = filters.userId;
        if (filters.status) params.status = filters.status;
        if (filters.startDate) params.start_date = Math.floor(filters.startDate.getTime() / 1000);
        if (filters.endDate) params.end_date = Math.floor(filters.endDate.getTime() / 1000);
      }

      const response = await dailyLoginApiService.getTickets(params);

      if (response.success) {
        setTicketsData({
          items: response.data.items || [],
          pagination: {
            totalPages: response.data.meta.pages || 1,
            currentPage: response.data.meta.page || pageNum,
            totalItems: response.data.meta.total || 0,
            limit: response.data.meta.limit || limit
          }
        });
        setPage(pageNum);
      } else {
        setError(response.error || 'Failed to fetch tickets');
      }
    } catch (err) {
      console.error('Error loading tickets:', err);
      setError('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleViewTicket = (row) => {
    setSelectedTicket(row);
    setResolutionNotes('');
    setDialogError(null);
    setDialogMode("view");
    setOpenDialog(true);
  };

  const handleResolveClick = (row) => {
    setSelectedTicket(row);
    setResolutionNotes('');
    setDialogMode("resolve");
    setDialogError(null);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedTicket(null);
    setResolutionNotes('');
    setDialogError(null);
  };

  const handleResolveTicket = async () => {
    if (!selectedTicket?.ticket_id) {
      setDialogError('No ticket selected');
      return;
    }

    if (!resolutionNotes.trim()) {
      setDialogError('Please fill the resolve text');
      return;
    }

    setLoading(true);
    try {
      const response = await dailyLoginApiService.updateTicketStatus(selectedTicket.ticket_id, {
        status: 'RESOLVED',
        resolution_notes: resolutionNotes
      });

      if (response.success) {
        await loadTickets(page, hasActiveFilters);
        handleCloseDialog();
      } else {
        setDialogError(response.error || 'Failed to update ticket status');
      }
    } catch (err) {
      console.error('Error updating ticket:', err);
      setDialogError(err.message || 'Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
    loadTickets();
  }, [activeTab]);

  const handleSearch = () => {
    setPage(1);
    setSearchApplied(true);
    loadTickets(1, true);
  };

  const handleClearFilters = () => {
    setFilters({
      userId: '',
      status: '',
      startDate: new Date(new Date().setDate(new Date().getDate() - 7)),
      endDate: new Date()
    });
    setPage(1);
    setSearchApplied(false);
    loadTickets(1, false);
  };

  const selectedUser = userList.find((user) => user.id === filters.userId);
  const hasActiveFilters = filters.userId || filters.status || filters.startDate || filters.endDate;

  const handleChangeTab = (event, newValue) => {
    setActiveTab(newValue);
    loadTickets(1);
  };

  const getTicketColumns = () => {
    const baseColumns = [
      {
        field: 'user_id',
        headerName: 'User ID',
        flex: 1,
        minWidth: 80,
        sortable: false,
        renderCell: (params) => <Typography sx={{ ...getCommonCellStyle() }}>{params.value || 'N/A'}</Typography>
      },
      {
        field: 'ticket_id',
        headerName: 'Ticket ID',
        flex: 1,
        minWidth: 120,
        sortable: false,
        renderCell: (params) => <Typography sx={{ ...getCommonCellStyle() }}>{params.value || 'N/A'}</Typography>
      },
      {
        field: 'created_at',
        headerName: 'Created At',
        flex: 1,
        minWidth: 120,
        sortable: false,
        renderCell: (params) => (
          <Typography sx={{ ...getCommonCellStyle() }}>{params.value ? new Date(params.value * 1000).toLocaleString() : 'N/A'}</Typography>
        )
      },
      {
        field: 'subject',
        headerName: 'Subject',
        flex: 1,
        minWidth: 150,
        sortable: false,
        renderCell: (params) => <Typography sx={{ ...getCommonCellStyle() }}>{params.value || 'N/A'}</Typography>
      },
      {
        field: 'issue_body',
        headerName: 'Message',
        flex: 1,
        minWidth: 200,
        sortable: false,
        renderCell: (params) => <Typography sx={{ ...getCommonCellStyle(), textAlign: 'left' }}>{params.value || 'N/A'}</Typography>
      },
      {
        field: 'images',
        headerName: 'View',
        sortable: false,
        minWidth: 100,
        flex: 0.8,
        disableColumnMenu: true,
        renderCell: (params) => (
          <PermissionWrapper allowedRoles={['SAD', 'AD', 'SA', 'AG']} allowedPermissions={['WRITE']}>
            <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
              <Tooltip title="view ticket">
                <IconButton
                  size="small"
                  onClick={() => handleViewTicket(params.row)}
                  color="white"
                  sx={{
                    bgcolor: 'primary.main',
                    minWidth: 'auto',
                    p: 0.5,
                    '&:hover': { bgcolor: 'primary.dark' }
                  }}
                >
                  <Image sx={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
            </Box>
          </PermissionWrapper>
        )
      }
    ];

    const hasResolvedTickets = ticketsData.items.some((item) => item.status === 'RESOLVED');
    if (hasResolvedTickets) {
      baseColumns.splice(2, 0, {
        field: 'status',
        headerName: 'Status',
        flex: 1,
        minWidth: 120,
        sortable: false,
        renderCell: (params) => (
          <Chip
            label={params.value || 'Unknown'}
            color={
              params.value === 'ACTIVE'
                ? 'error'
                : params.value === 'RESOLVED'
                  ? 'success'
                  : 'error'
            }
            size="small"
          />
        )
      });
    }

    const hasNonResolvedTickets = ticketsData.items.some((item) => item.status !== 'RESOLVED');
    if (hasNonResolvedTickets) {
      baseColumns.push({
        field: 'action',
        headerName: 'Action',
        sortable: false,
        minWidth: 100,
        flex: 0.8,
        disableColumnMenu: true,
        renderCell: (params) =>
          params.row.status !== 'RESOLVED' ? (
            <PermissionWrapper allowedRoles={['SAD', 'AD', 'SA', 'AG']} allowedPermissions={['WRITE']}>
              <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                <Tooltip title="view ticket">
                  <IconButton
                    size="small"
                    onClick={() => handleResolveClick(params.row)}
                    sx={{
                      bgcolor: 'warning.main',
                      minWidth: 'auto',
                      p: 0.5,
                      '&:hover': { bgcolor: 'warning.dark' }
                    }}
                  >
                    <IconEye sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
              </Box>
            </PermissionWrapper>
          ) : null
      });
    }

    return baseColumns;
  };

  // const statusOptions = [
  //   { id: '', label: '' },
  //   { id: 'ACTIVE', label: 'ACTIVE' },
  //   { id: 'RESOLVED', label: 'RESOLVED' }
  // ];

  // const selectedStatus = statusOptions.find((option) => option.id === filters.status);

  return (
    <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ zIndex: 1, mb: 1 }}>
        <Paper elevation={1} sx={{ borderBottom: 1, borderColor: 'divider', mb: 1 }}>
          <Tabs value={activeTab} onChange={handleChangeTab} aria-label="ticket status tabs" TabIndicatorProps={{ style: { display: 'none' } }}>
            <Tab
              sx={{
                color: 'secondary.dark',
                '&:hover': { bgcolor: mode === 'dark' ? 'transparent' : 'secondary.light' },
                '&.Mui-selected': {
                  bgcolor: mode === 'dark' ? 'transparent' : 'secondary.light',
                  color: 'secondary.main'
                }
              }}
              label={
                <span>
                  Active
                  <Badge badgeContent={ticketsData.items.filter((t) => t.status === 'ACTIVE').length} sx={{ color: 'secondary.main', ml: 1 }} />
                </span>
              }
              value="active"
            />
            <Tab
              sx={{
                color: 'secondary.dark',
                '&:hover': { bgcolor: mode === 'dark' ? 'transparent' : 'secondary.light' },
                '&.Mui-selected': {
                  bgcolor: mode === 'dark' ? 'transparent' : 'secondary.light',
                  color: 'secondary.main'
                }
              }}
              label={
                <span>
                  Resolved
                  <Badge
                    badgeContent={ticketsData.items.filter((t) => t.status === 'RESOLVED').length}
                    sx={{ color: 'secondary.main', ml: 1 }}
                  />
                </span>
              }
              value="resolved"
            />
          </Tabs>
        </Paper>

        <Paper elevation={1} sx={{ p: 1.5 }}>
          <Grid
            container
            spacing={1}
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: 'center'
            }}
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
                onChange={(e, value) => handleFilterChange('userId', value ? value.id : '')}
                renderInput={(params) => <TextField {...params} label="Select User" size="small" sx={{ minWidth: { xs: 250, sm: 220 } }} />}
              />
            </Grid>
            {/* <Grid xs={12} sm={6} md={3}>
              <Autocomplete
                options={statusOptions}
                getOptionLabel={(option) => option.label}
                value={selectedStatus || null}
                onChange={(e, value) => handleFilterChange('status', value ? value.id : '')}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Status"
                    size="small"
                    sx={{ minWidth: { xs: 250, sm: 220 } }}
                 
                  />
                )}
              />
            </Grid> */}
            <Grid xs={12} md={2}>
              <Button fullWidth variant="contained" onClick={handleSearch} disabled={loading} sx={{ bgcolor: 'secondary.main' }}>
                {loading ? <CircularProgress size={24} /> : 'Apply Filters'}
              </Button>
            </Grid>
          </Grid>
        </Paper>
      </Box>

      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          height: 'calc(100vh - 200px)',
          width: '100%'
        }}
      >
        {ticketsData?.items?.length > 0 && (
          <Paper elevation={1}>
            <Box sx={{ height: 'auto' }}>
              <DataGrid
                rows={ticketsData?.items || []}
                columns={getTicketColumns()}
                getRowId={(row) => row.ticket_id}
                loading={loading}
                sx={{
                  ...getDataGridTheme(mode),
                  // height: ticketsData?.items?.length,
                     '& .MuiDataGrid-virtualScroller': {
                  // maxHeight: 'calc(10 * 52px + 56px)'
                      maxHeight: {md: '60vh !important' }  // responsive for screen size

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
                {...getDataGridProps(ticketsData)}
                hideFooterPagination
                hideFooter
              />
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
              <IconButton
                onClick={() => loadTickets(page - 1, hasActiveFilters)}
                disabled={page <= 1}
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
              <Typography variant="body1" sx={{ alignSelf: 'center', mx: 2 }}>
                Page {page} of {ticketsData.pagination?.totalPages || 1} (Showing {ticketsData.pagination.limit} per page)
              </Typography>
              <IconButton
                disabled={page >= (ticketsData.pagination?.totalPages || 1)}
                onClick={() => loadTickets(page + 1, hasActiveFilters)}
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
          </Paper>
        )}
      </Box>

      {!loading && ticketsData?.items?.length === 0 && (
        <Paper sx={{ color: 'secondary.main', textAlign: 'center', padding: 1 }}>
          <Box>
            <InfoIcon sx={{ fontSize: 32, color: 'secondary.main', mb: 2 }} />
            <Typography variant="h6" sx={{ mb: 1, color: 'text.color' }}>
              No Tickets found
            </Typography>
          </Box>
        </Paper>
      )}

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {dialogMode === 'resolve' ? `Resolve Ticket: ${selectedTicket?.ticket_id}` : `${selectedTicket?.ticket_id}`}
          <IconButton edge="end" color="inherit" onClick={handleCloseDialog} aria-label="close" sx={{ p: 0.5 }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent>
          {dialogError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {dialogError}
            </Alert>
          )}
          <Divider sx={{ my: 2 }} />

          {dialogMode === 'resolve' ? (
            <TextField
              label="Resolution Notes"
              multiline
              rows={4}
              value={resolutionNotes}
              onChange={(e) => setResolutionNotes(e.target.value)}
              fullWidth
              sx={{ mb: 2 }}
              required
            />
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {imageLoading && <CircularProgress />}
              {imageError && <Alert severity="error">{imageError}</Alert>}
              {!imageLoading && imageUrls.length === 0 && (
                <Typography variant="body2">No images</Typography>
              )}
              {imageUrls.map((url, idx) => (
                <Box key={idx} sx={{ textAlign: 'center' }}>
                  <img
                    src={url}
                    alt={`ticket-${idx}`}
                    style={{ maxWidth: '100%', maxHeight: 400, borderRadius: 8 }}
                  />
                </Box>
              ))}
            </Box>
          )}
        </DialogContent>

        {dialogMode === 'resolve' && (
          <DialogActions>
            <Button onClick={handleCloseDialog} variant="contained" color="secondary">
              Cancel
            </Button>
            <Button
              onClick={handleResolveTicket}
              variant="contained"
              color="secondary"
              disabled={loading || !resolutionNotes.trim()}
            >
              {loading ? <CircularProgress size={24} /> : 'Resolve'}
            </Button>
          </DialogActions>
        )}
      </Dialog>
    </Box>
  );
};

export default Ticket;

