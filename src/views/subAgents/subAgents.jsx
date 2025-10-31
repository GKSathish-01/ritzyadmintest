import React, { useState, useEffect } from 'react';
import {
  Card,
  Tabs,
  Badge,
  Box,
  TextField,
  Autocomplete,
  Tab,
  TablePagination,
  Button,
  Tooltip,
  Dialog,
  DialogTitle,
  IconButton,
  DialogContent,
    Typography,
  Paper
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import { DataGrid } from '@mui/x-data-grid';
import useConfig from 'hooks/useConfig';
import { ThemeMode } from 'config';
import { getUserDetails } from '../../utils/jwtDecode';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AddSubAgentModal from './AddSubAgentModal';
import { IconX } from '@tabler/icons-react';
import { getUserCounts, getUsers, updateUserStatus, toggleUserStatus } from '../../services/userService';
import ConfirmationModal from '../../components/ConfirmationModal';
import { getDataGridTheme, getDataGridProps } from 'themes/dataGridTheme';
import AnimateButton from 'ui-component/extended/AnimateButton';
import { getActiveSubAgentColumns, getDisabledSubAgentColumns } from '../../utils/tables/userTables';
import EditSubAgentModal from './EditSubAgentModal';
import PermissionWrapper from '../../utils/PermissionWrapper';
import { Search as SearchIcon, ArrowBackIos, ArrowForwardIos } from '@mui/icons-material';

function subAgents() {
  const { mode } = useConfig();
  const userDetails = getUserDetails();
  const [activeTab, setActiveTab] = useState('active');
  const [seachQuery, setSearchQuery] = useState('');
  const [seachQuery2, setSearchQuery2] = useState('');
  const [permission, setPermission] = useState('');
  const [counts, setCounts] = useState({});
  const [userData, setUserData] = useState({});
  const [options, setOptions] = useState({});
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [pageLimit, setPageLimit] = useState(10);
  const [openAddModal, setOpenAddModal] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [rowData, setRowData] = useState({});
  const [id, setId] = useState(userDetails.user_id);
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    type: '',
    loading: false,
    userData: null
  });
    const totalPages = Math.ceil(userData.total_count / pageLimit) || 1;
const handleNextPage = () => {
  if (page + 1 < totalPages) {
    setPage((prev) => prev + 1);
  }
};

