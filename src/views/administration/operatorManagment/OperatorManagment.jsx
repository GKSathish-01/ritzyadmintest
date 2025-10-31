import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Avatar,
  Grid,
  Button,
  Switch,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  IconButton
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { toast } from 'react-toastify';
import { operatorApiService } from './mockData';

function OperatorManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);

  const loadOperatorsData = async () => {
    setLoading(true);
    try {
      const pagination = { page: 0, pageSize: 0 }; // or your real values
      const fetchedOperators = await operatorApiService.listOperators(pagination);
      const allOperators = fetchedOperators || [];
      setUsers(allOperators);
      setLoading(false);

      // If you want to apply extra filtering logic:
      // applyFilters(allOperators);
    } catch (error) {
      console.error('Error loading operators:', error);
      toast.error('Failed to load operators data');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOperatorsData();
  }, []);

  const handleToggleActive = (id) => {
    setUsers((prev) => prev.map((user) => (user.providerId === id ? { ...user, isActive: !user.isActive } : user)));
  };

  const handleActionClick = (event, user) => {
    setAnchorEl(event.currentTarget);
    setSelectedUser(user);
  };

  const handleMenuClick = (action) => {
    setAnchorEl(null);
    if (action === 'View') {
      setViewOpen(true);
    }
  };

  return (
    <>
      {loading ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h3" sx={{ color: 'text.color' }}>
            Loading...
          </Typography>
        </Box>
      ) : users.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h4" sx={{ color: 'text.secondary', fontWeight: 'bold' }}>
            No Operator Found
          </Typography>
        </Box>
      ) : (
        <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', mt: 5 }}>
          <Grid container spacing={3} justifyContent="center">
            {users?.map((user) => (
              <Grid item key={user.providerId}>
                <Typography variant="h3" sx={{ mb: 1, fontWeight: 'bold', textAlign: 'center' }}>
                  Operator Management
                </Typography>
                <Card
                  sx={{
                    width: { xs: 300, sm: 300, md: 375 },
                    borderRadius: 3,
                    boxShadow: '0 8px 16px rgba(0,0,0,0.2)',
                    transition: '0.3s',
                    '&:hover': {
                      transform: 'scale(1.05)',
                      boxShadow: '0 12px 24px rgba(0,0,0,0.3)'
                    }
                  }}
                >
                  <CardContent sx={{ textAlign: 'center' }}>
                    <Avatar
                      src={user.avatar || '/src/assets/images/users/user-round.svg'}
                      alt={user.provider_name}
                      sx={{ width: 70, height: 70, margin: '0 auto', mb: 2 }}
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                      <Typography variant="h6">Provider Name</Typography>

                      <Typography variant="h6" fontWeight="bold">
                        {user.provider_name}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                      <Typography variant="h6">Provider ID</Typography>

                      <Typography variant="h6" ontWeight="bold">
                        {user.provider_id}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                      <Typography variant="h6">Active:</Typography>
                      <Switch
                        checked={user.status === 'ACTIVE'} // true if ACTIVE
                        color="success"
                        onChange={() => handleToggleActive(user.provider_id)}
                      />
                    </Box>

                    <Button
                      variant="contained"
                      onClick={(e) => handleActionClick(e, user)}
                      sx={{ bgcolor: 'secondary.main', minWidth: 100, mt: 1 }}
                    >
                      Action
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Menu */}
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
            <MenuItem onClick={() => handleMenuClick('View')}>View</MenuItem>
          </Menu>

          {/* View Dialog */}
          <Dialog open={viewOpen} onClose={() => setViewOpen(false)}>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between' }}>
              Operator Details
              <IconButton onClick={() => setViewOpen(false)}>
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <DialogContent>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Operator ID</TableCell>
                    <TableCell>Operator Name</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((row) => (
                    <TableRow key={row.provider_id}>
                      <TableCell>{row.provider_id}</TableCell>
                      <TableCell>{row.provider_name}</TableCell>
                      <TableCell>
                        <Switch checked={row.isActive} color="success" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </DialogContent>
          </Dialog>
        </Box>
      )}
    </>
  );
}

export default OperatorManagement;
