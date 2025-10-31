// Mock data for BetList component
// This will be replaced with API calls

// Games dropdown data

// Tables dropdown data
export const tablesData = [
  { TableId: 'all', TableName: 'All Tables' }
];

// Status dropdown data
export const statusData = [
  { StatusId: 'all', StatusName: 'All Statuses' },
  { StatusId: 'settled', StatusName: 'SETTLED' },
  { StatusId: 'open', StatusName: 'OPEN' },
  { StatusId: 'voided', StatusName: 'VOIDED' }
];

// Import services
import betListService from 'services/betListService';
// API functions using services
export const apiService = {
  // Fetch games list
  getGames: async () => {
    const result = await betListService.getGames();
    return result;
  },
   getOperators: async () => {
    const result = await betListService.getOperators();
    return result.data;
  },

  // Fetch tables list
  getTables: async () => {
    // TODO: Replace with actual API call
    // return await fetch(API_ENDPOINTS.TABLES).then(res => res.json());
    return Promise.resolve(tablesData);
  },

  // Fetch status list
  getStatuses: async () => {
    // TODO: Replace with actual API call
    // return await fetch(API_ENDPOINTS.STATUSES).then(res => res.json());
    return Promise.resolve(statusData);
  },

  // Fetch bets with filters and pagination
  getBets: async (filters, pagination) => {
    const result = await betListService.getBets(filters, pagination);
    return result.data;
  },
  getGameReports: async (filters, pagination) => {
    const result = await betListService.getGameReports(filters, pagination);
    return result.data;
  },
  getUserReports: async (filters, pagination) => {
    const result = await betListService.getUserReports(filters, pagination);
    return result.data;
  },
  // Fetch bet details
  getBetDetails: async (betId) => {
    const result = await betListService.getBetDetails(betId);
    return result.data;
  },

  // Fetch round details
  // getRoundDetails: async (roundId) => {
  //   const result = await betListService.getRoundDetails(roundId);
  //   return result;
  // },
  getRoundDetails: async (params) => {
  const result = await betListService.getRoundDetails(params);
  return result;
},
getRoundDetailsByProvider: async(params)=>{
    const result = await betListService.getRoundDetailsByProvider(params);
  return result;
},


 getCryptoTransactions: async (filters, pagination) => {
  const result = await betListService.getCryptoTransactions(filters, pagination);
  return result?.data || result; // If API returns { data: [...] }
},
getLoginLogs: async (filters, pagination) => {
  const result = await betListService.getLoginLogs(filters, pagination);
  return result?.data || result; // If API returns { data: [...] }
},

getBonusCredits: async (filters, pagination) => {
  const result = await betListService.getBonusCredits(filters, pagination);
  return result?.data || result;
}

};
