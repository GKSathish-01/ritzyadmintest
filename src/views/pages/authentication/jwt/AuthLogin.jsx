import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import { Button, FormControl, FormHelperText, IconButton, InputAdornment, InputLabel, OutlinedInput, Box,Modal,Typography } from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AnimateButton from 'ui-component/extended/AnimateButton';
import AuthResetPassword from './AuthResetPassword';

export default function JWTLogin({ ...others }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [searchParams] = useSearchParams();
  const[openReset,setOpenReset]=useState(false)
  const[token,setToken]=useState("")
  const [userIP, setUserIP] = useState('');

  const handleClickShowPassword = () => setShowPassword(!showPassword);
  const handleMouseDownPassword = (event) => event.preventDefault();
  const [resetFormTrigger, setResetFormTrigger] = useState(false);

  // Get user's IP address
  useEffect(() => {
    const getUserIP = async () => {
      try {
        const response = await fetch('https://api.ipify.org?format=json');
        const data = await response.json();
        setUserIP(data.ip);
      } catch (error) {
        console.error('Error fetching IP:', error);
        setUserIP('Unknown');
      }
    };
    getUserIP();
  }, []);

  const handleCloseReset = () => {
    setOpenReset(false);
    setResetFormTrigger((prev) => !prev); 
  }
  return (
    <>
    <Formik
     key={resetFormTrigger}
      initialValues={{ userId: '', password: '' }}
      validationSchema={Yup.object().shape({
        userId: Yup.string().required('User ID is required'),
        password: Yup.string().required('Password is required')
      })}
      onSubmit={async (values, { setErrors, setSubmitting }) => {
        try {
          setSubmitting(true)

          // Previous API call - commented out
          // const response = await fetch(`${import.meta.env.VITE_APP_API_URL}/login/admin`, {
          //   method: 'POST',
          //   headers: { 'Content-Type': 'application/json' },
          //   body: JSON.stringify({ identifier: values.email.trim(), password: values.password })
          // });

          // New API call with userId, password, and IP
          const response = await fetch(`${import.meta.env.VITE_APP_APIURL}/api/v1/admin/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              identifier: values.userId.trim(),
              password: values.password,
              ip_address: userIP,
              user_agent: navigator.userAgent
            })
          },{ withCredentials: false });

          if (response.status === "error") {
            const data = await response.json();
            toast.error(data.message);
            return;
          }

          const data = await response.json();

          // Check if response status is success and 2FA is required
          if (data.status === "success" && data.two_fa_required) {
            toast.success(data.message);

            if (data.two_fa_enabled === false) {
              // For setup - encode QR code and user_id as URL parameters
              const params = btoa(JSON.stringify({
                user_id: data.user_id,
                username: data.username,
                email: data.email,
                twofa_qr_code: data.twofa_qr_code,
                next_step: data.next_step
              }));

              setTimeout(() => {
                navigate(`/two-factor-auth?setup=${params}`);
              }, 1000);
            } else {
              // For verification - only pass user info
              const params = btoa(JSON.stringify({
                user_id: data.user_id,
                username: data.username,
                email: data.email,
                next_step: data.next_step
              }));

              setTimeout(() => {
                navigate(`/two-factor-auth?verify=${params}`);
              }, 1000);
            }
          }
          // Check if response status is RS_OK (existing flow)
          else if (data.status === "RS_OK") {
            sessionStorage.setItem('accessToken', data?.token);
            toast.success('Login successful!');
            setTimeout(() => {
              // navigate('/users');
              navigate('/dashboard')
            }, 2000);
          } else {
            toast.error(data.errorDescription || data.message || 'Login failed');
          }

        } catch (error) {
         console.log(error.errorDescription || 'Login failed');
         toast.error('Network error occurred');
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values }) => (
        <form noValidate onSubmit={handleSubmit} {...others}>
          <FormControl fullWidth error={Boolean(touched.userId && errors.userId)} sx={{ ...theme.typography.customInput }}>
            <InputLabel htmlFor="outlined-adornment-userid-login">User ID/Name</InputLabel>
            <OutlinedInput
              id="outlined-adornment-userid-login"
              type="text"
              value={values.userId}
              name="userId"
              onBlur={handleBlur}
              onChange={handleChange}
            />
            {touched.userId && errors.userId && <FormHelperText error>{errors.userId}</FormHelperText>}
          </FormControl>

          <FormControl fullWidth error={Boolean(touched.password && errors.password)} sx={{ ...theme.typography.customInput }}>
            <InputLabel htmlFor="outlined-adornment-password-login">Password</InputLabel>
            <OutlinedInput
              id="outlined-adornment-password-login"
              type={showPassword ? 'text' : 'password'}
              value={values.password}
              name="password"
              onBlur={handleBlur}
              onChange={handleChange}
              endAdornment={
                <InputAdornment position="end">
                  <IconButton onClick={handleClickShowPassword} onMouseDown={handleMouseDownPassword} edge="end">
                    {showPassword ? <Visibility /> : <VisibilityOff />}
                  </IconButton>
                </InputAdornment>
              }
              label="Password"
            />
            {touched.password && errors.password && <FormHelperText error>{errors.password}</FormHelperText>}
          </FormControl>

          {errors.submit && <FormHelperText error>{errors.submit}</FormHelperText>}

          <Box sx={{ mt: 2 }}>
            <AnimateButton>
              <Button color="secondary" disabled={isSubmitting} fullWidth size="large" type="submit" variant="contained">
                Sign In
              </Button>
            </AnimateButton>
          </Box>
        </form>
      )}
    </Formik>
     <Modal open={openReset} onClose={handleCloseReset}>
     <Box
       sx={{
         position: 'absolute',
         top: '50%',
         left: '50%',
         transform: 'translate(-50%, -50%)',
         width: 400,
         bgcolor: 'background.paper',
         boxShadow: 24,
         p: 4,
         borderRadius: 2
       }}
       textAlign={"center"}
     >
       <Typography variant="h5" component="h2">
         Reset Password
       </Typography>
       <Typography sx={{ mt: 2 }}>You need to reset your password before continuing.</Typography>
       <Box sx={{ mt: 3 }}>
        <AuthResetPassword token={token} close={handleCloseReset}/>
       </Box>
     </Box>
   </Modal>
   </>
  );
}
