import { useState, useMemo, useEffect } from 'react';
import {
  Grid2 as Grid,
  Typography,
  TextField,
  Button,
  Box,
  Paper,
  InputAdornment,
  useTheme,
  useMediaQuery,
  IconButton,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Search as SearchIcon, ArrowBackIos, ArrowForwardIos } from '@mui/icons-material';
import { toast } from 'react-toastify';
import useConfig from 'hooks/useConfig';
import { getProviderManagementColumns } from './columns';
import { providerApiService } from './mockData';
import { getDataGridTheme, getDataGridProps } from 'themes/dataGridTheme';
import AddProviderPage from './AddProviderPage';
import AnimateButton from 'ui-component/extended/AnimateButton';
import EditProviderModal from './modals/EditProviderModal';
import PermissionWrapper from '../../../utils/PermissionWrapper';
import ConfirmationModal from '../../../components/ConfirmationModal';

function ProviderManagement() {
  const theme = useTheme();
  const { mode } = useConfig();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // State for modals
  const [open, setOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedProviderData, setSelectedProviderData] = useState(null);

  // Status confirmation modal state
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [statusChangeData, setStatusChangeData] = useState(null);
  const [statusLoading, setStatusLoading] = useState(false);

  // API operation tracking
  const [apiCallsInProgress, setApiCallsInProgress] = useState({
    save: false,
    edit: false,
    status: false,
  });

  // Table data & pagination
  const [allUserData, setAllUserData] = useState([]);
  const [userData, setUserData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1); // Use 1-based page numbering
  const [pageLimit, setPageLimit] = useState(20);
  const [totalRows, setTotalRows] = useState(0);

  // Filters
  const [filters, setFilters] = useState({
    searchUserId: '',
    showDeleted: false,
  });

  const totalPages = Math.ceil(totalRows / pageLimit) || 1;

  // Pagination handlers
  const handleNextPage = () => {
    if (page < totalPages) {
      setPage(page + 1);
    }
  };

  const handlePrevPage = () => {
    if (page > 1) {
      setPage(page - 1);
    }
  };

  // Event handlers with API protection
  const handleAddProviderClick = () => {
    if (apiCallsInProgress.save) {
      toast.warning('Provider creation is already in progress. Please wait...');
      return;
    }
    setOpen(true);
  };

  const handleClose = () => setOpen(false);

  const handleEditClose = () => {
    setEditModalOpen(false);
    setSelectedProviderData(null);
  };

  const handleSave = async (data) => {
    if (apiCallsInProgress.save) {
      toast.warning('Provider creation is already in progress. Please wait...');
      return;
    }

    setApiCallsInProgress((prev) => ({ ...prev, save: true }));

    try {
      await providerApiService.createProvider(data);
      toast.success('Provider added successfully');
      setOpen(false);
      loadUsersData();
    } catch (error) {
      console.error('Error adding provider:', error);
      toast.error('Failed to add provider');
    } finally {
      setApiCallsInProgress((prev) => ({ ...prev, save: false }));
    }
  };

  const handleEditProvider = (row) => {
    if (apiCallsInProgress.edit) {
      toast.warning('Another edit operation is in progress. Please wait...');
      return;
    }

    setApiCallsInProgress((prev) => ({ ...prev, edit: true }));
    setSelectedProviderData(row);
    setEditModalOpen(true);

    setTimeout(() => {
      setApiCallsInProgress((prev) => ({ ...prev, edit: false }));
    }, 500);
  };

  const handleSaveEditedProvider = async (selectedProviderData) => {
    if (apiCallsInProgress.edit) {
      toast.warning('Update operation is already in progress. Please wait...');
      return { success: false, error: 'Operation in progress' };
    }

    setApiCallsInProgress((prev) => ({ ...prev, edit: true }));

    try {
      const result = await providerApiService.updateProvider(selectedProviderData);
      if (result.success) {
        setAllUserData((prev) =>
          prev.map((provider) =>
            provider.providerId === selectedProviderData.providerId ? selectedProviderData : provider
          )
        );
        setUserData((prev) =>
          prev.map((provider) =>
            provider.providerId === selectedProviderData.providerId ? selectedProviderData : provider
          )
        );
        toast.success('Provider updated successfully');
        loadUsersData();
        handleEditClose();
        return { success: true, data: result.data };
      } else {
        toast.error(result.error || 'Failed to update provider');
        return result;
      }
    } catch (error) {
      console.error('Error updating provider:', error);
      toast.error('Failed to update provider');
      return { success: false, error: error.message };
    } finally {
      setApiCallsInProgress((prev) => ({ ...prev, edit: false }));
    }
  };

  const handleStatusChange = (row, isActive) => {
    if (apiCallsInProgress.status) {
      toast.warning('Status change operation is already in progress. Please wait...');
      return;
    }

    setStatusChangeData({ row, newStatus: isActive });
    setStatusModalOpen(true);
  };

  const handleConfirmStatusChange = async () => {
    if (!statusChangeData) return;

    if (apiCallsInProgress.status) {
      toast.warning('Status change operation is already in progress. Please wait...');
      return;
    }

    setApiCallsInProgress((prev) => ({ ...prev, status: true }));
    setStatusLoading(true);

    try {
      const { row, newStatus } = statusChangeData;
      const requestBody = newStatus ? { providerStatus: 'ACTIVE' } : { status: false };
      const result = await providerApiService.updateProviderStatus(row.operator_id, requestBody);

      if (result.success) {
        const updatedProvider = {
          ...row,
          status: newStatus ? 'ACTIVE' : 'INACTIVE',
        };
        setAllUserData((prev) =>
          prev.map((provider) => (provider._id === row._id ? updatedProvider : provider))
        );
        setUserData((prev) =>
          prev.map((provider) => (provider._id === row._id ? updatedProvider : provider))
        );
        toast.success(`Provider status updated to ${newStatus ? 'ACTIVE' : 'INACTIVE'}`);
      } else {
        toast.error(result.error || 'Failed to update provider status');
      }
    } catch (error) {
      console.error('Error updating provider status:', error);
      toast.error('Failed to update provider status');
    } finally {
      setStatusLoading(false);
      setStatusModalOpen(false);
      setStatusChangeData(null);
      setApiCallsInProgress((prev) => ({ ...prev, status: false }));
    }
  };

  const handleStatusModalClose = () => {
    setStatusModalOpen(false);
    setStatusChangeData(null);
  };

  // Load providers data from API
  const loadUsersData = async () => {
    setLoading(true);
    try {
      // Use the search filter from filters.searchUserId
      const searchQuery = filters.searchUserId.trim();
      const fetchedProviders = await providerApiService.listProviders(searchQuery);
      const allProviders = fetchedProviders ;
    
      setAllUserData(allProviders);
      setTotalRows(allProviders.length); // Set total rows based on API response
      applyFilters(allProviders);
    } catch (error) {
      console.error('Error loading providers:', error);
      toast.error('Failed to load providers data');
      setAllUserData([]);
      setUserData([]);
      setTotalRows(0);
    } finally {
      setLoading(false);
    }
  };

  // Apply client-side pagination
  const applyFilters = (dataToFilter = allUserData) => {
    let filteredData = [...dataToFilter];
    // Apply client-side search if needed (optional, since API handles search)
    if (filters.searchUserId.trim()) {
      const searchTerm = filters.searchUserId.toLowerCase().trim();
      filteredData = filteredData.filter(
        (provider) =>
          provider.operator_id?.toLowerCase().includes(searchTerm) ||
          provider.operator_name?.toLowerCase().includes(searchTerm)
      );
    }
    if (!filters.showDeleted) {
      filteredData = filteredData.filter((provider) => provider.status === 'ACTIVE');
    }
    const startIndex = (page - 1) * pageLimit; // Adjust for 1-based page
    const endIndex = startIndex + pageLimit;
    const paginatedData = filteredData.slice(startIndex, endIndex);
    setUserData(paginatedData);
    setTotalRows(filteredData.length);
  };

  useEffect(() => {
    loadUsersData();
  }, [filters.searchUserId, filters.showDeleted]);

  useEffect(() => {
    if (allUserData.length > 0) {
      applyFilters();
    }
  }, [page, pageLimit, allUserData]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setPage(1); // Reset to first page on filter change
  };

  // Table columns configuration
  const columns = useMemo(
    () => getProviderManagementColumns(handleEditProvider, handleStatusChange, apiCallsInProgress),
    [apiCallsInProgress]
  );

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h4" sx={{ mb: 2, fontWeight: 'bold' }}>
        Provider Management
      </Typography>

      <Paper elevation={1} sx={{ p: 0.5, mb: 1, bgcolor: 'background.default' }}>
        <Grid
          container
          spacing={1}
          sx={{
            m: 1,
            flexDirection: { xs: 'column', sm: 'row' },
            // justifyContent: 'space-between',
            alignItems:'center'
          }}
        >
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search Provider Id/Name"
              value={filters.searchUserId}
              onChange={(e) => handleFilterChange('searchUserId', e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              }}
                   sx={{
                minWidth: {
                  xs: 250,
                  sm: 220
                }
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={2} sx={{ mt: { xs: 1, sm: 0 } }}>
            <PermissionWrapper allowedRoles={['SAD', 'AD', 'SA', 'AG']} allowedPermissions={['WRITE']}>
              <AnimateButton>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={handleAddProviderClick}
                  disabled={loading || apiCallsInProgress.save}
                  sx={{
                    bgcolor: 'secondary.main',
                    minHeight: 'auto',
                    whiteSpace: 'normal',
                    textAlign: 'center',
                    opacity: loading || apiCallsInProgress.save ? 0.6 : 1,
                  }}
                >
                  {apiCallsInProgress.save ? 'Creating...' : 'Add Provider'}
                </Button>
              </AnimateButton>
            </PermissionWrapper>
          </Grid>
        </Grid>
      </Paper>

      <Paper elevation={1}>
        <Box sx={{ overflowX: 'auto' }}>
          <DataGrid
            getRowId={(row) => row._id}
            rows={allUserData}
            columns={columns}
            loading={loading}
            rowCount={totalRows}
            sx={{
              ...getDataGridTheme(mode),
              minHeight: Math.max(allUserData.length),
              '& .MuiDataGrid-cell': {
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                fontSize: '0.6875rem',
              },
              '& .MuiDataGrid-columnHeaderTitle': {
                fontSize: '0.6875rem',
                fontWeight: 'bold',
                whiteSpace: 'normal',
                lineHeight: 1.2,
                textAlign: 'center',
              },
            }}
            {...getDataGridProps(userData)}
            autoHeight
            hideFooter
          />
        </Box>
        <Box display="flex" justifyContent="flex-end" alignItems="center" sx={{ p: 1 }}>
          <IconButton
            onClick={handlePrevPage}
            disabled={page <= 1}
            sx={{
              bgcolor: 'secondary.main',
              color: '#fff',
              width: 32,
              height: 32,
              borderRadius: '4px',
              fontSize: '0.8rem',
              '&:hover': {
                bgcolor: 'secondary.dark',
              },
              '&.Mui-disabled': {
                bgcolor: '#ccc',
                color: '#666',
              },
            }}
          >
            <ArrowBackIos sx={{ fontSize: 16 }} />
          </IconButton>

          <Typography variant="body2" sx={{ mx: 1 }}>
            Page {page} of {totalPages} (Showing {pageLimit} per page)
          </Typography>

          <IconButton
            onClick={handleNextPage}
            disabled={page >= totalPages}
            sx={{
              bgcolor: 'secondary.main',
              color: '#fff',
              width: 32,
              height: 32,
              borderRadius: '4px',
              fontSize: '0.8rem',
              '&:hover': {
                bgcolor: 'secondary.dark',
              },
              '&.Mui-disabled': {
                bgcolor: '#ccc',
                color: '#666',
              },
            }}
          >
            <ArrowForwardIos sx={{ fontSize: 16 }} />
          </IconButton>
        </Box>
      </Paper>

      <AddProviderPage
        open={open}
        onClose={handleClose}
        onSave={handleSave}
        disabled={apiCallsInProgress.save}
      />

      <EditProviderModal
        open={editModalOpen}
        onClose={handleEditClose}
        userData={selectedProviderData}
        onSave={handleSaveEditedProvider}
        disabled={apiCallsInProgress.edit}
      />

      <ConfirmationModal
        open={statusModalOpen}
        onClose={handleStatusModalClose}
        onConfirm={handleConfirmStatusChange}
        title="Change Provider Status"
        message={`Are you sure you want to set this provider to "${statusChangeData?.newStatus ? 'ACTIVE' : 'INACTIVE'}"?`}
        confirmText="Yes, Change"
        cancelText="No"
        confirmColor="warning"
        loading={statusLoading || apiCallsInProgress.status}
      />
    </Box>
  );
}

export default ProviderManagement;