
// Import the service
import missionsService from 'services/missionsService';

export const missionsApiService = {
  /**
   * Fetch all missions with optional query params
   * @param {Object} params - { page, limit }
   * @returns {Promise<Object>} Object containing missions array and pagination
   */
  listMissions: async (params = { page: 1, limit: 10 }) => {
    const result = await missionsService.getMissions(params);
    return result; // { success, data, pagination, error }
  },

  /**
   * Get mission by ID
   * @param {string} missionId
   * @returns {Promise<Object>} Mission object
   */
  getMissionById: async (missionId) => {
    const result = await missionsService.getMissionDetails(missionId);
    return result; // { success, data, error }
  },

  /**
   * Create a new mission
   * @param {Object} missionData
   * @returns {Promise<Object>} API result
   */
  createMission: async (missionData) => {
    const result = await missionsService.createMission(missionData);
    return result; // { success, data, error }
  },

  /**
   * Update an existing mission
   * @param {string} missionId
   * @param {Object} missionData
   * @returns {Promise<Object>} API result
   */
  updateMission: async (missionId, missionData) => {
    const result = await missionsService.updateMission(missionId, missionData);
    return result; // { success, data, error }
  },

  /**
   * Update mission status
   * @param {string} missionId
   * @param {string} status - ACTIVE/INACTIVE
   * @returns {Promise<Object>} API result
   */
  updateMissionStatus: async (missionId, status) => {
    const result = await missionsService.updateMissionStatus(missionId, status);
    return result; // { success, data, error }
  },

  /**
   * Delete a mission
   * @param {string} missionId
   * @returns {Promise<Object>} API result
   */
  deleteMission: async (missionId) => {
    const result = await missionsService.deleteMission(missionId);
    return result; // { success, message, error }
  },

  /**
   * Get daily spin status with missions
   * @returns {Promise<Object>} API result
   */
  getDailySpinStatus: async () => {
    const result = await missionsService.getDailySpinStatus();
    return result; // { success, data, error }
  },

  /**
   * Claim mission reward
   * @param {string} missionId
   * @returns {Promise<Object>} API result
   */
  claimMissionReward: async (missionId) => {
    const result = await missionsService.claimMissionReward(missionId);
    return result; // { success, data, error }
  },
   /**
   * 🆕 Get a specific user's progress for a specific mission (Admin)
   * @param {string} userId - User ID
   * @param {string} missionId - Mission ID
   * @returns {Promise<Object>} User mission progress
   */
  getUserMissionProgress: async (userId, missionId) => {
    const result = await missionsService.getUserMissionProgress(userId, missionId);
    return result; // { success, data, error }
  },
};