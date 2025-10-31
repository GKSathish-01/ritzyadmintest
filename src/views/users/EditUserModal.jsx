import React, { useState } from 'react';
import {
  TextField,
  Button,
  Box,
  IconButton,
  Typography,
  Divider,
  Paper
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import CloseIcon from '@mui/icons-material/Close';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { resetUserPassword, resetUser2FA, updateUser } from '../../services/userService';
import AnimateButton from 'ui-component/extended/AnimateButton';
import { IconCopy } from '@tabler/icons-react';
import { toast } from 'react-toastify';
import ConfirmationModal from '../../components/ConfirmationModal';

function EditUserModal({ rowData, onClose }) {
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  const [resetResponse, setResetResponse] = useState('');
  const [passwordResetDone, setPasswordResetDone] = useState(false);
  const [twoFAResetDone, setTwoFAResetDone] = useState(false);
  const [confirmModal, setConfirmModal] = useState({ open: false, type: '', loading: false });

  const formik = useFormik({
    initialValues: {
      username: rowData?.username || '',
      email: rowData?.email || '',
      mobile: rowData?.mobile || ''
    },
    validationSchema: Yup.object({
      username: Yup.string().required('Username is required'),
      email: Yup.string().email('Invalid email').required('Email is required'),
      mobile: Yup.string()
        .matches(/^\+\d{1,3}\d{10}$/, 'Must include country code (e.g., +918074654313)')
        .required('Mobile number is required')
    }),
    onSubmit: async (values) => {
      try {
        await updateUser(rowData.user_id, values);
        toast.success('User updated successfully');
        if (onClose) onClose();
      } catch (error) {
        console.error(error || 'Failed to update user');
        toast.error(error.message || 'Failed to update user');
      }
    }
  });

  const copyToClipboard = (text) => {
    navigator.clipboard
      .writeText(text)
      .then(() => toast.success('Copied to clipboard!', { autoClose: 2000 }))
      .catch(() => toast.error('Failed to copy to clipboard.', { autoClose: 2000 }));
  };

  const handleResetPasswordClick = () => {
    setConfirmModal({ open: true, type: 'password', loading: false });
  };

  const handleReset2FAClick = () => {
    setConfirmModal({ open: true, type: '2fa', loading: false });
  };

  const handleConfirmAction = async () => {
    setConfirmModal((prev) => ({ ...prev, loading: true }));
    try {
      if (confirmModal.type === 'password') {
        const response = await resetUserPassword(rowData.user_id);
        toast.success(response.message);
        setResetResponse(response.generated_password);
        setShowPasswordReset(true);
        setPasswordResetDone(true);
      } else if (confirmModal.type === '2fa') {
        const response = await resetUser2FA(rowData.user_id);
        toast.success(response.message);
        setTwoFAResetDone(true);
      }
      setConfirmModal({ open: false, type: '', loading: false });
    } catch (error) {
      console.error(error || 'Failed to perform action');
      toast.error(error.message || 'Failed to perform action');
      setConfirmModal((prev) => ({ ...prev, loading: false }));
    }
  };

  const handleCloseConfirmModal = () => {
    if (!confirmModal.loading) {
      setConfirmModal({ open: false, type: '', loading: false });
    }
  };

  return (
    <Paper
      elevation={6}
      sx={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '100%',
        maxWidth: 500,
        borderRadius: 2,
        overflow: 'hidden',
        zIndex: 1300
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2 }}>
        <Typography variant="h4" fontWeight={600}>
          Edit User
        </Typography>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Divider />

      {/* Form */}
      <Box component="form" onSubmit={formik.handleSubmit} sx={{ p: 4 }}>
        {/* <Grid container spacing={2}> */}
          <Grid item xs={12} my={1} >
            <TextField
              fullWidth
              label="Username"
              name="username"
              value={formik.values.username}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.username && Boolean(formik.errors.username)}
              helperText={formik.touched.username && formik.errors.username}
            />
          </Grid>
          <Grid item xs={12}  my={1}>
            <TextField
              fullWidth
              label="Email"
              name="email"
              type="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.email && Boolean(formik.errors.email)}
              helperText={formik.touched.email && formik.errors.email}
            />
          </Grid>
          <Grid item xs={12} my={1} >
            <TextField
              fullWidth
              label="Mobile Number (with country code)"
              name="mobile"
              type="tel"
              placeholder="+919876543210"
              value={formik.values.mobile}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.mobile && Boolean(formik.errors.mobile)}
              helperText={formik.touched.mobile && formik.errors.mobile}
            />
          </Grid>

          {/* Buttons in a single line */}
       
          {/* Show password reset credentials */}
          {showPasswordReset && (
            <Grid item xs={12}>
              <Box mt={2} p={2} bgcolor="#f9f9f9" borderRadius={1}>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Typography variant="subtitle1" fontWeight={600}>
                    User Credentials
                  </Typography>
                  <IconButton
                    onClick={() =>
                      copyToClipboard(
                        `Username: ${rowData.username}\nEmail: ${rowData.email}\nPassword: ${resetResponse}`
                      )
                    }
                  >
                    <IconCopy />
                  </IconButton>
                </Box>
                <Typography variant="body2">Username: {rowData.username}</Typography>
                <Typography variant="body2">Email: {rowData.email}</Typography>
                <Typography variant="body2">Password: {resetResponse}</Typography>
              </Box>
            </Grid>
          )}
        {/* </Grid> */}
      </Box>

      {/* Footer */}
      <Divider />
      <Box m={2} sx={{ display: 'flex',gap:1, justifyContent: 'flex-end' }}>
              <AnimateButton sx={{ flex: 1 }}>
                <Button
                  color="secondary"
                  fullWidth
                  variant="contained"
                  onClick={handleResetPasswordClick}
                  disabled={passwordResetDone}
                >
                  {passwordResetDone ? 'Password Reset' : 'Reset Password'}
                </Button>
              </AnimateButton>
              <AnimateButton sx={{ flex: 1 }}>
                <Button
                  color="secondary"
                  fullWidth
                  variant="contained"
                  onClick={handleReset2FAClick}
                  disabled={twoFAResetDone}
                >
                  {twoFAResetDone ? '2FA Reset' : 'Reset 2FA'}
                </Button>
              </AnimateButton>
        
        <AnimateButton>
          <Button variant="contained" color="secondary" type="submit" onClick={formik.handleSubmit}>
            Submit
          </Button>
        </AnimateButton>
      </Box>

      {/* Confirmation Modal */}
      <ConfirmationModal
        open={confirmModal.open}
        onClose={handleCloseConfirmModal}
        onConfirm={handleConfirmAction}
        title={confirmModal.type === 'password' ? 'Reset Password' : 'Reset 2FA'}
        message={
          confirmModal.type === 'password'
            ? `Are you sure you want to reset the password for user "${rowData.username}"?`
            : `Are you sure you want to reset 2FA for user "${rowData.username}"?`
        }
        confirmText={confirmModal.type === 'password' ? 'Reset Password' : 'Reset 2FA'}
        cancelText="Cancel"
        confirmColor="warning"
        loading={confirmModal.loading}
      />
    </Paper>
  );
}

export default EditUserModal;
