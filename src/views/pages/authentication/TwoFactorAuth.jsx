import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

// project imports
import useAuth from 'hooks/useAuth';
import { APP_AUTH } from 'config';

// A mapping of auth types to dynamic imports
const authTwoFactorImports = {
  jwt: () => import('./jwt/AuthTwoFactorAuth'),
};

// ================================|| AUTH - TWO FACTOR AUTH ||================================ //

export default function TwoFactorAuth() {
  const { isLoggedIn } = useAuth();
  const [AuthTwoFactorComponent, setAuthTwoFactorComponent] = useState(null);

  const [searchParams] = useSearchParams();
  const authParam = searchParams.get('auth') || '';

  useEffect(() => {
    const selectedAuth = authParam || APP_AUTH;

    const importAuthTwoFactorComponent = authTwoFactorImports[selectedAuth];

    if (importAuthTwoFactorComponent) {
      importAuthTwoFactorComponent()
        .then((module) => setAuthTwoFactorComponent(() => module.default))
        .catch((error) => {
          console.error(`Error loading ${selectedAuth} AuthTwoFactor`, error);
        });
    }
  }, [authParam]);

  if (isLoggedIn) return null;

  return AuthTwoFactorComponent ? <AuthTwoFactorComponent /> : null;
}
