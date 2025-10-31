// import React, { useState, useEffect } from 'react';
// import {
//   TextField,
//   Button,
//   Box,
//   Autocomplete,
//   IconButton,
//   Typography,
//   RadioGroup,
//   FormControlLabel,
//   Radio,
//   Divider,
//   Paper
// } from '@mui/material';
// import Grid from '@mui/material/Grid2';
// import CloseIcon from '@mui/icons-material/Close';
// import { useFormik } from 'formik';
// import * as Yup from 'yup';
// import { getUserDetails } from '../../utils/jwtDecode';
// import { createUser, getUsers } from '../../services/userService';
// import AnimateButton from 'ui-component/extended/AnimateButton';
// import { IconCopy } from '@tabler/icons-react';
// import { toast } from 'react-toastify';

// function AddAdminModal({ onClose }) {
//   const userDetails = getUserDetails();
//   const [searchQuery2, setSearchQuery2] = useState('');
//   const [id] = useState(userDetails.user_id);
//   const [id2, setId2] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [options2, setOptions2] = useState([]);
//   const [userData, setUserData] = useState();
//   const [show, setShow] = useState(false);
//   const [selectedPermission, setSelectedPermission] = useState('WRITE');
//   const [isSubmitSuccess, setIsSubmitSuccess] = useState(false);

//   useEffect(() => {
//     if (selectedPermission === 'READ') {
//       getAdmins(id, 'AD', 'active', 'WRITE', searchQuery2, 0, 10);
//     }
//   }, [searchQuery2, selectedPermission, id]);

//   const getAdmins = async (userId, role, status, permission, search, page, limit) => {
//     try {
//       setLoading(true);
//       const response = await getUsers(userId, role, status, permission, search, page + 1, limit);
//       if (response.status === 'success' && response.data?.users) {
//         const formattedOptions = response.data.users.map((user) => ({
//           id: user.user_id,
//           label: user.email
//         }));
//         setOptions2(formattedOptions);
//       } else {
//         setOptions2([]);
//       }
//     } catch (err) {
//       console.log(err.message);
//       setOptions2([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSelection2 = (event, value) => {
//     setId2(value?.id || '');
//   };

//   const handlePermissionChange = (event) => {
//     setSelectedPermission(event.target.value);
//   };

//   const formik = useFormik({
//     initialValues: {
//       username: '',
//       email: '',
//       mobile: ''
//     },
//     validationSchema: Yup.object({
//       username: Yup.string().required('Username is required'),
//       email: Yup.string().email('Invalid email').required('Email is required'),
//       mobile: Yup.string()
//         .matches(/^\+\d{1,3}\d{10}$/, 'Must include country code (e.g., +918074654313)')
//         .required('Mobile number is required')
//     }),
//     onSubmit: async (values) => {
//       const data = {
//         role: 'AD',
//         username: values.username,
//         email: values.email,
//         mobile: values.mobile,
//         permission: selectedPermission,
//         reporting_to: id,
//         ...(selectedPermission === 'READ' && { linked_to: id2 })
//       };

//       try {
//         const response = await createUser(data);
//         setUserData(response);
//         toast.success(response?.message);
//         setShow(true);
//         setIsSubmitSuccess(true);
//       } catch (error) {
//         console.log(error || 'Failed to create Admin');
//         toast.error(error.message || 'Failed to create Admin');
//       }
//     }
//   });

//   const copyToClipboard = (text) => {
//     navigator.clipboard
//       .writeText(text)
//       .then(() => toast.success('Copied to clipboard!', { autoClose: 2000 }))
//       .catch(() => toast.error('Failed to copy to clipboard.', { autoClose: 2000 }));
//   };

//   return (
//     <Paper
//       elevation={6}
//       sx={{
//         position: 'fixed',
//         top: '50%',
//         left: '50%',
//         transform: 'translate(-50%, -50%)',
//         width: '100%',
//         maxWidth: 500,
//         borderRadius: 2,
//         overflow: 'hidden',
//         zIndex: 1300
//       }}
//     >
//       {/* Header */}
//       <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2 }}>
//         <Typography variant="h4" fontWeight={600}>
//           Add Admin
//         </Typography>
//         <IconButton onClick={onClose}>
//           <CloseIcon />
//         </IconButton>
//       </Box>
//       <Divider />

