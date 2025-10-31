// Mock data for UserManagement component
// This will be replaced with API calls

// Import services
import userManagementService from 'services/userManagementService';

// API functions using services
export const apiService = {
  // Fetch portal users list
  getPortalUsers: async (pagination) => {
    const result = await userManagementService.getPortalUsers(pagination);
    return result.data;
  },

  // Update user status
  updateUserStatus: async (user, isActive) => {
    const result = await userManagementService.updateUserStatus(user, isActive);
    return result;
  },

  // Create new portal user
  createPortalUser: async (userData) => {
    const result = await userManagementService.createPortalUser(userData);
    return result;
  },

  // Update portal user
  updatePortalUser: async (userData) => {
    const result = await userManagementService.updatePortalUser(userData);
    return result;
  }
};

