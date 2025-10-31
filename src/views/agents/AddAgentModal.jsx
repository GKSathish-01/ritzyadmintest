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

function AddAgentModal({ onClose }) {
  const userDetails = getUserDetails();
  const showAdminSelector = userDetails.role === 'SAD' || userDetails.role === 'AG';

  // State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchQuery2, setSearchQuery2] = useState('');
  const [id, setId] = useState(showAdminSelector ? '' : userDetails.user_id);
  const [id2, setId2] = useState('');
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState([]);
  const [options2, setOptions2] = useState([]);
  const [userData, setUserData] = useState();
  const [show, setShow] = useState(false);
  const [selectedPermission, setSelectedPermission] = useState('WRITE');
  const [isSubmitSuccess, setIsSubmitSuccess] = useState(false);

  // Fetch Admin list for SAD/AG, Agent list for READ permission
  useEffect(() => {
    console.log(selectedPermission);
    if (userDetails) {
      if (showAdminSelector) {
        getAgents(userDetails.user_id, 'AD', 'active', 'WRITE', searchQuery, 0, 10);
      }
      if (selectedPermission === 'READ') {
        if (id) {
          getAdmins(id, 'AG', 'active', 'WRITE', searchQuery2, 0, 10);
        } else {
          setOptions2([]);
        }
      } else { 
        setOptions2([]);
      }
    }
  }, [searchQuery, searchQuery2, selectedPermission, id, showAdminSelector, userDetails.user_id]);

  const getAgents = async (userId, role, status, permission, search, page, limit) => {
    try {
      setLoading(true);
      const response = await getUsers(userId, role, status, permission, search, page + 1, limit);
      if (response.status === 'success' && response.data?.users) {
        setOptions(response.data.users.map((u) => ({ id: u.user_id, label: u.email })));
      } else {
        setOptions([]);
      }
    } catch (err) {
      console.error(err.message);
      setOptions([]);
    } finally {
      setLoading(false);
    }
  };

  const getAdmins = async (userId, role, status, permission, search, page, limit) => {
    try {
      setLoading(true);
      const response = await getUsers(userId, role, status, permission, search, page + 1, limit);
      if (response.status === 'success' && response.data?.users) {
        setOptions2(response.data.users.map((u) => ({ id: u.user_id, label: u.email })));
      } else {
        setOptions2([]);
      }
    } catch (err) {
      console.error(err.message);
      setOptions2([]);
    } finally {
      setLoading(false);
    }
  };

  // Handlers
  const handleSelection = (event, value) => {
    setId(value ? value.id : '');
    formik.setFieldValue('selectedAdmin', value);
    if (!value) {
      setId2('');
      formik.setFieldValue('linkedAgent', null);
      setOptions2([]);
    }
  };





  const handleSelection2 = (event, value) => {
    setId2(value?.id || '');
    formik.setFieldValue('linkedAgent', value);
  };

  const handlePermissionChange = (event) => {
    const newPermission = event.target.value;
    setSelectedPermission(newPermission);
    if (newPermission === 'WRITE') {
      setId2('');
      formik.setFieldValue('linkedAgent', null);
      setOptions2([]);
    }
  };

  // Dynamic validation schema
  const getValidationSchema = () => {
    const baseSchema = {
      username: Yup.string().required('Username is required'),
      email: Yup.string().email('Invalid email').required('Email is required'),
      mobile: Yup.string()
        .matches(/^\+\d{1,3}\d{10}$/, 'Must include country code (e.g., +918074654313)')
        .required('Mobile number is required'),
      selectedAdmin: Yup.object()
        .nullable()
        .when([], {
          is: () => showAdminSelector,
          then: (schema) => schema.required('Please select an Admin'),
          otherwise: (schema) => schema.notRequired()
        }),
    };

    if (selectedPermission === 'READ') {
      baseSchema.linkedAgent = Yup.object()
        .nullable()
        .required('Please select a WRITE Agent');
    }

    return Yup.object(baseSchema);
  };

  const formik = useFormik({
    initialValues: {
      username: '',
      email: '',
      mobile: '',
      selectedAdmin: null,
      linkedAgent: null
    },
    validationSchema: getValidationSchema(),
    enableReinitialize: true,
    onSubmit: async (values) => {
      const payload = {
        role: 'AG',
        username: values.username,
        email: values.email,
        mobile: values.mobile,
        permission: selectedPermission,
        reporting_to: id || userDetails.user_id,
        ...(selectedPermission === 'READ' && { linked_to: id2 })
      };

      try {
        const response = await createUser(payload);
        setUserData(response);
        toast.success(response?.message);
        setShow(true);
        setIsSubmitSuccess(true);
      } catch (error) {
        console.error(error || 'Failed to create Agent');
        toast.error(error.message || 'Failed to create Agent');
      }
    }
  });

  const copyToClipboard = (text) => {
    navigator.clipboard
      .writeText(text)
      .then(() => toast.success('Copied to clipboard!', { autoClose: 2000 }))
      .catch(() => toast.error('Failed to copy to clipboard.', { autoClose: 2000 }));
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
          Add Agent
        </Typography>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Divider />

      {/* Form */}
      <Box component="form" onSubmit={formik.handleSubmit} sx={{ p: 4 }}>
        {/* Admin Selector */}
        {showAdminSelector && (
          <Box sx={{ mb: 2 }}>
            <Autocomplete
              options={options}
              getOptionLabel={(option) => `${option.label} (${option.id})`}
              onChange={handleSelection}
              onInputChange={(e, v) => setSearchQuery(v)}
              loading={loading}
              fullWidth

              value={formik.values.selectedAdmin}
              renderInput={(params) => (
                <TextField 
                  {...params} 
                  label="Admin" 
                  error={formik.touched.selectedAdmin && Boolean(formik.errors.selectedAdmin)}
                  helperText={formik.touched.selectedAdmin && formik.errors.selectedAdmin}
                />
              )}
            />
          </Box>
        )}
        {/* Permissions */}
        <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
          <Grid item xs={12}>
            <Typography variant="subtitle1" sx={{ mb: 1 }}>
              Select Permission
            </Typography>
            <RadioGroup row value={selectedPermission} onChange={handlePermissionChange}>
              <FormControlLabel value="WRITE" control={<Radio />} label="Write" />
              <FormControlLabel value="READ" control={<Radio />} label="Read" />
            </RadioGroup>
          </Grid>
        </Grid>

        {/* WRITE Agent Selection (only for read permission) */}
        {selectedPermission === 'READ' && (
          <Grid item xs={12} style={{ marginBottom: 16 }}>
            <Autocomplete
              options={options2}
              getOptionLabel={(option) => `${option.label} (${option.id})`}
              onChange={handleSelection2}
              onInputChange={(e, v) => setSearchQuery2(v)}
              loading={loading}
              fullWidth
              value={formik.values.linkedAgent}
              // disabled={showAdminSelector && !id}
                            disabled={(showAdminSelector && !id) || (!options2.length && !loading && !formik.values.linkedAgent)}

              renderInput={(params) => (
                <TextField 
                  {...params} 
                  label="WRITE Agent" 
                  error={formik.touched.linkedAgent && Boolean(formik.errors.linkedAgent)}
                  helperText={formik.touched.linkedAgent && formik.errors.linkedAgent}
                />
              )}
            />
          </Grid>
        )}

        {/* User details */}
        <Grid item xs={12} my={1}>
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
        <Grid item xs={12} my={1}>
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
        <Grid item xs={12} my={1}>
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
                Agent Credentials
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
            {isSubmitSuccess ? 'Agent Created' : 'Submit'}
          </Button>
        </AnimateButton>
      </Box>
    </Paper>
  );
}

