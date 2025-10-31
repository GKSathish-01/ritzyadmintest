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
  TablePagination
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Search as SearchIcon } from '@mui/icons-material';
import useConfig from 'hooks/useConfig';
import { toast } from 'react-toastify';

// Import separated data and columns
import { getUserManagmentColumns } from './columns';
import { apiService } from './mockData';
import { getDataGridTheme, getDataGridProps } from 'themes/dataGridTheme';
import EditUserModal from './modals/EditUserModal';

function UserManagment() {
  const theme = useTheme();
  const { mode } = useConfig();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Local state for filters
  const [filters, setFilters] = useState({
    searchUserId: '',
  });

  // State for table data and pagination
  const [allUserData, setAllUserData] = useState([]); // Store all data from API
  const [userData, setUserData] = useState([]); // Filtered data for display
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [pageLimit, setPageLimit] = useState(10);
  const [totalRows, setTotalRows] = useState(0);

  // Modal states
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedUserData, setSelectedUserData] = useState(null);

  // Event handlers for user actions
  const handleEditUser = (row) => {
    console.log('Opening edit user for:', row);
    setSelectedUserData(row);
    setEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setEditModalOpen(false);
    setSelectedUserData(null);
  };

  const handleSaveUser = async (updatedUserData) => {
    try {
      const result = await apiService.updatePortalUser(updatedUserData);

      if (result.success) {
        // Update both allUserData and current userData
        setAllUserData(prevData =>
          prevData.map(user =>
            user.UserKey === updatedUserData.UserKey
              ? updatedUserData
              : user
          )
        );

        setUserData(prevData =>
          prevData.map(user =>
            user.UserKey === updatedUserData.UserKey
              ? updatedUserData
              : user
          )
        );

        toast.success('User updated successfully');
      } else {
        toast.error(result.error || 'Failed to update user');
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error('Failed to update user');
      throw error;
    }
  };

  const handleStatusChange = async (row, isActive) => {
    console.log('Changing status for:', row, 'to:', isActive);
    setLoading(true);

    try {
      const result = await apiService.updateUserStatus(row, isActive);

      if (result.success) {
        // Update both allUserData and current userData
        const updatedUser = { ...row, Status: isActive ? 'ACTIVE' : 'INACTIVE' };

        setAllUserData(prevData =>
          prevData.map(user =>
            user.UserKey === row.UserKey ? updatedUser : user
          )
        );

        setUserData(prevData =>
          prevData.map(user =>
            user.UserKey === row.UserKey ? updatedUser : user
          )
        );

        toast.success(`User status updated successfully`);
      } else {
        toast.error(result.error || 'Failed to update user status');
      }
    } catch (error) {
      console.error('Error updating user status:', error);
      toast.error('Failed to update user status');
    } finally {
      setLoading(false);
    }
  };

  // Table columns configuration - imported from separate file
  const columns = useMemo(() => getUserManagmentColumns(handleEditUser, handleStatusChange), [handleEditUser, handleStatusChange]);

  // Load users data from API
  const loadUsersData = async () => {
    setLoading(true);
    try {
      // Load all data without pagination for client-side filtering
      const pagination = { page: 0, pageSize: 0 }; // pageSize: 0 means get all data
      const fetchedUsersData = await apiService.getPortalUsers(pagination);

      const allUsers = fetchedUsersData.users || [];
      setAllUserData(allUsers);

      // Apply current filters to the data
      applyFilters(allUsers);
    } catch (error) {
      console.error('Error loading users:', error);
      toast.error('Failed to load users data');
      setAllUserData([]);
      setUserData([]);
      setTotalRows(0);
    } finally {
      setLoading(false);
    }
  };

  // Apply client-side filtering
  const applyFilters = (dataToFilter = allUserData) => {
    let filteredData = [...dataToFilter];

    // Filter by search term (UserId or UserName)
    if (filters.searchUserId.trim()) {
      const searchTerm = filters.searchUserId.toLowerCase().trim();
      filteredData = filteredData.filter(user =>
        user.UserId?.toLowerCase().includes(searchTerm) ||
        user.UserName?.toLowerCase().includes(searchTerm)
      );
    }

    // Apply pagination to filtered data
    const startIndex = page * pageLimit;
    const endIndex = startIndex + pageLimit;
    const paginatedData = filteredData.slice(startIndex, endIndex);

    setUserData(paginatedData);
    setTotalRows(filteredData.length);
  };

  // Load data on component mount
  useEffect(() => {
    loadUsersData();
  }, []);

  // Apply filters when pagination or filters change
  useEffect(() => {
    if (allUserData.length > 0) {
      applyFilters();
    }
  }, [page, pageLimit, filters, allUserData]);

  // Filter change handler
  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
    // Reset to first page when filtering
    setPage(0);
  };

  // Apply filters handler (now just triggers the useEffect)
  const handleApplyFilters = () => {
    console.log('Applying filters:', filters);
    // Reset to first page when applying filters
    setPage(0);
    // The useEffect will handle the actual filtering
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
          User Managment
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
        <Grid container
    spacing={1}
    sx={{
      mb: 1,
      mt: 1,
      flexDirection: { xs: 'column', sm: 'row' }, // column on mobile, row on desktop
      alignItems: { xs: 'center', sm: 'flex-start' }, // center items on mobile
      justifyContent: 'space-between',
    }}>
          <Grid item xs={12} sm={6} md={3} lg={2.4}>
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

          <Grid item xs={12} sm={12} md={2} lg={2.4}>
            <Button
              fullWidth
              variant="contained"
              onClick={handleApplyFilters}
              disabled={loading}
              sx={{
                bgcolor: 'secondary.main',

              }}
            >
              Add New User
            </Button>
          </Grid>
        </Grid>
      </Paper>
        <Paper elevation={1}>
   <Box sx={{ overflowX: 'auto' }}>

        <DataGrid
          getRowId={(data) => data.UserKey}
          rows={userData}
         columns={columns.map((col) => ({
      ...col,
      minWidth: col.minWidth || 100, // prevent compression
      renderHeader: (params) => (
        <Typography
          sx={{
            fontSize: isMobile ? '0.7rem' : '0.85rem',
            fontWeight: 600,
            whiteSpace: 'normal',  // wrap header text
            lineHeight: 1.2,
            textAlign: 'center',
          }}
        >
          {params.colDef.headerName}
        </Typography>
      ),
      renderCell: (params) => (
        <Typography
          sx={{
            fontSize: isMobile ? '0.7rem' : '0.8rem',
            textAlign: 'center',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {params.value?.toLocaleString?.() ?? params.value}
        </Typography>
      ),
    }))}
          loading={loading}
          rowCount={totalRows}
          sx={{
      ...getDataGridTheme(mode),
      minHeight: 300,
      '& .MuiDataGrid-cell': {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
      },
    }}
          {...getDataGridProps(userData)}
          hideFooterPagination
          hideFooter={true}
        />
   </Box>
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
      {/* <Paper
        elevation={1}
        sx={{
          p: 1,
          mb: 1,
          bgcolor: 'background.default'
        }}
      >
        <Grid container justifyContent={"space-between"}  sx={{ mb: 1, mt: 1 }}>
          <Grid item xs={12} sm={6} md={3} lg={2.4}>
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
              Add New User
            </Button>
          </Grid>
        </Grid>
      </Paper> */}
      {/* <Paper elevation={1}>
        <DataGrid
          getRowId={(data) => data.UserKey}
          rows={userData}
          columns={columns}
          loading={loading}
          rowCount={totalRows}
          sx={{
            ...getDataGridTheme(mode),
            height: "auto",
            minHeight: "auto",
            '& .MuiDataGrid-cell': {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center'
            }
          }}
          {...getDataGridProps(userData)}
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
      </Paper> */}

      {/* Edit User Modal */}
      <EditUserModal
        open={editModalOpen}
        onClose={handleCloseEditModal}
        userData={selectedUserData}
        onSave={handleSaveUser}
      />
    </Box>
  );
}

export default UserManagment;
