// Mock API wrapper for ProviderManagement component
// This will be replaced with actual API calls if needed

// Import the service
import operatorManagementService from 'services/operatorManagementService';


export const operatorApiService = {
  /**
   * Fetch all providers with optional search
   * @param {string} search - Optional search term
   * @returns {Promise<Array>} Array of providers
   */
  listOperators: async (search = "") => {
    const result = await operatorManagementService.listOperators(search);
    return result.data; // Array of providers
  },



 

  /**
   * Update an existing provider
   * @param {string} operatorId
   * @param {Object} providerData
   * @returns {Promise<Object>} API result
   */
  updateProvider: async (operatorId, providerData) => {
    const result = await providerManagementService.updateProvider(operatorId, providerData);
    return result; // { success, data, error }
  }
};
