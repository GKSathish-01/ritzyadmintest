import React, { useState, useEffect } from 'react';
import {
  TextField,
  Button,
  Box,
  Autocomplete,
  IconButton,
  Typography,
  Divider,
  Paper
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { getUserDetails } from '../../utils/jwtDecode';
import { createUser, getUsers } from '../../services/userService';
import AnimateButton from 'ui-component/extended/AnimateButton';
import { IconCopy } from '@tabler/icons-react';
import CloseIcon from '@mui/icons-material/Close';
import { toast } from 'react-toastify';

function AddUserModal({ onClose }) {
  const userDetails = getUserDetails();
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState([]);
  const [userData, setUserData] = useState();
  const [show, setShow] = useState(false);
  const [isSubmitSuccess, setIsSubmitSuccess] = useState(false);

  useEffect(() => {
    if (userDetails) {
      if (userDetails.role === 'AD' || userDetails.role === 'SAD') {
        getAgentsAndSubAgents(userDetails.user_id, 'active', 'WRITE', '', 0, 10);
      } else if (userDetails.role === 'AG') {
        getAgents(userDetails.user_id, 'SAG', 'active', 'WRITE', '', 0, 10);
      }
    }
  }, []);

  const getAgentsAndSubAgents = async (userId, status, permission, search, page, limit) => {
    try {
      setLoading(true);
      const [agResponse, sagResponse] = await Promise.all([
        getUsers(userId, 'AG', status, permission, search, page + 1, limit),
        getUsers(userId, 'SAG', status, permission, search, page + 1, limit)
      ]);

      let combinedOptions = [];

      if (agResponse.status === 'success' && agResponse.data?.users) {
        combinedOptions = [
          ...combinedOptions,
          ...agResponse.data.users.map((u) => ({ id: u.user_id, label: u.email }))
        ];
      }

      if (sagResponse.status === 'success' && sagResponse.data?.users) {
        combinedOptions = [
          ...combinedOptions,
          ...sagResponse.data.users.map((u) => ({ id: u.user_id, label: u.email }))
        ];
      }
   const myselfOption =
      userDetails?.user_id && userDetails?.role !== 'AD' && userDetails?.role !== 'SAD'
        ? [{ id: userDetails.user_id, label: 'myself' }]
        : [];
    setOptions([...myselfOption, ...combinedOptions]);
    } catch (err) {
      console.log(err.message);
      setOptions([]);
    } finally {
      setLoading(false);
    }
  };

const getAgents = async (userId, role, status, permission, search, page, limit) => {
  try {
    setLoading(true);
    const response = await getUsers(userId, role, status, permission, search, page + 1, limit);

    let fetchedOptions = [];
    if (response.status === 'success' && response.data?.users) {
      fetchedOptions = response.data.users.map((u) => ({ id: u.user_id, label: u.email }));
    }

    // Append "myself" option if userDetails.user_id exists
const myselfOption =
      userDetails?.user_id && userDetails?.role !== 'AD' && userDetails?.role !== 'SAD'
        ? [{ id: userDetails.user_id, label: 'myself' }]
        : [];
    setOptions([...myselfOption, ...fetchedOptions]);
  } catch (err) {
    console.log(err.message);
         setOptions([]);

  } finally {
    setLoading(false);
  }
};

  const formik = useFormik({
    
    initialValues: { username: '', email: '', mobile: '', id: '' }, // Added 'id' to initialValues
    validationSchema: Yup.object({
      username: Yup.string().required('Username is required'),
      email: Yup.string().email('Invalid email').required('Email is required'),
      mobile: Yup.string()
        .matches(/^\+\d{1,3}\d{10}$/, 'Must include country code, e.g. +918074654313')
        .required('Mobile number is required'),

         id: Yup.string()
              .when([], {
                is: () => userDetails?.role !== 'SAG',
                then: (schema) => schema.required('Agent/SubAgent is required'),
                otherwise: (schema) => schema.notRequired()
              }),
    }),
    onSubmit: async (values) => {

      const data = {
        role: 'US',
        username: values.username,
        email: values.email,
        mobile: values.mobile,
        permission: 'WRITE',

        reporting_to: values.id || userDetails.user_id // Use selected id or fallback to userDetails.user_id
      };

      try {
        const response = await createUser(data);
        setUserData(response);
        toast.success(response?.message);
        setShow(true);
        setIsSubmitSuccess(true);
      } catch (error) {
        console.log(error);
        toast.error(error.message || 'Failed to create user');
      }
    }
  });

  const handleInputChange = (_, newValue) => {
    formik.setFieldValue('id', newValue ? newValue.id : ''); // Sync Autocomplete value with formik
  };

  const handleSelection = (_, value) => {
    formik.setFieldValue('id', value ? value.id : ''); // Update formik value on selection
  };

  const copyToClipboard = (text) => {
    navigator.clipboard
      .writeText(text)
      .then(() => toast.success('Copied to clipboard!', { autoClose: 2000 }))
      .catch(() => toast.error('Failed to copy', { autoClose: 2000 }));
  };
  console.log(options)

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
          Add User
        </Typography>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Divider />

      {/* Form */}
      <Box component="form" onSubmit={formik.handleSubmit} sx={{ p: 2 }}>
       {userDetails.role !== 'SAG' && (
        <Autocomplete
          options={options}
          getOptionLabel={(option) => `${option.label} (${option.id})`}
          onChange={handleSelection}
          onInputChange={handleInputChange}
          value={options.find((option) => option.id === formik.values.id) || null}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Agent / SubAgent"
              variant="outlined"
              margin="normal"
              error={formik.touched.id && Boolean(formik.errors.id)}
              helperText={formik.touched.id && formik.errors.id}
            />
          )}
        />
      )}

        <TextField
          fullWidth
          label="Username"
          name="username"
          value={formik.values.username}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.username && Boolean(formik.errors.username)}
          helperText={formik.touched.username && formik.errors.username}
          margin="normal"
        />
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
          margin="normal"
        />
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
          margin="normal"
        />

        {show && (
          <Box mt={2} p={2} bgcolor="#f9f9f9" borderRadius={1}>
            <Box display="flex" alignItems="center">
              <Typography variant="subtitle1" fontWeight={600} sx={{ flexGrow: 1 }}>
                User Credentials
              </Typography>
              <IconButton
                onClick={() =>
                  copyToClipboard(
                    `Username: ${userData.user.username}\nEmail: ${userData.user.email}\nPassword: ${userData.generated_password}`
                  )
                }
              >
                <IconCopy />
              </IconButton>
            </Box>
            <Typography variant="body2">Username: {userData.user.username}</Typography>
            <Typography variant="body2">Email: {userData.user.email}</Typography>
            <Typography variant="body2">Password: {userData.generated_password}</Typography>
          </Box>
        )}

        <Divider />
        <Box m={2} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <AnimateButton>
            <Button variant="contained" color="secondary" type="submit" disabled={isSubmitSuccess}>
              {isSubmitSuccess ? 'User Created' : 'Submit'}
            </Button>
          </AnimateButton>
        </Box>
      </Box>
    </Paper>
  );
}

export default AddUserModal;