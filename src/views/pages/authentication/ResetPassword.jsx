import { useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';

import {
  useMediaQuery,
  Box,
  Card,
  CardContent,
  Typography,
  useTheme
} from '@mui/material';

import { APP_AUTH, ThemeMode } from 'config';
import useAuth from 'hooks/useAuth';

// A mapping of auth types to dynamic imports for reset password
const authResetPasswordImports = {
  jwt: () => import('./jwt/AuthResetPassword'),
};

export default function ResetPassword() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));
  const [searchParams] = useSearchParams();
  const { isLoggedIn } = useAuth();
  const [AuthResetPasswordComponent, setAuthResetPasswordComponent] = useState(null);

  const authParam = searchParams.get('auth') || '';

  useEffect(() => {
    const selectedAuth = authParam || APP_AUTH;

    const importAuthResetPasswordComponent = authResetPasswordImports[selectedAuth];

    importAuthResetPasswordComponent()
      .then((module) => setAuthResetPasswordComponent(() => module.default))
      .catch((error) => {
        console.error(`Error loading ${selectedAuth} AuthResetPassword`, error);
      });
  }, [authParam]);

  if (isLoggedIn) return null;

  return (
    <Box
      sx={{
        minHeight: '100vh',
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: theme.spacing(2),
        overflow: 'hidden',
        background: theme.palette.mode === ThemeMode.DARK
          ? 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)'
          : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}
    >
      <Card
        sx={{
          width: '100%',
          maxWidth: isMobile ? '100%' : isTablet ? 500 : 600,
          maxHeight: '90vh',
          boxShadow: theme.shadows[10],
          borderRadius: 3,
          overflow: 'hidden'
        }}
      >
        <CardContent
          sx={{
            p: { xs: 3, sm: 4, md: 5 },
            height: '100%',
            overflow: 'auto',
            '&::-webkit-scrollbar': {
              width: '6px',
            },
            '&::-webkit-scrollbar-track': {
              background: 'transparent',
            },
            '&::-webkit-scrollbar-thumb': {
              background: theme.palette.divider,
              borderRadius: '3px',
            },
            '&::-webkit-scrollbar-thumb:hover': {
              background: theme.palette.text.secondary,
            }
          }}
        >
          <Box textAlign="center" mb={3}>
            <Typography
              variant={isMobile ? "h4" : "h3"}
              fontWeight="bold"
              color="primary"
              gutterBottom
            >
              Change Password
            </Typography>

            <Typography
              variant="body1"
              color="textSecondary"
              sx={{ mb: 1 }}
            >
              Please enter your current password and choose a new secure password
            </Typography>
          </Box>

          {AuthResetPasswordComponent && <AuthResetPasswordComponent />}
        </CardContent>
      </Card>
    </Box>
  );
}
