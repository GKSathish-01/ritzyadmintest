import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import {
  Button,
  FormControl,
  FormHelperText,
  IconButton,
  InputAdornment,
  InputLabel,
  OutlinedInput,
  Typography,
  Box
} from '@mui/material';

// third-party
import * as Yup from 'yup';
import { Formik } from 'formik';

// project imports
import AnimateButton from 'ui-component/extended/AnimateButton';
import { strengthColor, strengthIndicator } from 'utils/password-strength';

// assets
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { toast } from 'react-toastify';

export default function AuthResetPassword({ close }) {
  const theme = useTheme();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);
  const [showPassword3, setShowPassword3] = useState(false);
  const [strength, setStrength] = useState(0);
  const [level, setLevel] = useState();
  useEffect(() => {
    changePassword('');
  }, []);

  const changePassword = (value) => {
    const temp = strengthIndicator(value);
    setStrength(temp);
    setLevel(strengthColor(temp));
  };

  const handleClickShowPassword = () => setShowPassword(!showPassword);
  const handleClickShowPassword2 = () => setShowPassword2(!showPassword2);
  const handleClickShowPassword3 = () => setShowPassword3(!showPassword3);
  const handleMouseDownPassword = (event) => event.preventDefault();

  return (
    <Box sx={{ width: '100%' }}>

          <Formik
      initialValues={{
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
        submit: null
      }}
      validationSchema={Yup.object().shape({
        currentPassword: Yup.string().required('Current password is required'),
        newPassword: Yup.string()
          .required('New password is required')
          .min(6, 'Password must be at least 6 characters long')
          
          .matches(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
            'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
          ),
        confirmNewPassword: Yup.string()
          .required('Confirm new password is required')
          .oneOf([Yup.ref('newPassword'), null], 'Passwords must match')
      })}
      onSubmit={async (values, { setErrors, setSubmitting }) => {
        try {
          setSubmitting(true);

          // Get user_id from session storage
          let userId = null;

          // First try to get from temp_user_data (from 2FA flow)
          const tempUserData = sessionStorage.getItem('temp_user_data');
          if (tempUserData) {
            const parsedTempData = JSON.parse(tempUserData);
            userId = parsedTempData.user_id;
          } else {
            // Fallback to userInfo if available
            const userInfo = sessionStorage.getItem('userInfo');
            if (userInfo) {
              const parsedUserInfo = JSON.parse(userInfo);
              userId = parsedUserInfo.user_id;
            }
          }

          if (!userId) {
            toast.error('Session expired. Please login again.');
            sessionStorage.clear();
            navigate('/login');
            return;
          }

          const response = await fetch(`${import.meta.env.VITE_APP_APIURL}/api/v1/admin/auth/change-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              user_id: userId,
              old_password: values.currentPassword.trim(),
              new_password: values.newPassword.trim()
            })
          });

          const data = await response.json();

          if (data.status === 'success') {
            toast.success(data.message);

            // Clear all session storage
            sessionStorage.clear();

            // Close modal if it exists
            if (close) close();

            // Navigate to login
            setTimeout(() => {
              navigate('/login');
            }, 1500);
          } else {
            // Handle error responses
            const errorMessage = data.user_message || data.message || 'Password change failed';
            toast.error(errorMessage);

            // Set form-level error for specific validation errors
            if (data.code === 'AUTH_006') {
              setErrors({ currentPassword: data.user_message });
            } else if (data.code === 'VAL_003') {
              setErrors({ newPassword: data.user_message });
            } else {
              setErrors({ submit: errorMessage });
            }
          }
        } catch (error) {
          console.error('Password change error:', error);
          toast.error('Network error occurred');
          setErrors({ submit: 'Network error occurred' });
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values }) => (
        <form noValidate onSubmit={handleSubmit}>
          {/* Current Password */}
          <FormControl
            fullWidth
            error={Boolean(touched.currentPassword && errors.currentPassword)}
            sx={{
              ...theme.typography.customInput,
              mb: 2
            }}
          >
            <InputLabel htmlFor="outlined-adornment-current-password">Current Password</InputLabel>
            <OutlinedInput
              id="outlined-adornment-current-password"
              type={showPassword ? 'text' : 'password'}
              value={values.currentPassword}
              name="currentPassword"
              onBlur={handleBlur}
              onChange={handleChange}
              endAdornment={
                <InputAdornment position="end">
                  <IconButton onClick={handleClickShowPassword} onMouseDown={handleMouseDownPassword} edge="end">
                    {showPassword ? <Visibility /> : <VisibilityOff />}
                  </IconButton>
                </InputAdornment>
              }
            />
            {touched.currentPassword && errors.currentPassword && <FormHelperText error>{errors.currentPassword}</FormHelperText>}
          </FormControl>

          {/* New Password */}
          <FormControl
            fullWidth
            error={Boolean(touched.newPassword && errors.newPassword)}
            sx={{
              ...theme.typography.customInput,
              mb: 2
            }}
          >
            <InputLabel htmlFor="outlined-adornment-new-password">New Password</InputLabel>
            <OutlinedInput
              id="outlined-adornment-new-password"
              type={showPassword2 ? 'text' : 'password'}
              value={values.newPassword}
              name="newPassword"
              onBlur={handleBlur}
              onChange={(e) => {
                handleChange(e);
                changePassword(e.target.value);
              }}
              endAdornment={
                <InputAdornment position="end">
                  <IconButton onClick={handleClickShowPassword2} onMouseDown={handleMouseDownPassword} edge="end">
                    {showPassword2 ? <Visibility /> : <VisibilityOff />}
                  </IconButton>
                </InputAdornment>
              }
            />
            {touched.newPassword && errors.newPassword && <FormHelperText error>{errors.newPassword}</FormHelperText>}
          </FormControl>

          {/* Password Strength Indicator */}
          {strength !== 0 && (
            <Box sx={{ mt: 1, mb: 2 }}>
              <Typography variant="subtitle1" sx={{ fontSize: '0.75rem', color: level?.color }}>
                {level?.label}
              </Typography>
              <Box sx={{ width: '100%', height: 6, borderRadius: '7px', bgcolor: level?.color }} />
            </Box>
          )}

          {/* Confirm New Password */}
          <FormControl
            fullWidth
            error={Boolean(touched.confirmNewPassword && errors.confirmNewPassword)}
            sx={{
              ...theme.typography.customInput,
              mb: 2
            }}
          >
            <InputLabel htmlFor="outlined-adornment-confirm-new-password">Confirm New Password</InputLabel>
            <OutlinedInput
              id="outlined-adornment-confirm-new-password"
              type={showPassword3 ? 'text' : 'password'}
              value={values.confirmNewPassword}
              name="confirmNewPassword"
              onBlur={handleBlur}
              onChange={handleChange}
              endAdornment={
                <InputAdornment position="end">
                  <IconButton onClick={handleClickShowPassword3} onMouseDown={handleMouseDownPassword} edge="end">
                    {showPassword3 ? <Visibility /> : <VisibilityOff />}
                  </IconButton>
                </InputAdornment>
              }
            />
            {touched.confirmNewPassword && errors.confirmNewPassword && <FormHelperText error>{errors.confirmNewPassword}</FormHelperText>}
          </FormControl>

          {errors.submit && (
            <FormHelperText error sx={{ mt: 2, mb: 2, textAlign: 'center' }}>
              {errors.submit}
            </FormHelperText>
          )}

          <Box sx={{ mt: { xs: 3, sm: 4 } }}>
            <AnimateButton>
              <Button
                color="secondary"
                disabled={isSubmitting}
                fullWidth
                size="large"
                type="submit"
                variant="contained"
                sx={{
                  py: { xs: 1.5, sm: 2 },
                  fontSize: { xs: '1rem', sm: '1.1rem' }
                }}
              >
                {isSubmitting ? 'Changing Password...' : 'Change Password'}
              </Button>
            </AnimateButton>
          </Box>
        </form>
      )}
    </Formik>
    </Box>
  );
}

AuthResetPassword.propTypes = { link: PropTypes.string };