export default AddAgentModal;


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

// function AddAgentModal({ onClose }) {
//   const userDetails = getUserDetails();

//   // State
//   const [searchQuery, setSearchQuery] = useState('');
//   const [searchQuery2, setSearchQuery2] = useState('');
//   const [id, setId] = useState(userDetails.user_id);
//   const [id2, setId2] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [options, setOptions] = useState([]);
//   const [options2, setOptions2] = useState([]);
//   const [userData, setUserData] = useState();
//   const [show, setShow] = useState(false);
//   const [selectedPermission, setSelectedPermission] = useState('WRITE');
//   const [isSubmitSuccess, setIsSubmitSuccess] = useState(false);

//   // Fetch Admin list
//   useEffect(() => {
//     console.log(
//       selectedPermission
//     )
//     if (userDetails) {
//       getAgents(userDetails.user_id, 'AD', 'active', 'WRITE', searchQuery, 0, 10);
//       if (selectedPermission === 'READ') {
//         getAdmins(id, 'AG', 'active', 'WRITE', searchQuery2, 0, 10);
//       }
//     }
//   }, [searchQuery, searchQuery2, selectedPermission, id]);

//   const getAgents = async (userId, role, status, permission, search, page, limit) => {
//     try {
//       setLoading(true);
//       const response = await getUsers(userId, role, status, permission, search, page + 1, limit);
//       if (response.status === 'success' && response.data?.users) {
//         setOptions(response.data.users.map((u) => ({ id: u.user_id, label: u.email })));
//       } else {
//         setOptions([]);
//       }
//     } catch (err) {
//       console.error(err.message);
//       setOptions([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const getAdmins = async (userId, role, status, permission, search, page, limit) => {
//     try {
//       setLoading(true);
//       const response = await getUsers(userId, role, status, permission, search, page + 1, limit);
//       if (response.status === 'success' && response.data?.users) {
//         setOptions2(response.data.users.map((u) => ({ id: u.user_id, label: u.email })));
//       } else {
//         setOptions2([]);
//       }
//     } catch (err) {
//       console.error(err.message);
//       setOptions2([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Handlers
//   const handleSelection = (event, value) => {
//     setId(value ? value.id : userDetails.user_id);
//     // Update formik field for validation
//     formik.setFieldValue('selectedAdmin', value);
//   };