//       {/* Form */}
//       <Box component="form" onSubmit={formik.handleSubmit} sx={{ p: 4}}>
//         {/* Permissions */}
//         <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
//           <Grid item xs={12}>
//             <Typography variant="subtitle1" sx={{ mb: 1 }}>
//               Select Permission
//             </Typography>
//             <RadioGroup row value={selectedPermission} onChange={handlePermissionChange}>
//               <FormControlLabel value="WRITE" control={<Radio />} label="Write" />
//               <FormControlLabel value="READ" control={<Radio />} label="Read" />
//             </RadioGroup>
//           </Grid>

     
//         </Grid>
//      {selectedPermission === 'READ' && (
//             <Grid item sx={12}>
//               <Autocomplete
//                 options={options2}
//                 getOptionLabel={(option) => `${option.label} (${option.id})`}
//                 onChange={handleSelection2}
//                 onInputChange={(e, v) => setSearchQuery2(v)}
//                 loading={loading}
//                 fullWidth
//                 renderInput={(params) => <TextField {...params} label="WRITE Admin" />}
//               />
//             </Grid>
//           )}
//         {/* User details */}
//         {/* <Grid container spacing={2}> */}
//           <Grid item sx={12} my={1} >
//             <TextField
//               fullWidth
//               label="Username"
//               name="username"
//               value={formik.values.username}
//               onChange={formik.handleChange}
//               onBlur={formik.handleBlur}
//               error={formik.touched.username && Boolean(formik.errors.username)}
//               helperText={formik.touched.username && formik.errors.username}
//             />
//           </Grid>
//           <Grid item sx={12} my={1} >
//             <TextField
//               fullWidth
//               label="Email"
//               name="email"
//               type="email"
//               value={formik.values.email}
//               onChange={formik.handleChange}
//               onBlur={formik.handleBlur}
//               error={formik.touched.email && Boolean(formik.errors.email)}
//               helperText={formik.touched.email && formik.errors.email}
//             />
//           </Grid>
//           <Grid item sx={12} my={1} >
//             <TextField
//               fullWidth
//               label="Phone Number (with country code)"
//               name="mobile"
//               type="tel"
//               placeholder="+919876543210"
//               value={formik.values.mobile}
//               onChange={formik.handleChange}
//               onBlur={formik.handleBlur}
//               error={formik.touched.mobile && Boolean(formik.errors.mobile)}
//               helperText={formik.touched.mobile && formik.errors.mobile}
//             />
//           </Grid>
//         {/* </Grid> */}

//         {/* Show created credentials */}
//         {show && (
//           <Box mt={2} p={2} bgcolor="#f0f0f0" borderRadius={1}>
//             <Box display="flex" alignItems="center" justifyContent="space-between">
//               <Typography variant="h6" fontWeight={600}>
//                 Admin Credentials
//               </Typography>
//               <IconButton
//                 onClick={() =>
//                   copyToClipboard(
//                     `Username: ${userData.user.username}\nEmail: ${userData.user.email}\nPassword: ${userData.generated_password}`
//                   )
//                 }
//               >
//                 <IconCopy />
//               </IconButton>
//             </Box>
//             <Typography variant="body2">Username: {userData.user.username}</Typography>
//             <Typography variant="body2">Email: {userData.user.email}</Typography>
//             <Typography variant="body2">Password: {userData.generated_password}</Typography>
//           </Box>
//         )}
//       </Box>

//       {/* Footer */}
//       <Divider />
//       <Box m={2} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
//         <AnimateButton>
//           <Button
//             variant="contained"
//             color="secondary"
//             type="submit"
//             onClick={formik.handleSubmit}
//             disabled={isSubmitSuccess}
//           >
//             {isSubmitSuccess ? 'Admin Created' : 'Submit'}
//           </Button>
//         </AnimateButton>
//       </Box>
//     </Paper>
//   );
// }

// export default AddAdminModal;



