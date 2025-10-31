import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import {
  Button,
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  useMediaQuery,
  CircularProgress
} from '@mui/material';
import { Lock } from '@mui/icons-material';
import Grid from '@mui/material/Grid2';
import { toast } from 'react-toastify';
import OtpInput from 'react18-input-otp';
import { ThemeMode } from 'config';

// ============================|| JWT - TWO FACTOR AUTH ||============================ //

export default function AuthTwoFactorAuth() {
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));

  const [otp, setOtp] = useState('');
  const [userData, setUserData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const otpRef = useRef(null);

  const borderColor = theme.palette.mode === ThemeMode.DARK ? theme.palette.grey[200] : theme.palette.grey[300];

  useEffect(() => {
    // Get user data from URL parameters
    const setupParam = searchParams.get('setup');
    const verifyParam = searchParams.get('verify');

    if (!setupParam && !verifyParam) {
      toast.error('Invalid access. Please login again.');
      navigate('/login');
      return;
    }

    try {
      const encodedData = setupParam || verifyParam;
      const decodedData = atob(encodedData);
      const parsedData = JSON.parse(decodedData);
      setUserData(parsedData);
    } catch (error) {
      toast.error('Invalid session data. Please login again.');
      navigate('/login');
    }
  }, [navigate, searchParams]);

  useEffect(() => {
    // Countdown timer for resend button
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  useEffect(() => {
    // Focus the first OTP input when userData is loaded
    if (userData && !isSubmitting) {
      const timer = setTimeout(() => {
        // Try to find and focus the first OTP input
        const firstInput = document.querySelector('input[type="tel"]') || document.querySelector('input[inputmode="numeric"]');
        if (firstInput) {
          firstInput.focus();
        }
      }, 100); // Small delay to ensure DOM is ready

      return () => clearTimeout(timer);
    }
  }, [userData, isSubmitting]);

  const handleSubmit = async (code) => {
    if (!code || code.length !== 6) {
      toast.error('Please enter a valid 6-digit code');
      return;
    }

    setIsSubmitting(true);
    try {
      const endpoint = "/api/v1/admin/auth/verify-2fa";

      const response = await fetch(`${import.meta.env.VITE_APP_APIURL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userData?.user_id,
          totp_code: code
        })
      });

      const data = await response.json();

      if (data.status === 'success') {
        if (data.password_reset_required) {
          // Store temporary data for password reset
          sessionStorage.setItem('temp_user_data', JSON.stringify({
            user_id: userData?.user_id,
            username: userData?.username,
            email: userData?.email
          }));

          toast.success(data.message);
          setTimeout(() => {
            navigate('/reset-password');
          }, 1500);
        } else {
          // Store access token and user info
          sessionStorage.setItem('accessToken', data.token);
          sessionStorage.setItem('userInfo', JSON.stringify(data.user_info));

          toast.success(data.message || '2FA verification successful!');
          setTimeout(() => {
            // navigate('/users');
            navigate('/dashboard')
          }, 1500);
        }
      } else {
        // Handle error response
        toast.error(data.user_message || data.message || 'Verification failed');
        setOtp(''); // Clear the OTP input on error
      }
    } catch (error) {
      console.error('2FA verification error:', error);
      toast.error('Network error occurred');
      setOtp(''); // Clear the OTP input on error
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOtpChange = (otpValue) => {
    setOtp(otpValue);

    // Auto-submit when 6 digits are entered
    if (otpValue.length === 6 && !isSubmitting) {
      handleSubmit(otpValue);
    }
  };

 
  const handleBackToLogin = () => {
    navigate('/login');
  };

  if (!userData) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: theme.spacing(2),
        background: theme.palette.mode === ThemeMode.DARK 
          ? 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)'
          : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}
    >
      <Card
        sx={{
          width: '100%',
          maxWidth: isMobile ? '100%' : isTablet ? 500 : 600,
          boxShadow: theme.shadows[10],
          borderRadius: 3
        }}
      >
        <CardContent sx={{ p: { xs: 3, sm: 4, md: 5 } }}>
          <Box textAlign="center" mb={4}>
            <Typography
              variant={isMobile ? "h4" : "h3"}
              fontWeight="bold"
              color="primary"
              gutterBottom
            >
              Two-Factor Authentication
            </Typography>
          </Box>

          {/* QR Code or Lock Icon Section */}
          <Box textAlign="center" mb={4}>
            {userData?.twofa_qr_code ? (
              <>
                <Typography variant="h6" gutterBottom>
                  Scan QR Code
                </Typography>
                <Typography variant="body2" color="textSecondary" mb={2}>
                  Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
                </Typography>
                <Box
                  sx={{
                    display: 'inline-block',
                    p: 2,
                    border: `2px solid ${theme.palette.divider}`,
                    borderRadius: 2,
                    backgroundColor: 'white'
                  }}
                >
                  <img
                    src={userData.twofa_qr_code}
                    alt="2FA QR Code"
                    style={{
                      width: isMobile ? 200 : 250,
                      height: isMobile ? 200 : 250,
                      display: 'block'
                    }}
                  />
                </Box>
              </>
            ) : (
              <>
                <Lock
                  sx={{
                    fontSize: isMobile ? 80 : 120,
                    color: theme.palette.primary.main,
                    mb: 2
                  }}
                />
                <Typography variant="h6" gutterBottom>
                  Two-Factor Authentication
                </Typography>
                <Typography variant="body2" color="textSecondary" mb={2}>
                  Enter the 6-digit code from your authenticator app
                </Typography>
              </>
            )}
          </Box>

          {/* OTP Input Section */}
          <Box mb={4}>
            <Typography variant="h6" textAlign="center" mb={2}>
              Enter Verification Code
            </Typography>
            
            <Grid container justifyContent="center">
              <Grid size={{ xs: 12, sm: 10, md: 8 }}>
                <OtpInput
                  ref={otpRef}
                  value={otp}
                  onChange={handleOtpChange}
                  numInputs={6}
                  separator={<span style={{ width: '8px' }}></span>}
                  containerStyle={{
                    justifyContent: 'center',
                    gap: isMobile ? '4px' : '8px'
                  }}
                  inputStyle={{
                    width: isMobile ? '40px' : '50px',
                    height: isMobile ? '40px' : '50px',
                    margin: '0',
                    padding: '0',
                    border: `2px solid ${isSubmitting ? theme.palette.warning.main : borderColor}`,
                    borderRadius: 8,
                    fontSize: isMobile ? '18px' : '20px',
                    fontWeight: 'bold',
                    textAlign: 'center',
                    backgroundColor: isSubmitting ? theme.palette.action.disabled : theme.palette.background.paper,
                    color: theme.palette.text.primary,
                    transition: 'all 0.2s ease-in-out',
                    opacity: isSubmitting ? 0.7 : 1,
                    ':hover': {
                      borderColor: isSubmitting ? theme.palette.warning.main : theme.palette.primary.main
                    }
                  }}
                  isDisabled={isSubmitting}
                  focusStyle={{
                    outline: 'none',
                    borderColor: theme.palette.primary.main,
                    boxShadow: `0 0 0 2px ${theme.palette.primary.main}25`
                  }}
                  autoFocus
                  shouldAutoFocus
                  isInputNum
                />
              </Grid>
            </Grid>
          </Box>

          {/* Action Buttons */}
          <Stack spacing={2}>
            {isSubmitting && (
              <Box textAlign="center" py={2}>
                <CircularProgress size={30} />
                <Typography variant="body2" color="textSecondary" mt={1}>
                  Verifying your code...
                </Typography>
              </Box>
            )}

            <Button
              fullWidth
              size="large"
              variant="text"
              onClick={handleBackToLogin}
              disabled={isSubmitting}
              sx={{ py: 1.5 }}
            >
              Back to Login
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
