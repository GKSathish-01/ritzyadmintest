// Mock API wrapper for GameManagement component
// This will be replaced with actual API calls if needed

// Import the service
import gameManagementService from 'services/gameManagementService';

export const gameApiService = {
  /**
   * Fetch all games with optional query params
   * @param {Object} params - { page, limit, search, gameStatus, includeDeleted }
   * @returns {Promise<Array>} Array of games
   */
  listGames: async (params = {}) => {
    const result = await gameManagementService.listGames(params);
    return result; // Array of games
  },

  /**
   * Get game by table key
   * @param {string} tableKey
   * @returns {Promise<Object>} Game object
   */
  getGameByTableKey: async (tableKey) => {
    const result = await gameManagementService.getGameByTableKey(tableKey);
    return result.data; // Single game
  },

  /**
   * Create a new game
   * @param {Object} gameData
   * @returns {Promise<Object>} API result
   */
  createGame: async (gameData) => {
    const result = await gameManagementService.createGame(gameData);
    return result; // { success, data, error }
  },

  /**
   * Update an existing game
   * @param {string} tableKey
   * @param {Object} gameData
   * @returns {Promise<Object>} API result
   */
  updateGame: async (tableKey, gameData) => {
    const result = await gameManagementService.updateGame(tableKey, gameData);
    return result; // { success, data, error }
  },

  /**
   * Update game status
   * @param {string} tableKey
   * @param {boolean} gameStatus
   * @returns {Promise<Object>} API result
   */
  updateGameStatus: async (tableKey, gameStatus) => {
    const result = await gameManagementService.updateGameStatus(tableKey, gameStatus);
    return result; // { success, data, error }
  },

  /**
   * Delete a game
   * @param {string} tableKey
   * @returns {Promise<Object>} API result
   */
  deleteGame: async (tableKey) => {
    const result = await gameManagementService.deleteGame(tableKey);
    return result; // { success, data, error }
  }
};
