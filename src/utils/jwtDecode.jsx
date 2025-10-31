import {jwtDecode} from 'jwt-decode';

export function getUserDetails() {
  const token = sessionStorage.getItem('accessToken'); // Get token from sessionStorage
  if (!token) return null; // Return null if no token is found

  try {
    const decoded = jwtDecode(token); // Decode JWT token

    // Process permissions array to determine effective permission level
    let effectivePermission = 'READ'; // Default permission
    if (decoded.permissions && Array.isArray(decoded.permissions)) {
      // If both READ and WRITE are present, treat as WRITE
      // If only READ is present, treat as READ
      effectivePermission = decoded.permissions.includes('WRITE') ? 'WRITE' : 'READ';
    } else if (decoded.permission) {
      // Fallback to old permission format if it exists
      effectivePermission = decoded.permission;
    }

    // Return user details with processed permission
    return {
      ...decoded,
      permission: effectivePermission // Add processed permission for backward compatibility
    };
  } catch (error) {
    console.error('Invalid token:', error);
    return null; // Return null if token is invalid
  }
}
