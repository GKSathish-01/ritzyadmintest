import { useState, useMemo, useEffect, useRef } from 'react';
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
  Checkbox,
  Autocomplete,
  FormControlLabel,
  IconButton,
  MenuItem
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import CloseIcon from '@mui/icons-material/Close';

import { Search as SearchIcon, ArrowBackIos, ArrowForwardIos } from '@mui/icons-material';
import { toast } from 'react-toastify';
import useConfig from 'hooks/useConfig';
import { getGameManagementColumns } from './columns';
import { gameApiService } from './mockData';
import { providerApiService } from '../../administration/providerManagment/mockData';

import { getDataGridTheme, getDataGridProps } from 'themes/dataGridTheme';
import AnimateButton from 'ui-component/extended/AnimateButton';
import EditGameModal from './modals/EditGameModal';
import PermissionWrapper from '../../../utils/PermissionWrapper';
import AddGamePage from './AddGamePage';
import ConfirmationModal from '../../../components/ConfirmationModal';

function GameManagement() {
  const theme = useTheme();
  const { mode } = useConfig();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // State for modals
  const [open, setOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [loadingProviders, setLoadingProviders] = useState(false);

  const [selectedProviderData, setSelectedProviderData] = useState(null);
  const [selectedProviderFilter, setSelectedProviderFilter] = useState('');

  // Delete confirmation modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [gameToDelete, setGameToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Status confirmation modal state
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [statusChangeData, setStatusChangeData] = useState(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [providers, setProviders] = useState([]);

  // API operation tracking
  const [apiCallsInProgress, setApiCallsInProgress] = useState({
    save: false,
    edit: false,
    delete: false,
    status: false,
    fetch: false
  });

  // Table data & pagination
  const [userData, setUserData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1); // API uses 1-based indexing
  const [pageLimit] = useState(20); // Fixed to match API limit
  const [totalRows, setTotalRows] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleted, setShowDeleted] = useState(false);
  const debouncedSearch = useDebounce(searchTerm, 500); // 500ms delay

  function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
      const handler = setTimeout(() => {
        setDebouncedValue(value);
      }, delay);

      return () => {
        clearTimeout(handler);
      };
    }, [value, delay]);

    return debouncedValue;
  }

  const loadProvidersData = async () => {
    setLoadingProviders(true);
    try {
      const pagination = { page: 0, pageSize: 0 };
      const fetchedProviders = await providerApiService.listProviders(pagination);
      const allProviders = (fetchedProviders || []).map((p) => ({
        id: p.operator_id,
        name: p.operator_name
      }));

      setProviders(allProviders);
    } catch (error) {
      console.error('Error loading providers:', error);
      toast.error('Failed to load providers data');
      setProviders([]);
    } finally {
      setLoadingProviders(false);
    }
  };

  // Event handlers with API protection
  const handleAddProviderClick = () => {
    if (apiCallsInProgress.save) {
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
      return;
    }

    setApiCallsInProgress((prev) => ({ ...prev, save: true }));

    try {
      await gameApiService.createGame(data);
      setOpen(false);
      loadGames();
    } catch (error) {
      console.error('Error adding game:', error);
      toast.error('Failed to add game');
    } finally {
      setApiCallsInProgress((prev) => ({ ...prev, save: false }));
    }
  };

  const handleEditGame = (row) => {
    if (apiCallsInProgress.edit) {
      return;
    }

    setApiCallsInProgress((prev) => ({ ...prev, edit: true }));
    setSelectedProviderData(row);
    setEditModalOpen(true);

    setTimeout(() => {
      setApiCallsInProgress((prev) => ({ ...prev, edit: false }));
    }, 500);
  };

  // Delete Game Logic
  const handleDeleteGame = (row) => {
    if (apiCallsInProgress.delete) {
      return;
    }

    setGameToDelete(row);
    setDeleteModalOpen(true);
  };

  const handleDeleteModalClose = () => {
    setDeleteModalOpen(false);
    setGameToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!gameToDelete) return;

    if (apiCallsInProgress.delete) {
      return;
    }

    setApiCallsInProgress((prev) => ({ ...prev, delete: true }));
    setDeleteLoading(true);

    try {
      const result = await gameApiService.deleteGame(gameToDelete.table_key);
      if (result.success) {
        toast.success('Game deleted successfully');
        handleDeleteModalClose();
        loadGames();
      } else {
        console.error(result.error || 'Failed to delete game');
        toast.error(result.error || 'Failed to delete game');
      }
    } catch (error) {
      console.error('Error deleting game:', error);
      toast.error('Failed to delete game');
    } finally {
      setDeleteLoading(false);
      setApiCallsInProgress((prev) => ({ ...prev, delete: false }));
    }
  };

  // Edit Save
  const handleSaveEditedProvider = async (tableKey, selectedProviderData) => {
    if (apiCallsInProgress.edit) {
      return { success: false, error: 'Operation in progress' };
    }

    setApiCallsInProgress((prev) => ({ ...prev, edit: true }));

    try {
      const result = await gameApiService.updateGame(tableKey, selectedProviderData);
      if (result.success) {
        toast.success('Game updated successfully');
        loadGames();
        handleEditClose();
        return { success: true, data: result.data };
      } else {
        console.error(result.error || 'Failed to update game');
        toast.error(result.error || 'Failed to update game');
        return result;
      }
    } catch (error) {
      console.error('Error updating game:', error);
      toast.error('Failed to update game');
      return { success: false, error: error.message };
    } finally {
      setApiCallsInProgress((prev) => ({ ...prev, edit: false }));
    }
  };

  // Status Change with Confirmation Modal
  const handleStatusChange = (row, isActive) => {
    if (apiCallsInProgress.status) {
      return;
    }

    setStatusChangeData({ row, newStatus: isActive });
    setStatusModalOpen(true);
  };

  const handleConfirmStatusChange = async () => {
    if (!statusChangeData) return;

    if (apiCallsInProgress.status) {
      return;
    }

    setApiCallsInProgress((prev) => ({ ...prev, status: true }));
    setStatusLoading(true);

    try {
      const { row, newStatus } = statusChangeData;
      const result = await gameApiService.updateGameStatus(row.table_key, newStatus);
      if (result.success) {
        toast.success('Game status updated successfully');
        loadGames();
      } else {
        console.error(result.error || 'Failed to update status');
        toast.error(result.error || 'Failed to update status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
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

  const loadGames = async (customPage = page) => {
    if (apiCallsInProgress.fetch) {
      return;
    }

    setApiCallsInProgress((prev) => ({ ...prev, fetch: true }));
    setLoading(true);

    try {
      const params = {
        page: customPage, // Use customPage instead of page state
        limit: pageLimit,
        search: debouncedSearch || undefined,
        includeDeleted: showDeleted ? 'true' : undefined,
        providerId: selectedProviderFilter || undefined
      };
      const response = await gameApiService.listGames(params);
      setUserData(response.data || []);
      setTotalRows(response.pagination?.total || 0);
      setTotalPages(response.pagination?.totalPages || 0);
    } catch (error) {
      console.error('Error loading games:', error);
      toast.error('Failed to load games');
      setUserData([]);
      setTotalRows(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
      setApiCallsInProgress((prev) => ({ ...prev, fetch: false }));
    }
  };

  // Track previous showDeleted to detect changes
  const prevShowDeleted = useRef(showDeleted);

  // Reset page to 1 and load games when filters change
  useEffect(() => {
    if (prevShowDeleted.current !== showDeleted && showDeleted) {
      // When showDeleted changes to true, force page 1
      setPage(1);
      loadGames(1); // Call loadGames with page 1 immediately
    } else if (debouncedSearch || selectedProviderFilter || prevShowDeleted.current !== showDeleted) {
      // Reset page for other filter changes
      setPage(1);
      loadGames(1); // Call loadGames with page 1 immediately
    }
    // Update prevShowDeleted
    prevShowDeleted.current = showDeleted;
  }, [debouncedSearch, showDeleted, selectedProviderFilter]);

  // Load data when page or filters change
  useEffect(() => {
    loadGames(); // Use current page state for other changes
  }, [page, debouncedSearch, selectedProviderFilter]);

  // Initial providers load
  useEffect(() => {
    loadProvidersData();
  }, []);

  // Pagination Handlers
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

  const columns = useMemo(
    () => getGameManagementColumns(handleEditGame, handleDeleteGame, handleStatusChange, showDeleted, apiCallsInProgress),
    [handleEditGame, handleDeleteGame, handleStatusChange, showDeleted, apiCallsInProgress]
  );

  return (
    <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Fixed Header with Search Bar and Filters */}
      <Box
        sx={{
          top: '10',
          zIndex: 1,
          borderBottom: `1px solid ${theme.palette.divider}`,
          mb: 1
        }}
      >
        <Typography variant="h4" sx={{ mb: 1, fontWeight: 'bold' }}>
          Game Management
        </Typography>
        <Paper elevation={1} sx={{ p: 0.5, bgcolor: 'background.default' }}>
          <Grid
            container
            spacing={1}
            sx={{
              m: 1,

              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'center', sm: 'flex-start' }
            }}
          >
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                size="small"
                placeholder="Search Game or Provider"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  )
                }}
                sx={{
                  minWidth: {
                    xs: 250,
                    sm: 220
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Autocomplete
                options={[{ id: '', name: '' }, ...providers]} // Add "All Providers" option
                getOptionLabel={(option) => option.name || ''}
                value={
                  providers.find((p) => p.id === selectedProviderFilter) || (selectedProviderFilter === '' ? { id: '', name: '' } : null)
                }
                onChange={(_, newValue) => setSelectedProviderFilter(newValue ? newValue.id : '')}
                clearOnEscape
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Select Provider"
                    size="small"
                    sx={{
                      minWidth: { xs: 250, sm: 220 }
                    }}
                  />
                )}
              />
            </Grid>

            {/* <Grid item xs={12} sm={6} md={3}>
            <TextField
              select
              label="Select Provider"
              sx={{
                minWidth: {
                  xs: 250,
                  sm: 220
                }
              }}
              size="small"
              value={selectedProviderFilter}
              onChange={(e) => {
                setSelectedProviderFilter(e.target.value);
              }}
              InputProps={{
      endAdornment:
        selectedProviderFilter && (
          <InputAdornment position="end">
            <IconButton
              size="small"
              onClick={() => setSelectedProviderFilter('')} // clear selection
              edge="end"
              sx={{m:1}}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </InputAdornment>
        ),
    }}
            >
              <MenuItem value="">All Providers</MenuItem>
              {providers.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid> */}
            {/* <Grid item xs={12} sm={6} md={3}>
            <FormControlLabel
              label="Show Deleted"
              control={
                <Checkbox
                  checked={showDeleted}
                  onChange={(e) => setShowDeleted(e.target.checked)}
                  color="primary"
                  sx={{ color: 'secondary.main' }}
                />
              }
            />
          </Grid> */}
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
                      opacity: loading || apiCallsInProgress.save ? 0.6 : 1
                    }}
                  >
                    {apiCallsInProgress.save ? 'Creating...' : 'Add Game'}
                  </Button>
                </AnimateButton>
              </PermissionWrapper>
            </Grid>
          </Grid>
        </Paper>
      </Box>

      {/* Scrollable Content (DataGrid + Pagination) */}
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          // maxHeight: 'calc(100vh - 100px)',
          width: '100%'
        }}
      >
        <Paper elevation={1}>
          <Box sx={{ height: 'auto' }}>
            <DataGrid
              getRowId={(row) => row._id}
              rows={userData}
              columns={columns}
              loading={loading}
              rowCount={totalRows}
              sx={{
                ...getDataGridTheme(mode),
   '& .MuiDataGrid-virtualScroller': {
                  // maxHeight: 'calc(10 * 52px + 56px)'
                      maxHeight: {md: '60vh !important' }  // responsive for screen size

                },
                '& .MuiDataGrid-cell': {
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  fontSize: isMobile ? '0.6875rem' : '0.6875rem'
                },
                '& .MuiDataGrid-columnHeaderTitle': {
                  fontSize: isMobile ? '0.6875rem' : '0.6875rem',
                  fontWeight: 'bold',
                  whiteSpace: 'normal',
                  lineHeight: 1.2,
                  textAlign: 'center'
                }
              }}
              {...getDataGridProps(userData)}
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

        <AddGamePage open={open} onClose={handleClose} onSave={handleSave} disabled={apiCallsInProgress.save} />

        <EditGameModal
          open={editModalOpen}
          onClose={handleEditClose}
          userData={selectedProviderData}
          onSave={handleSaveEditedProvider}
          disabled={apiCallsInProgress.edit}
        />

        <ConfirmationModal
          open={deleteModalOpen}
          onClose={handleDeleteModalClose}
          onConfirm={handleConfirmDelete}
          title="Delete Game"
          message={`Are you sure you want to delete the game "${gameToDelete?.provider_name || gameToDelete?.operator_name || 'this game'}"? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          confirmColor="warning"
          loading={deleteLoading || apiCallsInProgress.delete}
        />

        <ConfirmationModal
          open={statusModalOpen}
          onClose={handleStatusModalClose}
          onConfirm={handleConfirmStatusChange}
          title="Change Game Status"
          message={`Are you sure you want to set this game to "${statusChangeData?.newStatus ? 'ACTIVE' : 'INACTIVE'}"?`}
          confirmText="Yes, Change"
          cancelText="No"
          confirmColor="warning"
          loading={statusLoading || apiCallsInProgress.status}
        />
      </Box>
    </Box>
  );
}

export default GameManagement;