//   const handleSelection2 = (event, value) => {
//     setId2(value?.id || '');
//     // Update formik field for validation
//     formik.setFieldValue('linkedAgent', value);
//   };

//   const handlePermissionChange = (event) => {
//     const newPermission = event.target.value;
//     setSelectedPermission(newPermission);
    
//     // Reset linked agent when switching to WRITE
//     if (newPermission === 'WRITE') {
//       setId2('');
//       formik.setFieldValue('linkedAgent', null);
//     }
//   };

//   // Dynamic validation schema
//   const getValidationSchema = () => {
//     const baseSchema = {
//       username: Yup.string().required('Username is required'),
//       email: Yup.string().email('Invalid email').required('Email is required'),
//       mobile: Yup.string()
//         .matches(/^\+\d{1,3}\d{10}$/, 'Must include country code (e.g., +918074654313)')
//         .required('Mobile number is required'),
//      selectedAdmin: Yup.object()
//       .nullable()
//       .when([], {
//         is: () => userDetails?.role !== 'AD',
//         then: (schema) => schema.required('Please select an Admin'),
//         otherwise: (schema) => schema.notRequired()
//       }),
//     };

//     if (selectedPermission === 'READ') {
//       baseSchema.linkedAgent = Yup.object()
//         .nullable()
//         .required('Please select a WRITE Agent');
//     }

//     return Yup.object(baseSchema);
//   };

//   const formik = useFormik({
//     initialValues: {
//       username: '',
//       email: '',
//       mobile: '',
//       selectedAdmin: null,
//       linkedAgent: null
//     },
//     validationSchema: getValidationSchema(),
//     enableReinitialize: true,
//     onSubmit: async (values) => {
//       const payload = {
//         role: 'AG',
//         username: values.username,
//         email: values.email,
//         mobile: values.mobile,
//         permission: selectedPermission,
//         reporting_to: id,
//         ...(selectedPermission === 'READ' && { linked_to: id2 })
//       };

