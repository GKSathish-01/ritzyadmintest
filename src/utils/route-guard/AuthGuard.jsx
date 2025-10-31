import PropTypes from 'prop-types';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// ==============================|| AUTH GUARD ||============================== //

/**
 * Authentication guard for routes
 * @param {PropTypes.node} children children element/node
 */
export default function AuthGuard({ children }) {
  const navigate = useNavigate();

  useEffect(() => {
    const accessToken = sessionStorage.getItem('accessToken'); // Get token from sessionStorage

    if (!accessToken) {
      navigate('/login', { replace: true }); // Redirect to login if no token
    }
  }, [navigate]);

  return children;
}

AuthGuard.propTypes = { children: PropTypes.any };
