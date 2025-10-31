// Mock API wrapper for ProviderManagement component
// This will be replaced with actual API calls if needed

import providerManagementService from 'services/providerManagementService';

export const providerApiService = {
  /**
   * Fetch all providers with optional search
   * @param {string} search - Optional search term
   * @returns {Promise<Array>} Array of providers
   */
  listProviders: async (search = "") => {
    const result = await providerManagementService.listProviders(search);
    return result.data;
  },

  /**
   * Get provider by operator ID
   * @param {string} operatorId
   * @returns {Promise<Object>} Provider object
   */
  getProviderById: async (operatorId) => {
    const result = await providerManagementService.getProviderById(operatorId);
    return result.data;
  },

  /**
   * Create a new provider
   * @param {Object} providerData
   * @returns {Promise<Object>} API result
   */
  createProvider: async (providerData) => {
    const result = await providerManagementService.createProvider(providerData);
    return result;
  },

  /**
   * Update an existing provider
   * @param {string} operatorId
   * @param {Object} providerData
   * @returns {Promise<Object>} API result
   */
  updateProvider: async (operatorId, providerData) => {
    const result = await providerManagementService.updateProvider(operatorId, providerData);
    return result;
  },

  /**
   * Update provider status
   * @param {string} operatorId
   * @param {Object} statusData - Example: { status: "ACTIVE" }
   * @returns {Promise<Object>} API result
   */
  updateProviderStatus: async (operatorId, statusData) => {
    const result = await providerManagementService.updateProviderStatus(operatorId, statusData);
    return result;
  }
};
