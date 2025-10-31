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
  FormControlLabel,
  Checkbox,
  IconButton,
  Select,
  MenuItem,
  Switch,
  Autocomplete,
  Tooltip,
  Tabs,
  Tab,
  Badge
} from '@mui/material';
import { IconEye, IconColumns } from '@tabler/icons-react';

import { DataGrid } from '@mui/x-data-grid';
import { Search as SearchIcon, ArrowBackIos, ArrowForwardIos } from '@mui/icons-material';
import { IconEdit, IconTrash } from '@tabler/icons-react';
import { toast } from 'react-toastify';
import useConfig from 'hooks/useConfig';
import { missionsApiService } from './mockData'; // Import the mock API service
import { getDataGridTheme, getDataGridProps, getCommonCellStyle, getActionButtonStyle } from 'themes/dataGridTheme';
import AnimateButton from 'ui-component/extended/AnimateButton';
import EditMissionModal from './modals/EditMissionsModal';
import ViewMissionsModal from './modals/ViewMissionsModal';
import ConfirmationModal from 'components/ConfirmationModal';
import PermissionWrapper from 'utils/PermissionWrapper';
import AddMissionModal from './AddMissionsPage';
import { getUserDetails } from 'utils/jwtDecode';
import CheckUserProgressModal from './modals/CheckUserProgressModal';

// Custom hook for debouncing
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

// Action buttons for Active Tab - Edit and View (enabled)
const ActionButtonsActiveTab = ({ row, onViewMission, onEditMission }) => (
  <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
    <Tooltip title="Edit Mission">
      <IconButton
        onClick={() => onEditMission(row)}
        size="small"
        sx={{
          minWidth: 'auto',
          // px: 0.4,
          bgcolor: 'primary.main',
          // color: '#fff',
          '&:hover': { bgcolor: 'primary.dark' }
        }}
      >
        <IconEdit size={16} />
      </IconButton>
    </Tooltip>
    <Tooltip title="View Mission">
      <IconButton
        onClick={() => onViewMission(row)}
        size="small"
        sx={{
          minWidth: 'auto',
          // px: 0.4,
          bgcolor: 'warning.main',
          // color: '#fff',
          '&:hover': { bgcolor: 'warning.dark' }
        }}
      >
        <IconEye size={16} />
      </IconButton>
    </Tooltip>
  </Box>
);

// Action buttons for Inactive Tab - Edit and View (no delete)
const ActionButtonsInactiveTab = ({ row, onEditMission, onViewMission }) => (
  <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
    <Tooltip title="Edit Mission">
      <IconButton
        onClick={() => onEditMission(row)}
        size="small"
        sx={{
          minWidth: 'auto',
          // px: 0.4,
          bgcolor: 'primary.main',
          // color: '#fff',
          '&:hover': { bgcolor: 'primary.dark' }
        }}
      >
        <IconEdit size={16} />
      </IconButton>
    </Tooltip>
    <Tooltip title="View Mission">
      <IconButton
        onClick={() => onViewMission(row)}
        size="small"
        sx={{
          minWidth: 'auto',
          // px: 0.4,
          bgcolor: 'warning.main',
          // color: '#fff',
          '&:hover': { bgcolor: 'warning.dark' }
        }}
      >
        <IconEye size={16} />
      </IconButton>
    </Tooltip>
  </Box>
);

// Action buttons for Expired Tab - Delete and View
const ActionButtonsExpiredTab = ({ row, onViewMission, onDeleteMission }) => (
  <Box sx={{ display: 'flex', gap: 0.1, justifyContent: 'center' }}>
    <Tooltip title="Delete Mission">
      <IconButton
        onClick={() => onDeleteMission(row)}
        id="deleteMission"
        size="small"
        sx={{
          minWidth: 'auto',
          // px: 0.4,
          bgcolor: 'error.main',
          // color: '#fff',
          '&:hover': { bgcolor: 'error.dark' }
        }}
      >
        <IconTrash size={16} />
      </IconButton>
    </Tooltip>
    <Tooltip title="View Mission">
      <IconButton
        onClick={() => onViewMission(row)}
        size="small"
        sx={{
          minWidth: 'auto',
          // px: 0.4,
          bgcolor: 'warning.main',
          // color: '#fff',
          '&:hover': { bgcolor: 'warning.dark' }
        }}
      >
        <IconEye size={16} />
      </IconButton>
    </Tooltip>
  </Box>
);