//       try {
//         const response = await createUser(payload);
//         setUserData(response);
//         toast.success(response?.message);
//         setShow(true);
//         setIsSubmitSuccess(true);
//       } catch (error) {
//         console.error(error || 'Failed to create Agent');
//         toast.error(error.message || 'Failed to create Agent');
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
//           Add Agent
//         </Typography>
//         <IconButton onClick={onClose}>
//           <CloseIcon />
//         </IconButton>
//       </Box>
//       <Divider />

//       {/* Form */}
//       <Box component="form" onSubmit={formik.handleSubmit} sx={{ p: 4 }}>
//         {/* Admin Selector */}
//         { userDetails.role !== "AD" &&

//         <Box sx={{ mb: 2 }}>
//           <Autocomplete
//             options={options}
//             getOptionLabel={(option) => `${option.label} (${option.id})`}
//             onChange={handleSelection}
//             onInputChange={(e, v) => setSearchQuery(v)}
//             loading={loading}
//             fullWidth
//             value={formik.values.selectedAdmin}
//             renderInput={(params) => (
//               <TextField 
//                 {...params} 
//                 label="Admin" 
//                 error={formik.touched.selectedAdmin && Boolean(formik.errors.selectedAdmin)}
//                 helperText={formik.touched.selectedAdmin && formik.errors.selectedAdmin}
//               />
//             )}
//           />
//         </Box>
// }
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

//         {/* WRITE Agent Selection (only for read permission) */}
//         {selectedPermission === 'READ' && (
//           <Grid item xs={12} style={{ marginBottom: 16 }}>
//             <Autocomplete
//               options={options2}
//               getOptionLabel={(option) => `${option.label} (${option.id})`}
//               onChange={handleSelection2}
//               onInputChange={(e, v) => setSearchQuery2(v)}
//               loading={loading}
//               fullWidth
//               value={formik.values.linkedAgent}
//               renderInput={(params) => (
//                 <TextField 
//                   {...params} 
//                   label="WRITE Agent" 
//                   error={formik.touched.linkedAgent && Boolean(formik.errors.linkedAgent)}
//                   helperText={formik.touched.linkedAgent && formik.errors.linkedAgent}
//                 />
//               )}
//             />
//           </Grid>
//         )}

//         {/* User details */}
//         <Grid item xs={12} my={1}>
//           <TextField
//             fullWidth
//             label="Username"
//             name="username"
//             value={formik.values.username}
//             onChange={formik.handleChange}
//             onBlur={formik.handleBlur}
//             error={formik.touched.username && Boolean(formik.errors.username)}
//             helperText={formik.touched.username && formik.errors.username}
//           />
//         </Grid>
//         <Grid item xs={12} my={1}>
//           <TextField
//             fullWidth
//             label="Email"
//             name="email"
//             type="email"
//             value={formik.values.email}
//             onChange={formik.handleChange}
//             onBlur={formik.handleBlur}
//             error={formik.touched.email && Boolean(formik.errors.email)}
//             helperText={formik.touched.email && formik.errors.email}
//           />
//         </Grid>
//         <Grid item xs={12} my={1}>
//           <TextField
//             fullWidth
//             label="Phone Number (with country code)"
//             name="mobile"
//             type="tel"
//             placeholder="+919876543210"
//             value={formik.values.mobile}
//             onChange={formik.handleChange}
//             onBlur={formik.handleBlur}
//             error={formik.touched.mobile && Boolean(formik.errors.mobile)}
//             helperText={formik.touched.mobile && formik.errors.mobile}
//           />
//         </Grid>

//         {/* Show created credentials */}
//         {show && (
//           <Box mt={2} p={2} bgcolor="#f0f0f0" borderRadius={1}>
//             <Box display="flex" alignItems="center" justifyContent="space-between">
//               <Typography variant="h6" fontWeight={600}>
//                 Agent Credentials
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
//             {isSubmitSuccess ? 'Agent Created' : 'Submit'}
//           </Button>
//         </AnimateButton>
//       </Box>
//     </Paper>
//   );
// }

// export default AddAgentModal;