const handlePrevPage = () => {
  if (page > 0) {
    setPage((prev) => prev - 1);
  }
};
  useEffect(() => {
    if (userDetails) {
      getusers(id, 'SAG', activeTab, permission, seachQuery, page, pageLimit);
    }
  }, [permission, seachQuery, page, pageLimit, activeTab, seachQuery2, id]);
  const getusers = async (userId, role, status, permission, search, page, limit) => {
    try {
      setLoading(true);
      const response = await getUsers(userId, role, status, permission, search, page + 1, limit);
      // Handle the new API response structure
      if (response.status === 'success' && response.data) {
        setUserData({
          users: response.data.users || [],
          total_count: response.data.pagination?.total_records || 0,
          pagination: response.data.pagination,
          summary: response.data.summary
        });

        // Extract counts from the summary and set them
        if (response.data.summary) {
          setCounts({
            total_users: response.data.summary.total_users || 0,
            active_users: response.data.summary.active_users || 0,
            inactive_users: response.data.summary.inactive_users || 0
          });
        }
      } else {
        setUserData({ users: [], total_count: 0 });
        setCounts({ total_users: 0, active_users: 0, inactive_users: 0 });
      }
    } catch (err) {
      console.log(err.message);
      toast.error(err.message);
      setUserData({ users: [], total_count: 0 });
      setCounts({ total_users: 0, active_users: 0, inactive_users: 0 });
    } finally {
      setLoading(false);
    }
  };
  // const getAgents = async (userId, role, status, permission, search, page, limit) => {
  //   try {
  //     setLoading(true);
  //     const data = await getUsers(userId, role, status, permission, search, page + 1, (limit = 10));
  //     const formattedOptions = data.users.map((user) => ({
  //       id: user.id, // Set `id` as the identifier
  //       label: user.email // Set `label` as the email
  //     }));
  //     setOptions(formattedOptions);
  //   } catch (err) {
  //     console.log(err.message);
  //     toast.error(err.message);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleChangeTab = (event, newValue) => {
    setUserData([]);
    setActiveTab(newValue);
  };
  const handleChange = (event, newPage) => {
    setPage(newPage);
  };
  const handleChangeRowsPerPage = (event) => {
    setPageLimit(parseInt(event.target.value, 10));
    setPage(0);
  };
  const handleUserAction = async (row, isActive, isDelete = false) => {
    const data = {
      user_id: row.id,
      is_active: isActive,
      ...(isDelete && { delete: true })
    };

    try {
      const response = await updateUserStatus(data);
      const successMessage =
        response?.message ||
        (isDelete ? 'SubAgent deleted successfully' : isActive ? 'SubAgent activated successfully' : 'SubAgent deactivated successfully');

      toast.success(successMessage);

      // Refresh user data
      getusers(id, 'SAG', activeTab, permission, seachQuery, page, pageLimit);
    } catch (error) {
      toast.error(
        error.message ||
          (isDelete ? 'Failed to delete SubAgent' : isActive ? 'Failed to activate SubAgent' : 'Failed to deactivate SubAgent')
      );
    }
  };

  // New functions for status toggle with confirmation
  const handleActivateClick = (row) => {
    setConfirmModal({
      open: true,
      type: 'activate',
      loading: false,
      userData: row
    });
  };

  const handleDeactivateClick = (row) => {
    setConfirmModal({
      open: true,
      type: 'deactivate',
      loading: false,
      userData: row
    });
  };

  const handleConfirmStatusChange = async () => {
    setConfirmModal((prev) => ({ ...prev, loading: true }));

    try {
      const isActive = confirmModal.type === 'activate';
      const response = await toggleUserStatus(confirmModal.userData.user_id, isActive);

      const successMessage = isActive ? 'SubAgent activated successfully' : 'SubAgent deactivated successfully';

      toast.success(successMessage);

      // Refresh user data
      getusers(id, 'SAG', activeTab, permission, seachQuery, page, pageLimit);

      // Close modal on success
      setConfirmModal({ open: false, type: '', loading: false, userData: null });
    } catch (error) {
      console.error(error || 'Failed to update status');
      toast.error(error.message || 'Failed to update subagent status');
      // Keep modal open on error, just stop loading
      setConfirmModal((prev) => ({ ...prev, loading: false }));
    }
  };

  const handleCloseConfirmModal = () => {
    if (!confirmModal.loading) {
      setConfirmModal({ open: false, type: '', loading: false, userData: null });
    }
  };
  const handleEditUser = (row) => {
    setRowData(row); // Set the row data
    setOpenEdit(true); // Open the edit modal
    setOpenAddModal(true); // Ensure the modal itself is open
  };
  // Usage in columns
  const activeUserColumns = getActiveSubAgentColumns(
    (row) => handleDeactivateClick(row),
    (row) => handleEditUser(row)
  );
  const disabledUserColumns = getDisabledSubAgentColumns(
    (row) => handleActivateClick(row),
    (row) => handleUserAction(row, false, true)
  );

  // const handleInputChange = (event, newValue) => {
  //   setSearchQuery2(newValue);
  // };
  // const handleSelection = (event, value) => {
  //   setId(value ? value.id : userDetails.user_id);
  // };
  const handleModalClose = () => {
    getusers(id, 'SAG', activeTab, permission, seachQuery, page, pageLimit);
    setOpenAddModal(false);
    setOpenEdit(false);
  };

  return (
    <Grid sx={{ display: 'flex', flexDirection: 'column' }}>
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={activeTab}
            onChange={handleChangeTab}
            aria-label="basic tabs example"
            sx={{
              '& .MuiTabs-indicator': {
                backgroundColor: 'secondary.light'
              }
            }}
          >
            <Tab
              sx={{
                color: 'secondary.dark',
                '&:hover': {
                  bgcolor: mode === ThemeMode.DARK ? 'transparent' : 'secondary.light'
                },
                '&.Mui-selected': {
                  bgcolor: mode === ThemeMode.DARK ? 'transparent' : 'secondary.light',
                  color: 'secondary.main',
                  // borderBottom: '3px solid secondary.main', // Bottom border effect
                  '&:hover': {
                    color: 'secondary.main',
                    bgcolor: mode === ThemeMode.DARK ? 'transparent' : 'secondary.light'
                  }
                }
              }}
              label={
                <span>
                  Active
                  <Badge
                    badgeContent={counts.active_users || 0}
                    sx={{
                      color: 'secondary.main'
                    }}
                    style={{ marginLeft: '15px' }}
                    max={9999999}
                    showZero
                  />
                </span>
              }
              value="active"
            />
            <Tab
              sx={{
                color: 'secondary.dark',
                '&:hover': {
                  bgcolor: mode === ThemeMode.DARK ? 'transparent' : 'secondary.light'
                },
                '&.Mui-selected': {
                  bgcolor: mode === ThemeMode.DARK ? 'transparent' : 'secondary.light',
                  color: 'secondary.main',
                  // borderBottom: '3px solid secondary.main', // Bottom border effect
                  '&:hover': {
                    color: 'secondary.main',
                    bgcolor: mode === ThemeMode.DARK ? 'transparent' : 'secondary.light'
                  }
                }
              }}
              label={
                <span>
                  Disable
                  <Badge
                    badgeContent={counts.inactive_users || 0}
                    sx={{
                      color: 'secondary.main'
                    }}
                    style={{ marginLeft: '15px' }}
                    max={9999999}
                    showZero
                  />
                </span>
              }
              value="disabled"
            />
          </Tabs>
        </Box>
      </Card>
         <Paper elevation={1} sx={{my:1}}>
      
      <Grid
        sx={{
          display: 'flex',
         
             flexDirection: {
            xs: 'column', // mobile
            sm: 'row'
          },
          alignItems: 'center',
        }}
        m={1}
      >
        <Grid xs={12} sm={6} md={3}>
          <TextField  sx={{ minWidth: { xs: 250, sm: 220 },m:1 }} placeholder="search " onChange={(e) => setSearchQuery(e.target.value)} size="small" />
        </Grid>
        {/* {userDetails.role !== 'SAG' && (
          <Grid>
            <Autocomplete
              sx={{ width: '300px' }}
              options={options}
              getOptionLabel={(option) => option.label + ' (' + option.id + ')'}
              onChange={handleSelection}
              onInputChange={handleInputChange}
              renderInput={(params) => <TextField {...params} label="Select Agent / SubAgent" size="small" variant="outlined" />}
            />
          </Grid>
        )} */}
        <PermissionWrapper allowedRoles={['SAD', 'AD', 'AG']} allowedPermissions={['WRITE']}>
          <AnimateButton xs={12} sm={6} md={3}>
            <Button color="secondary" fullWidth  variant="contained" onClick={() => setOpenAddModal(true)}>
              Add SubAgent
            </Button>
          </AnimateButton>
        </PermissionWrapper>
      </Grid>
</Paper>
      <Paper elevation={1} sx={{ width: '100%', overflowX: 'auto' }}>
        <Box sx={{ minWidth: '800px' }}>
          <DataGrid
            rows={userData.users || []}
            columns={activeTab === 'active' ? activeUserColumns : disabledUserColumns}
            getRowId={(data) => `${data.id}`}
            loading={loading}
            // sx={{
            //   ...getDataGridTheme(mode),
            //   height: "auto",
            //   minHeight: "auto"
            // }}
            sx={{
              ...getDataGridTheme(mode),
                  minHeight: Math.max(userData.length), // Adjusts height dynamically
      maxHeight: 'auto',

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
            {...getDataGridProps(userData.users || [])}
            hideFooterPagination
            hideFooter={true}
          />
        </Box>
        {/* <Box display={'flex'} justifyContent={'flex-end'}>
          <TablePagination
            component="div"
            count={userData.total_count}
            page={page}
            onPageChange={handleChange}
            rowsPerPage={pageLimit}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </Box> */}
        <Box display="flex" justifyContent="flex-end" alignItems="center" sx={{ p: 1 }}>
                          <IconButton
                            onClick={handlePrevPage}
                            disabled={page === 0}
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
                            Page {page + 1} of {totalPages} (Showing {pageLimit} per page)
                          </Typography>
                        
                          <IconButton
                            onClick={handleNextPage}
                            disabled={page + 1 >= totalPages}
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
      <Dialog open={openAddModal} onClose={handleModalClose} fullWidth maxWidth="xs">
        <DialogTitle>{openEdit ? 'Edit subAgent' : 'Add New subAgent'}</DialogTitle>
        <IconButton
          aria-label="close"
          onClick={() => handleModalClose()}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8
          }}
        >
          <IconX />
        </IconButton>
        <DialogContent>
          {openEdit ? <EditSubAgentModal rowData={rowData} onClose={() => handleModalClose()} /> : <AddSubAgentModal  onClose={()=>handleModalClose()} />}
        </DialogContent>
      </Dialog>

      {/* Status Change Confirmation Modal */}
      <ConfirmationModal
        open={confirmModal.open}
        onClose={handleCloseConfirmModal}
        onConfirm={handleConfirmStatusChange}
        title={confirmModal.type === 'activate' ? 'Activate SubAgent' : 'Deactivate SubAgent'}
        message={
          confirmModal.type === 'activate'
            ? `Are you sure you want to activate subagent "${confirmModal.userData?.username}"? This will allow them to access the system.`
            : `Are you sure you want to deactivate subagent "${confirmModal.userData?.username}"? This will prevent them from accessing the system.`
        }
        confirmText={confirmModal.type === 'activate' ? 'Activate' : 'Deactivate'}
        cancelText="Cancel"
        confirmColor={confirmModal.type === 'activate' ? 'success' : 'warning'}
        loading={confirmModal.loading}
      />
    </Grid>
  );
}

export default subAgents;