// Legacy - kept for reference
const ActionButtons = ({ row, onViewMission, onEditMission, onDeleteMission }) => (
  <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
    <Tooltip title="Delete Mission">
      <IconButton
        onClick={() => onDeleteMission(row)}
        id="deleteMission"

          sx={{
                        ...getActionButtonStyle(),
                        bgcolor: 'error.main',
                        '&:hover': { bgcolor: 'error.dark' }
                      }}
      >
        <IconTrash size={16} />
      </IconButton>
    </Tooltip>
    {row.status === 'ACTIVE' && (
      <Tooltip title="Edit Mission">
        <IconButton size="small" onClick={() => onEditMission(row)} sx={getActionButtonStyle()}>
          <IconEdit size={16} />
        </IconButton>
      </Tooltip>
    )}
    <Tooltip title="View Mission">
      <IconButton
        size="small"
        onClick={() => onViewMission(row)}
        sx={{
          minWidth: 'auto',
          // px: 0.4,
          bgcolor: 'warning.main',
          '&:hover': { bgcolor: 'warning.dark' }
        }}
      >
        <IconEye size={16} />
      </IconButton>
    </Tooltip>
  </Box>
);

const ActionButtonsOne = ({ row, onDeleteMission }) => (
  <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
    <Tooltip title="Delete Mission">
      <IconButton
        onClick={() => onDeleteMission(row)}
        id="deleteMission"
        sx={{
          minWidth: 'auto',
          // px: 0.4,
          bgcolor: 'warning.main',
          '&:hover': { bgcolor: 'warning.dark' }
        }}
      >
        <IconTrash size={16} />
      </IconButton>
    </Tooltip>
  </Box>
);

// Status switch
const StatusSwitch = ({ row, onStatusChange, disabled }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <Switch
      checked={row.status === 'ACTIVE'}
      onChange={(event) => onStatusChange(row, event.target.checked)}
      color="success"
      size="small"
      disabled={disabled}
      sx={{
        '& .MuiSwitch-thumb': {
          backgroundColor: row.status === 'ACTIVE' ? '#4caf50' : '#757575'
        },
        '& .MuiSwitch-track': {
          backgroundColor: row.status === 'ACTIVE' ? '#a5d6a7' : '#e0e0e0'
        }
      }}
    />
  </Box>
);