import React, { useState, useEffect } from 'react';
import {
  TextField,
  Button,
  Box,
  Autocomplete,
  IconButton,
  Typography,
  RadioGroup,
  FormControlLabel,
  Radio,
  Divider,
  Paper
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import CloseIcon from '@mui/icons-material/Close';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { getUserDetails } from '../../utils/jwtDecode';
import { createUser, getUsers } from '../../services/userService';
import AnimateButton from 'ui-component/extended/AnimateButton';
import { IconCopy } from '@tabler/icons-react';
import { toast } from 'react-toastify';

function AddAdminModal({ onClose }) {
  const userDetails = getUserDetails();
  const [searchQuery2, setSearchQuery2] = useState('');
  const [id] = useState(userDetails.user_id);
  const [id2, setId2] = useState('');
  const [loading, setLoading] = useState(false);
  const [options2, setOptions2] = useState([]);
  const [userData, setUserData] = useState();
  const [show, setShow] = useState(false);
  const [selectedPermission, setSelectedPermission] = useState('WRITE');
  const [isSubmitSuccess, setIsSubmitSuccess] = useState(false);

  useEffect(() => {
    if (selectedPermission === 'read') {
      getAdmins(id, 'AD', 'active', 'WRITE', searchQuery2, 0, 10);
    }
  }, [searchQuery2, selectedPermission, id]);

  const getAdmins = async (userId, role, status, permission, search, page, limit) => {
    try {
      setLoading(true);
      const response = await getUsers(userId, role, status, permission, search, page + 1, limit);
      if (response.status === 'success' && response.data?.users) {
        const formattedOptions = response.data.users.map((user) => ({
          id: user.user_id,
          label: user.email
        }));
        setOptions2(formattedOptions);
      } else {
        setOptions2([]);
      }
    } catch (err) {
      console.log(err.message);
      setOptions2([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelection2 = (event, value) => {
    setId2(value?.id || '');
    // Update formik field for validation
    formik.setFieldValue('linkedAdmin', value);
  };

  const handlePermissionChange = (event) => {
    const newPermission = event.target.value;
    setSelectedPermission(newPermission);
    
    // Reset linked admin when switching to WRITE
    if (newPermission === 'WRITE') {
      setId2('');
      formik.setFieldValue('linkedAdmin', null);
    }
  };

  // Dynamic validation schema
  const getValidationSchema = () => {
    const baseSchema = {
      username: Yup.string().required('Username is required'),
      email: Yup.string().email('Invalid email').required('Email is required'),
      mobile: Yup.string()
        .matches(/^\+\d{1,3}\d{10}$/, 'Must include country code (e.g., +918074654313)')
        .required('Mobile number is required')
    };

    if (selectedPermission === 'read') {
      baseSchema.linkedAdmin = Yup.object()
        .nullable()
        .required('Please select a WRITE Admin');
    }

    return Yup.object(baseSchema);
  };

  const formik = useFormik({
    initialValues: {
      username: '',
      email: '',
      mobile: '',
      linkedAdmin: null
    },
    validationSchema: getValidationSchema(),
    enableReinitialize: true,
    onSubmit: async (values) => {
      const data = {
        role: 'AD',
        username: values.username,
        email: values.email,
        mobile: values.mobile,
        permission: selectedPermission.toLocaleUpperCase(),
        reporting_to: id,
        ...(selectedPermission === 'read' && { linked_to: id2 })
      };

      try {
        const response = await createUser(data);
        setUserData(response);
        toast.success(response?.message);
        setShow(true);
        setIsSubmitSuccess(true);
      } catch (error) {
        console.log(error || 'Failed to create Admin');
        toast.error(error.message || 'Failed to create Admin');
      }
    }
  });

  const copyToClipboard = (text) => {
    navigator.clipboard
      .writeText(text)
      .then(() => toast.success('Copied to clipboard!', { autoClose: 2000 }))
      .catch(() => toast.error('Failed to copy to clipboard.', { autoClose: 2000 }));
  };

  // Handle close properly
  const handleClose = () => {
    if (onClose) {
      onClose();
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
          Add Admin
        </Typography>
        <IconButton onClick={handleClose}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Divider />

      {/* Form */}
      <Box component="form" onSubmit={formik.handleSubmit} sx={{ p: 4}}>
        {/* Permissions */}
        <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
          <Grid item xs={12}>
            <Typography variant="subtitle1" sx={{ mb: 1 }}>
              Select Permission
            </Typography>
            <RadioGroup row value={selectedPermission} onChange={handlePermissionChange}>
              <FormControlLabel value="WRITE" control={<Radio />} label="Write" />
              <FormControlLabel value="read" control={<Radio />} label="Read" />
            </RadioGroup>
          </Grid>
        </Grid>

        {selectedPermission === 'read' && (
          <Grid item sx={12} style={{ marginBottom: 16 }}>
            <Autocomplete
              options={options2}
              getOptionLabel={(option) => `${option.label} (${option.id})`}
              onChange={handleSelection2}
              onInputChange={(e, v) => setSearchQuery2(v)}
              loading={loading}
              fullWidth
              disabled={ (!options2.length && !loading && !formik.values.linkedAdmin)}

              value={formik.values.linkedAdmin}
              
              renderInput={(params) => (
                <TextField 
                  {...params} 
                  label="WRITE Admin" 
                  error={formik.touched.linkedAdmin && Boolean(formik.errors.linkedAdmin)}
                  helperText={formik.touched.linkedAdmin && formik.errors.linkedAdmin}
                />
              )}
            />
          </Grid>
        )}

        {/* User details */}
        <Grid item sx={12} my={1}>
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
        <Grid item sx={12} my={1}>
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
        <Grid item sx={12} my={1}>
          <TextField
            fullWidth
            label="Phone Number (with country code)"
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

        {/* Show created credentials */}
        {show && (
          <Box mt={2} p={2} bgcolor="#f0f0f0" borderRadius={1}>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Typography variant="h6" fontWeight={600}>
                Admin Credentials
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
      </Box>

      {/* Footer */}
      <Divider />
      <Box m={2} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <AnimateButton>
          <Button
            variant="contained"
            color="secondary"
            type="submit"
            onClick={formik.handleSubmit}
            disabled={isSubmitSuccess}
          >
            {isSubmitSuccess ? 'Admin Created' : 'Submit'}
          </Button>
        </AnimateButton>
      </Box>
    </Paper>
  );
}

export default AddAdminModal;