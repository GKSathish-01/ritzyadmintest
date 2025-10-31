import { withAuthHandling } from "./apiAuthFunction";

export const logoutUser = async () => {
    const token = sessionStorage.getItem("accessToken");

    if (!token) {
      throw new Error("No token found, user is not logged in");
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_APP_APIURL}/api/v1/admin/auth/logout`, {
        method: "POST",
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ token })
      });

      const data = await response.json();

      if (!response.ok || data.status === 'error') {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      // Clear session storage after successful logout
      sessionStorage.clear();

      // Navigate to login page
      window.location.href = "/login";

      return data;
    } catch (error) {
      console.error("Logout error:", error);
      // Even if logout fails, clear session and redirect
      sessionStorage.clear();
      window.location.href = "/login";
      throw error;
    }
  };

  export const getUserCounts = withAuthHandling(async (userId, role, permission, search) => {
    const token = sessionStorage.getItem("accessToken");
    if (!token) throw new Error("No token found, please log in");

    // Construct query parameters
    const queryParams = new URLSearchParams({ user_id: userId });
    if (role) queryParams.append("role", role);
   
    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_APIURL}/users/status-counts?${queryParams}`,
        {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      return response; // Let withAuthHandling handle response parsing
    } catch (error) {
      throw new Error(error.message);
    }
});

export const getUsers = withAuthHandling(async (userId, role, status, _permission, search, page = 1, limit = 10) => {
    const token = sessionStorage.getItem("accessToken");
    if (!token) throw new Error("No token found, please log in");

    // Construct query parameters for the new API endpoint
    const queryParams = new URLSearchParams({
        page: page,
        limit: limit
    });

    // Map the old parameters to new API parameters
    if (userId) queryParams.append("reporting_to", userId);
    if (role) queryParams.append("role", role);
    if(_permission) queryParams.append("permission", _permission);
    if (status) {
        // Convert status to is_active boolean
        if (status === 'active') {
            queryParams.append("is_active", "true");
        } else if (status === 'inactive' || status === 'disabled') {
            queryParams.append("is_active", "false");
        }
    }
    if (search) queryParams.append("search", search);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_APIURL}/api/v1/admin/users/list?${queryParams}`,
        {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      return response; // Let withAuthHandling handle response parsing
    } catch (error) {
      throw new Error(error.message);
    }
});

export const updateUserStatus = withAuthHandling(async (userId, isActive) => {
    const token = sessionStorage.getItem("accessToken");
    if (!token) throw new Error("No token found, please log in");

    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_APIURL}/api/v1/admin/users/${userId}/status`,
        {
          method: "PUT",  // ✅ Correct method
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'  // ✅ Required header
          },
          body: JSON.stringify({
            is_active: isActive  // ✅ Correct body structure
          }),
        }
      );

      return response; // Let withAuthHandling handle response parsing
    } catch (error) {
      throw new Error(error.message);
    }
});

export const createUser = withAuthHandling(async (data) => {
    const token = sessionStorage.getItem("accessToken");
    if (!token) throw new Error("No token found, please log in");

    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_APIURL}/api/v1/admin/users/create`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data),
        }
      );

      return response; // Let withAuthHandling handle response parsing
    } catch (error) {
      throw new Error(error.message);
    }
});

export const resetPassword = withAuthHandling(async (data) => {
    const token = sessionStorage.getItem("accessToken");
    if (!token) throw new Error("No token found, please log in");

    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_APIURL}/generate-password`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify(data),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to create user");
    }

    const responseData = await response.json();
    return responseData;
    } catch (error) {
      throw new Error(error.message);
    }
});

export const updateUser = withAuthHandling(async (userId, data) => {
    const token = sessionStorage.getItem("accessToken");
    if (!token) throw new Error("No token found, please log in");

    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_APIURL}/api/v1/admin/users/${userId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data),
        }
      );

      return response; // Let withAuthHandling handle response parsing
    } catch (error) {
      throw new Error(error.message);
    }
});

export const resetUserPassword = withAuthHandling(async (userId) => {
    const token = sessionStorage.getItem("accessToken");
    if (!token) throw new Error("No token found, please log in");

    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_APIURL}/api/v1/admin/users/${userId}/reset-password`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
           body: JSON.stringify({})
        }
      );

      return response; // Let withAuthHandling handle response parsing
    } catch (error) {
      throw new Error(error.message);
    }
});

export const resetUser2FA = withAuthHandling(async (userId) => {
    const token = sessionStorage.getItem("accessToken");
    if (!token) throw new Error("No token found, please log in");

    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_APIURL}/api/v1/admin/users/${userId}/reset-2fa`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
            body: JSON.stringify({})
        }
      );

      return response; // Let withAuthHandling handle response parsing
    } catch (error) {
      throw new Error(error.message);
    }
});

export const toggleUserStatus = withAuthHandling(async (userId, isActive) => {
    const token = sessionStorage.getItem("accessToken");
    if (!token) throw new Error("No token found, please log in");

    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_APIURL}/api/v1/admin/users/${userId}/status`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ is_active: isActive })
        }
      );

      return response; // Let withAuthHandling handle response parsing
    } catch (error) {
      throw new Error(error.message);
    }
});