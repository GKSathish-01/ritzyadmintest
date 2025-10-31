import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  Grid2 as Grid,
  CircularProgress,
  Alert,
  IconButton,
  MenuItem
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';

const EditUserModal = ({ open, onClose, userData, onSave }) => {
  const [formData, setFormData] = useState({
    UserId: '',
    UserName: '',
    OperatorId: '',
    Role: '',
    Status: 'ACTIVE'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Available roles
  const roles = [
    { value: 'OperatorAdmin', label: 'Operator Admin' },
    { value: 'CGPAdmin', label: 'CGP Admin' },
    { value: 'SuperAdmin', label: 'Super Admin' }
  ];

  // Available statuses
  const statuses = [
    { value: 'ACTIVE', label: 'Active' },
    { value: 'INACTIVE', label: 'Inactive' }
  ];

  // Initialize form data when modal opens
  useEffect(() => {
    if (open && userData) {
      setFormData({
        UserId: userData.UserId || '',
        UserName: userData.UserName || '',
        OperatorId: userData.OperatorId || '',
        Role: userData.Role || '',
        Status: userData.Status || 'ACTIVE'
      });
      setError(null);
    }
  }, [open, userData]);

  // Handle form field changes
  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle form submission
  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      const updatedUserData = {
        ...userData,
        ...formData,
        UserKey: userData.UserKey // Preserve the original UserKey
      };

      await onSave(updatedUserData);
      onClose();
    } catch (err) {
      console.error('Error saving user:', err);
      setError('Failed to save user data');
    } finally {
      setLoading(false);
    }
  };

  // Handle modal close
  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  if (!userData) return null;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          minHeight: '400px'
        }
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pb: 1
        }}
      >
        <Typography variant="h6" component="div">
          Edit User
        </Typography>
        <IconButton
          onClick={handleClose}
          disabled={loading}
          sx={{ color: 'grey.500' }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight="200px"
          >
            <CircularProgress />
          </Box>
        ) : (
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="User ID"
                value={formData.UserId}
                onChange={(e) => handleChange('UserId', e.target.value)}
                disabled // User ID should not be editable
                variant="outlined"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="User Name"
                value={formData.UserName}
                onChange={(e) => handleChange('UserName', e.target.value)}
                variant="outlined"
                required
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Operator ID"
                value={formData.OperatorId}
                onChange={(e) => handleChange('OperatorId', e.target.value)}
                variant="outlined"
                required
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Role"
                value={formData.Role}
                onChange={(e) => handleChange('Role', e.target.value)}
                variant="outlined"
                required
              >
                {roles.map((role) => (
                  <MenuItem key={role.value} value={role.value}>
                    {role.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Status"
                value={formData.Status}
                onChange={(e) => handleChange('Status', e.target.value)}
                variant="outlined"
                required
              >
                {statuses.map((status) => (
                  <MenuItem key={status.value} value={status.value}>
                    {status.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="User Key"
                value={userData.UserKey}
                disabled
                variant="outlined"
                helperText="User Key cannot be modified"
              />
            </Grid>
          </Grid>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button
          onClick={handleClose}
          disabled={loading}
          variant="outlined"
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={loading}
          variant="contained"
          color="primary"
        >
          {loading ? 'Saving...' : 'Save Changes'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditUserModal;
