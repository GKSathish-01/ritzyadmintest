import { jwtDecode } from 'jwt-decode';

const PermissionWrapper = ({ allowedRoles = [], allowedPermissions = [], children }) => {
  const token = sessionStorage.getItem('accessToken');

  if (!token) return null; // Hide content if no token

  try {
    const decoded = jwtDecode(token);
    const userRole = decoded.role || 'SAD';
    const userPermissions = decoded.permissions || ['READ']; // Now expecting an array

    // Determine the effective permission level
    // If both READ and WRITE are present, treat as WRITE
    // If only READ is present, treat as READ
    const userPermission = userPermissions.includes('WRITE') ? 'WRITE' : 'READ';

    let isAllowed = true;

    // Check if the user's role is allowed
    if (allowedRoles.length > 0) {
      isAllowed = allowedRoles.includes(userRole);
    }

    // Check if the user's permission is allowed
    if (allowedPermissions.length > 0) {
      isAllowed = isAllowed && allowedPermissions.includes(userPermission);
    }

    return isAllowed ? <>{children}</> : null; // Hide content if not allowed
  } catch (error) {
    console.error('Invalid token:', error);
    return null;
  }
};

export default PermissionWrapper;