// Columns definition for the DataGrid
const getMissionsColumns = (
  handleViewMission,
  handleEditMission,
  handleDeleteMission,
  handleStatusChange,
  activeTab,
  apiCallsInProgress,
  setSelectedMissionId,
  setCheckProgressOpen,
  showStatusColumn
) => {
  const userDetails = getUserDetails();
  const role = userDetails?.role;

  const columns = [
    {
      field: 'mission_id',
      headerName: 'Mission ID',
      flex: 1,
      minWidth: 120,
      renderCell: (params) => (
        <Typography
          sx={{
            ...getCommonCellStyle(),
            color: 'primary.main',
            cursor: 'pointer',
            textDecoration: 'underline',
            '&:hover': { color: 'secondary.main' }
          }}
          onClick={() => {
            setSelectedMissionId(params.row.mission_id);
            setCheckProgressOpen(true);
          }}
        >
          {params.value || '-'}
        </Typography>
      )
    },

    {
      field: 'title',
      headerName: 'Title',
      flex: 1,
      minWidth: 150,
      renderCell: (params) => <Typography sx={{ ...getCommonCellStyle() }}>{params.value || '-'}</Typography>
    },
    {
      field: 'mission_type',
      headerName: 'Mission Type',
      flex: 1,
      minWidth: 120,
      renderCell: (params) => <Typography sx={{ ...getCommonCellStyle() }}>{params.row?.mission_type || 'N/A'}</Typography>
    }
  ];

  // Add Status column only if showStatusColumn is true
  if (showStatusColumn) {
    columns.push({
      field: 'status',
      headerName: 'Status',
      flex: 0.8,
      minWidth: 120,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        const status = params.row?.status;
        const isActive = status === 'ACTIVE';
        const isInactive = status === 'INACTIVE';
        const isExpired = status === 'EXPIRED';
        const isDisabled = isExpired || apiCallsInProgress.status;

        return (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
            
            }}
          >
            {isExpired ? (
              // Show disabled state for EXPIRED
              <Box
                sx={{
                  // px: 1.5,
             
                  borderRadius: 1,
                  bgcolor: 'warning.light',
                  color: 'warning.dark',
              
                }}
              >
                EXPIRED
              </Box>
            ) : (
              // Show toggle for ACTIVE/INACTIVE
              <Switch
                checked={isActive}
                onChange={() => handleStatusChange(params.row, !isActive)}
                disabled={isDisabled}
                sx={{
                  '& .MuiSwitch-switchBase.Mui-checked': {
                    color: 'success.main',
                    '&:hover': {
                      backgroundColor: 'success.light'
                    }
                  },
                  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                    backgroundColor: 'success.light'
                  },
                  '& .MuiSwitch-switchBase': {
                    color: isInactive ? 'error.main' : 'action.disabled'
                  },
                  '& .MuiSwitch-switchBase:not(.Mui-checked)': {
                    color: isInactive ? 'error.main' : 'action.disabled'
                  },
                  '& .MuiSwitch-switchBase:not(.Mui-checked) + .MuiSwitch-track': {
                    backgroundColor: isInactive ? 'error.light' : 'action.disabled'
                  },
                  '& .MuiSwitch-track': {
                    backgroundColor: isInactive ? 'error.light' : 'action.disabled'
                  }
                }}
              />
            )}
          </Box>
        );
      }
    });
  }

  // Only show Action column for SAD & AD
  if (role === 'SAD' || role === 'AD') {
    columns.push({
      field: 'actions',
      headerName: 'Actions',
      flex: 0.8,
      minWidth: 150,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        if (!params.row) return null;
        // Active tab: show Edit and View
        if (activeTab === 0) {
          return (
            <PermissionWrapper allowedRoles={['SAD', 'AD']} allowedPermissions={['WRITE']}>
              <ActionButtonsActiveTab
                row={params.row}
                onViewMission={handleViewMission}
                onEditMission={handleEditMission}
              />
            </PermissionWrapper>
          );
        }
        // Inactive tab: show Edit and View (no delete)
        if (activeTab === 1) {
          return (
            <PermissionWrapper allowedRoles={['SAD', 'AD']} allowedPermissions={['WRITE']}>
              <ActionButtonsInactiveTab
                row={params.row}
                onEditMission={handleEditMission}
                onViewMission={handleViewMission}
              />
            </PermissionWrapper>
          );
        }
        // Expired tab: show Delete and View
        return (
          <PermissionWrapper allowedRoles={['SAD', 'AD']} allowedPermissions={['WRITE']}>
            <ActionButtonsExpiredTab
              row={params.row}
              onViewMission={handleViewMission}
              onDeleteMission={handleDeleteMission}
            />
          </PermissionWrapper>
        );
      }
    });
  }

  return columns;
};

