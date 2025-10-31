// Mock API wrapper for Daily Login Config component
// This will be replaced with actual API calls if needed

// Import the service
import configService from '../../services/configService'; // Adjust the path based on your project structure

export const dailyLoginApiService = {
  /**
   * Fetch the daily login config
   * @returns {Promise<Object>} Config object
   */
  getConfig: async () => {
    return await configService.getDailyLoginConfig();
  },

  updateConfig: async (configData) => {
    return await configService.updateDailyLoginConfig(configData);
  },

  getSpinSlice: async () => {
    return await configService.getSpinSlices();
  },


  updateSpinConfig: async ({ items: itemsArray }) => {
    return await configService.updateSpinConfigs({ items: itemsArray });
  },
 /**
   * Send campaign email
   * @param {Object} emailData - Payload for email campaign
   * @returns {Promise<Object>} Response
   */
  sendCampaign: async (emailData) => {
    return await configService.sendCampaignEmail(emailData);
  },
  
   /* * Fetch tickets
   * @param {Object} filters - Optional filters: status, user_id, start_date, end_date, page, limit
   */
  getTickets: async (filters = {}) => {
    return await configService.getTickets(filters);
  },

  /**
   * Update ticket status
   * @param {string} ticket_id - ID of the ticket
   * @param {Object} data - { status, resolution_notes }
   */
  updateTicketStatus: async (ticket_id, data) => {
    return await configService.updateTicketStatus(ticket_id, data);
  },

  getTicketImageUrl: async (key) => {
    return await configService.getTicketImageUrl(key);
  },
};