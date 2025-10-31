// User Management API Service
class UserManagementService {
  constructor() {
    this.baseURL = import.meta.env.VITE_APP_APIURL;
  }

  /**
   * Get authorization headers
   * @returns {Object} Headers object with authorization
   */
  getHeaders() {
    const token = sessionStorage.getItem('accessToken');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  }

  /**
   * Fetch portal users with pagination
   * @param {Object} pagination - Pagination parameters
   * @returns {Promise<Object>} Users response
   */
  async getPortalUsers(pagination = { page: 0, pageSize: 10 }) {
    try {
      const payload = {
        page: pagination.page,
        pageSize: pagination.pageSize
      };

      const response = await fetch(`${this.baseURL}/portal/rgadmin/get-portal-user`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.status !== 'RS_OK') {
        throw new Error(data.errorDescription || 'Failed to fetch portal users');
      }

      return {
        success: true,
        data: {
          users: data.portalUsers || [],
          totalCount: data.portalUsers?.length || 0
        }
      };
    } catch (error) {
      console.error('Error fetching portal users:', error);
      return {
        success: false,
        error: error.message,
        data: {
          users: [],
          totalCount: 0
        }
      };
    }
  }

  /**
   * Update user status
   * @param {Object} user - User object
   * @param {boolean} isActive - New status
   * @returns {Promise<Object>} Update response
   */
  async updateUserStatus(user, isActive) {
    try {
      const payload = {
        userKey: user.UserKey,
        status: isActive ? 'ACTIVE' : 'INACTIVE'
      };

      const response = await fetch(`${this.baseURL}/portal/rgadmin/update-user-status`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.status !== 'RS_OK') {
        throw new Error(data.errorDescription || 'Failed to update user status');
      }

      return {
        success: true,
        data: data
      };
    } catch (error) {
      console.error('Error updating user status:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Create new portal user
   * @param {Object} userData - User data
   * @returns {Promise<Object>} Create response
   */
  async createPortalUser(userData) {
    try {
      const response = await fetch(`${this.baseURL}/portal/rgadmin/create-portal-user`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(userData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.status !== 'RS_OK') {
        throw new Error(data.errorDescription || 'Failed to create portal user');
      }

      return {
        success: true,
        data: data
      };
    } catch (error) {
      console.error('Error creating portal user:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Update portal user
   * @param {Object} userData - User data
   * @returns {Promise<Object>} Update response
   */
  async updatePortalUser(userData) {
    try {
      const response = await fetch(`${this.baseURL}/portal/rgadmin/update-portal-user`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(userData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.status !== 'RS_OK') {
        throw new Error(data.errorDescription || 'Failed to update portal user');
      }

      return {
        success: true,
        data: data
      };
    } catch (error) {
      console.error('Error updating portal user:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

// Create and export a singleton instance
const userManagementService = new UserManagementService();
export default userManagementService;
