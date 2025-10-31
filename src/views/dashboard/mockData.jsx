// Import the service
import gameAnalyticsService from "services/gameAnalyticsService";

export const gameAnalyticsApiService = {
  /**
   * Fetch game analytics
   * @param {number} startDate - Start timestamp (ms)
   * @param {number} endDate - End timestamp (ms)
   * @param {string} [gameId] - Optional game id
   * @param {string} [userId] - Optional user id
   * @param {string} [gameProvider] - Optional game provider
   * @returns {Promise<Array>} Analytics data array
   */
  getGameAnalytics: async (
    startDate,
    endDate,
    gameId = "",
    userId = "",
    gameProvider = ""
  ) => {
    const result = await gameAnalyticsService.getGameAnalytics(
      startDate,
      endDate,
      gameId,
      userId,
      gameProvider
    );
    return result.data; // Array of analytics objects
  },
};