function Missions() {
  const theme = useTheme();
  const { mode } = useConfig();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // State for modals
  const [open, setOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedMissionData, setSelectedMissionData] = useState(null);

  // Delete confirmation modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [missionToDelete, setMissionToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Status confirmation modal state
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [statusChangeData, setStatusChangeData] = useState(null);
  const [statusLoading, setStatusLoading] = useState(false);

  // API operation tracking
  const [apiCallsInProgress, setApiCallsInProgress] = useState({
    save: false,
    edit: false,
    delete: false,
    status: false,
    fetch: false
  });

  // Table data & pagination
  const [missionsData, setMissionsData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1); // API uses 1-based indexing
  const [pageLimit] = useState(10); // Fixed to match API limit
  const [totalRows, setTotalRows] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [missionTypeFilter, setMissionTypeFilter] = useState('');
  const [activeTab, setActiveTab] = useState(0); // 0 = Active, 1 = Inactive, 2 = Expired
  const [showStatusColumn, setShowStatusColumn] = useState(true); // Toggle Status column visibility
  const debouncedSearch = useDebounce(searchTerm, 500); // 500ms delay

  // Check user progress modal state
  const [checkProgressOpen, setCheckProgressOpen] = useState(false);
  const [selectedMissionId, setSelectedMissionId] = useState(null);
  const [selectedUserId, setSelectedUserId] = useState(null);

  // Load missions data
  const loadMissions = async (customPage = page) => {
    if (apiCallsInProgress.fetch) {
      return;
    }

    setApiCallsInProgress((prev) => ({ ...prev, fetch: true }));
    setLoading(true);

    try {
      // Determine status based on active tab
      let statusFilter;
      if (activeTab === 0) {
        statusFilter = 'ACTIVE';
      } else if (activeTab === 1) {
        statusFilter = 'INACTIVE';
      } else if (activeTab === 2) {
        statusFilter = 'EXPIRED';
      }

      const params = {
        page: customPage,
        limit: pageLimit,
        ...(debouncedSearch && { search: debouncedSearch }),
        status: statusFilter,
        ...(missionTypeFilter && { mission_type: missionTypeFilter })
      };
      const response = await missionsApiService.listMissions(params);

      // Validate response data - API returns { success, data: [...], pagination: {...} }
      const missions = Array.isArray(response.data)
        ? response.data.filter((item) => item && item.mission_id && typeof item === 'object')
        : [];

      setMissionsData(missions);
      setTotalRows(response.pagination?.total || 0);
      setTotalPages(response.pagination?.total_pages || 0);
    } catch (error) {
      console.error('Error loading missions:', error);
      toast.error('Failed to load missions');
      setMissionsData([]);
      setTotalRows(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
      setApiCallsInProgress((prev) => ({ ...prev, fetch: false }));
    }
  };

  // Track previous values to detect changes
  const prevDebouncedSearch = useRef(debouncedSearch);
  const prevActiveTab = useRef(activeTab);
  const prevMissionTypeFilter = useRef(missionTypeFilter);

  // Reset page to 1 and load missions when filters change
  useEffect(() => {
    const searchChanged = prevDebouncedSearch.current !== debouncedSearch;
    const tabChanged = prevActiveTab.current !== activeTab;
    const typeChanged = prevMissionTypeFilter.current !== missionTypeFilter;

    if (searchChanged || tabChanged || typeChanged) {
      setPage(1);
      loadMissions(1);
    }

    prevDebouncedSearch.current = debouncedSearch;
    prevActiveTab.current = activeTab;
    prevMissionTypeFilter.current = missionTypeFilter;
  }, [debouncedSearch, activeTab, missionTypeFilter]);

  // Load data when page changes
  useEffect(() => {
    loadMissions();
  }, [page]);

  // Event handlers
  const handleAddMissionClick = () => {
    if (apiCallsInProgress.save) {
      return;
    }
    setOpen(true);
  };

  const handleClose = () => setOpen(false);

  const handleEditClose = () => {
    setEditModalOpen(false);
    setSelectedMissionData(null);
  };

  const handleSave = async (data) => {
    if (apiCallsInProgress.save) {
      return;
    }

    setApiCallsInProgress((prev) => ({ ...prev, save: true }));

    try {
      const result = await missionsApiService.createMission(data);
      if (result.success) {
        setOpen(false);
        loadMissions();
        toast.success('Mission created successfully');
      } else {
        throw new Error(result.error || 'Failed to create mission');
      }
    } catch (error) {
      console.error('Error adding mission:', error);
      toast.error('Failed to add mission');
    } finally {
      setApiCallsInProgress((prev) => ({ ...prev, save: false }));
    }
  };

  const handleEditMission = (row) => {
    if (apiCallsInProgress.edit) {
      return;
    }

    setApiCallsInProgress((prev) => ({ ...prev, edit: true }));
    setSelectedMissionData(row);
    setEditModalOpen(true);

    setTimeout(() => {
      setApiCallsInProgress((prev) => ({ ...prev, edit: false }));
    }, 500);
  };

  const handleViewMission = (row) => {
    setSelectedMissionData(row);
    setViewModalOpen(true);
  };

  const handleViewClose = () => {
    setViewModalOpen(false);
    setSelectedMissionData(null);
  };
  const handleProgressClose = () => {
    setCheckProgressOpen(false);
    setSelectedMissionData(null);
  };

  const handleSaveEditedMission = async (missionId, missionData) => {
    if (apiCallsInProgress.edit) {
      return { success: false, error: 'Operation in progress' };
    }

    setApiCallsInProgress((prev) => ({ ...prev, edit: true }));

    try {
      const result = await missionsApiService.updateMission(missionId, missionData);
      if (result.success) {
        loadMissions();
        handleEditClose();
        toast.success('Mission updated successfully');
        return { success: true, data: result.data };
      } else {
        throw new Error(result.error || 'Failed to update mission');
      }
    } catch (error) {
      console.error('Error updating mission:', error);
      toast.error('Failed to update mission');
      return { success: false, error: error.message };
    } finally {
      setApiCallsInProgress((prev) => ({ ...prev, edit: false }));
    }
  };

  const handleDeleteMission = (row) => {
    if (apiCallsInProgress.delete) {
      return;
    }

    setMissionToDelete(row);
    setDeleteModalOpen(true);
  };

  const handleDeleteModalClose = () => {
    setDeleteModalOpen(false);
    setMissionToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!missionToDelete) return;

    if (apiCallsInProgress.delete) {
      return;
    }

    setApiCallsInProgress((prev) => ({ ...prev, delete: true }));
    setDeleteLoading(true);

    try {
      const result = await missionsApiService.deleteMission(missionToDelete.mission_id);
      if (result.success) {
        handleDeleteModalClose();
        loadMissions();
        toast.success('Mission deleted successfully');
      } else {
        throw new Error(result.error || 'Failed to delete mission');
      }
    } catch (error) {
      console.error('Error deleting mission:', error);
      toast.error('Failed to delete mission');
    } finally {
      setDeleteLoading(false);
      setApiCallsInProgress((prev) => ({ ...prev, delete: false }));
    }
  };

  const handleStatusChange = (row, isActive) => {
    if (apiCallsInProgress.status) {
      return;
    }

    setStatusChangeData({ row, newStatus: isActive ? 'ACTIVE' : 'INACTIVE' });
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
      const result = await missionsApiService.updateMissionStatus(row.mission_id, newStatus);
      if (result.success) {
        loadMissions();
        toast.success('Mission status updated successfully');
      } else {
        throw new Error(result.error || 'Failed to update status');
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
    () =>
      getMissionsColumns(
        handleViewMission,
        handleEditMission,
        handleDeleteMission,
        handleStatusChange,
        activeTab,
        apiCallsInProgress,
        setSelectedMissionId,
        setCheckProgressOpen,
        showStatusColumn
      ),
    [
      handleViewMission,
      handleEditMission,
      handleDeleteMission,
      handleStatusChange,
      activeTab,
      apiCallsInProgress,
      setSelectedMissionId,
      setCheckProgressOpen,
      showStatusColumn
    ]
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
        {/* <Typography variant="h4" sx={{ mb: 1, fontWeight: 'bold' }}>
          Missions Management
        </Typography> */}

        {/* Tabs for Active/Inactive/Expired with Badge Style */}
        <Paper elevation={1} sx={{ borderBottom: 1, borderColor: 'divider', mb: 1 }}>
          <Tabs
            value={activeTab}
            onChange={(e, newValue) => setActiveTab(newValue)}
            aria-label="mission status tabs"
            TabIndicatorProps={{ style: { display: 'none' } }}
          >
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
                  <Badge
                    badgeContent={missionsData.filter((m) => m.status === 'ACTIVE').length}
                    sx={{ color: 'secondary.main', ml: 1 }}
                  />
                </span>
              }
              value={0}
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
                  Disable
                  <Badge
                    badgeContent={missionsData.filter((m) => m.status === 'INACTIVE').length}
                    sx={{ color: 'secondary.main', ml: 1 }}
                  />
                </span>
              }
              value={1}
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
                  Expired
                  <Badge
                    badgeContent={missionsData.filter((m) => m.status === 'EXPIRED').length}
                    sx={{ color: 'secondary.main', ml: 1 }}
                  />
                </span>
              }
              value={2}
            />
          </Tabs>
        </Paper>

      

        {/* Filters Section */}
        <Paper elevation={1} sx={{ p: 0.5, bgcolor: 'background.default', mb: 1 }}>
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
                placeholder="Search Missions"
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
                options={[
                  { label: '', value: '' },
                  { label: 'Stake Amount', value: 'STAKE_AMOUNT' },
                  { label: 'Wins', value: 'WINS' },
                  { label: 'Deposits', value: 'DEPOSITS' }
                ]}
                value={
                  [
                    { label: '', value: '' },
                    { label: 'Stake Amount', value: 'STAKE_AMOUNT' },
                    { label: 'Wins', value: 'WINS' },
                    { label: 'Deposits', value: 'DEPOSITS' }
                  ].find((opt) => opt.value === missionTypeFilter) || null
                }
                onChange={(event, newValue) => setMissionTypeFilter(newValue?.value || '')}
                getOptionLabel={(option) => option.label}
                size="small"
                renderInput={(params) => <TextField {...params} label="Mission Type" />}
                sx={{
                  minWidth: { xs: 250, sm: 220 }
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={2} sx={{ mt: { xs: 1, sm: 0 } }}>
              <PermissionWrapper allowedRoles={['SAD', 'AD', 'SA', 'AG']} allowedPermissions={['WRITE']}>
                <AnimateButton>
                  <Button
                    fullWidth
                    variant="contained"
                    onClick={handleAddMissionClick}
                    disabled={loading || apiCallsInProgress.save}
                    sx={{
                      bgcolor: 'secondary.main',
                      minHeight: 'auto',
                      whiteSpace: 'normal',
                      textAlign: 'center',
                      opacity: loading || apiCallsInProgress.save ? 0.6 : 1
                    }}
                  >
                    {apiCallsInProgress.save ? 'Creating...' : 'Add Mission'}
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
          width: '100%'
        }}
      >
        <Paper elevation={1}>
          <Box sx={{ height: 'auto' }}>
            <DataGrid
              getRowId={(row) => row.mission_id}
              rows={missionsData}
              columns={columns}
              loading={loading}
              rowCount={totalRows}
              sx={{
                ...getDataGridTheme(mode),

                minHeight: Math.max(missionsData.length), // Adjusts height dynamically
                maxHeight: 'auto',
                '& .MuiDataGrid-cell': {
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                },
                '& .MuiDataGrid-columnHeaderTitle': {
                  fontWeight: 'bold',
                  whiteSpace: 'normal',
                                  lineHeight: 1.2,

                  textAlign: 'center'
                }
              }}
              {...getDataGridProps(missionsData)}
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

        <AddMissionModal open={open} onClose={handleClose} onSave={handleSave} disabled={apiCallsInProgress.save} />

        <EditMissionModal
          open={editModalOpen}
          onClose={handleEditClose}
          missionData={selectedMissionData}
          onSave={handleSaveEditedMission}
          disabled={apiCallsInProgress.edit}
        />

        <ViewMissionsModal open={viewModalOpen} onClose={handleViewClose} missionData={selectedMissionData} />
        <CheckUserProgressModal
          open={checkProgressOpen}
          onClose={handleProgressClose}
          missionId={selectedMissionId}
          userId={selectedUserId}
        />

        <ConfirmationModal
          open={deleteModalOpen}
          onClose={handleDeleteModalClose}
          onConfirm={handleConfirmDelete}
          title="Delete Mission"
          message={`Are you sure you want to delete the mission "${missionToDelete?.title || 'this mission'}"? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          confirmColor="warning"
          loading={deleteLoading || apiCallsInProgress.delete}
        />

        <ConfirmationModal
          open={statusModalOpen}
          onClose={handleStatusModalClose}
          onConfirm={handleConfirmStatusChange}
          title="Change Mission Status"
          message={`Are you sure you want to set this mission to "${statusChangeData?.newStatus || 'UNKNOWN'}"?`}
          confirmText="Yes, Change"
          cancelText="No"
          confirmColor="warning"
          loading={statusLoading || apiCallsInProgress.status}
        />
      </Box>
    </Box>
  );
}

export default Missions;
