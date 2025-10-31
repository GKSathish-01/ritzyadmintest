import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

class BetListService {
  constructor() {
    this.baseURL = import.meta.env.VITE_APP_APIURL;
  }

  /**
   * Get authorization headers
   */
  getHeaders() {
    const token = sessionStorage.getItem("accessToken");
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }

  /**
   * Centralized API response handler
   */
  async handleResponse(response) {
    let data;
    try {
      data = await response.json();
    } catch {
      data = {};
    }

    if (!response.ok) {
      if (
        response.status === 401 ||
        response.status === 403 ||
        data.code === "SESSION_INVALID"
      ) {
        this.handleSessionExpired();
        return { success: false, error: "Session expired" };
      }
      throw new Error(
        data.user_message ||
          data.message ||
          `HTTP error! status: ${response.status}`
      );
    }

    if (
      data.code === "SESSION_INVALID" ||
      (data.status === "error" &&
        data.message === "Invalid or expired session")
    ) {
      this.handleSessionExpired();
      return { success: false, error: "Session expired" };
    }

    return data;
  }

  /**
   * Handle expired session
   */
  handleSessionExpired() {
    toast.info("Session expired. Redirecting to login...");
    setTimeout(() => {
      sessionStorage.clear();
      localStorage.clear();
      window.location.href = "/login";
    }, 2000);
  }

  /**
   * Fetch bets with filters and pagination
   */
  async getBets(filters, pagination) {
    try {
      const startDate = filters.dateRange?.startDate
        ? new Date(filters.dateRange.startDate).getTime()
        : null;
      const endDate = filters.dateRange?.endDate
        ? new Date(filters.dateRange.endDate).getTime()
        : null;

      const payload = {
        providerId: "AISLOT",
        gameId: filters.selectedGame === "all" ? null : filters.selectedGame,
        tableId: filters.selectedTable === "all" ? null : filters.selectedTable,
        startDate,
        endDate,
        userId: filters.searchUserId || null,
        betId: filters.searchBetId || null,
        roundId: filters.searchRoundId || null,
        operatorId: filters.searchOperatorId || null,
        page: pagination.page + 1,
        pageSize: pagination.pageSize,
        status:
          filters.selectedStatus === "all"
            ? "all"
            : filters.selectedStatus,
      };

      const response = await fetch(
        `${this.baseURL}/portal/rgadmin/fetch-bets`,
        {
          method: "POST",
          headers: this.getHeaders(),
          body: JSON.stringify(payload),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;

      const mappedBets =
        data.bets?.map((bet) => ({
          id: bet.betId,
          betId: bet.betId,
          operatorId: bet.operatorId,
          userId: bet.userId,
          userName: bet.userName,
          roundId: bet.roundId,
          gameId: bet.gameId,
          gameName: bet.gameName,
          tableId: bet.tableId,
          tableName: bet.tableName,
          betTime: new Date(bet.BetTime).toISOString(),
          betAmount: bet.betAmount,
          wonAmount: bet.wonAmount,
          winLossAmount: bet.wonAmount - bet.betAmount,
          status: bet.status,
          providerName: bet.providerName,
          providerId: bet.providerId,
          partnerId: bet.partnerId,
          userIp: bet.userIp,
          updatedAt: bet.updatedAt,
          originalData: bet,
        })) || [];

      return {
        success: true,
        data: {
          data: mappedBets,
          total: data.totalRecords || 0,
          page: data.page,
          pageSize: data.pageSize,
        },
      };
    } catch (error) {
      console.error("Error fetching bets:", error);
      return {
        success: false,
        data: {
          data: [],
          total: 0,
          page: pagination.page,
          pageSize: pagination.pageSize,
        },
        error: error.message,
      };
    }
  }

  /**
   * Fetch games list
   */
  async getGames() {
    try {
      const response = await fetch(`${this.baseURL}/portal/rgadmin/games`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({ ProviderId: "AISLOT" }),
      });

      const data = await this.handleResponse(response);
      if (data.success === false) return data;

      const activeGames =
        data.games
          ?.filter((game) => game.status === "ACTIVE")
          ?.map((game) => ({
            GameId: game.GameId,
            GameName: game.GameName,
          })) || [];

      return {
        success: true,
        data: [{ GameId: "all", GameName: "All Games" }, ...activeGames],
      };
    } catch (error) {
      console.error("Error fetching games:", error);
      return {
        success: false,
        data: [{ GameId: "all", GameName: "All Games" }],
        error: error.message,
      };
    }
  }

  /**
   * Fetch operators
   */
  async getOperators() {
    try {
      const response = await fetch(`${this.baseURL}/portal/get-operators`, {
        method: "POST",
        headers: this.getHeaders(),
      });

      const data = await this.handleResponse(response);
      if (data.success === false) return data;

      const activeOperators =
        data.operators
          ?.filter((operator) => operator.status === "ACTIVE")
          ?.map((operator) => ({
            OperatorId: operator.operator_id,
            OperatorName: operator.operator_name,
          })) || [];

      return {
        success: true,
        data: [
          { OperatorId: "all", OperatorName: "All Operators" },
          ...activeOperators,
        ],
      };
    } catch (error) {
      console.error("Error fetching operators:", error);
      return {
        success: false,
        data: [],
        error: error.message,
      };
    }
  }

  /**
   * Get bet details by ID
   */
  async getBetDetails(betId) {
    try {
      const response = await fetch(
        `${this.baseURL}/portal/rgadmin/bet-details/${betId}`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;

      return { success: true, data };
    } catch (error) {
      console.error("Error fetching bet details:", error);
      return { success: false, data: null, error: error.message };
    }
  }

  /**
   * Export bets
   */
  async exportBets(filters, format = "csv") {
    try {
      const startDate = filters.dateRange?.startDate
        ? new Date(filters.dateRange.startDate).getTime()
        : null;
      const endDate = filters.dateRange?.endDate
        ? new Date(filters.dateRange.endDate).getTime()
        : null;

      const payload = {
        providerId: "AISLOT",
        gameId: filters.selectedGame === "all" ? null : filters.selectedGame,
        tableId: filters.selectedTable === "all" ? null : filters.selectedTable,
        startDate,
        endDate,
        userId: filters.searchUserId || null,
        betId: filters.searchBetId || null,
        roundId: filters.searchRoundId || null,
        operatorId: filters.searchOperatorId || null,
        status:
          filters.selectedStatus === "all"
            ? "all"
            : filters.selectedStatus,
        format,
      };

      const response = await fetch(
        `${this.baseURL}/portal/rgadmin/export-bets`,
        {
          method: "POST",
          headers: this.getHeaders(),
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const blob = await response.blob();
      return { success: true, data: blob };
    } catch (error) {
      console.error("Error exporting bets:", error);
      return { success: false, data: null, error: error.message };
    }
  }

  /**
   * Fetch round details
   */
async getRoundDetails(params) {
    try {
      const { search, page = 1, limit = 20, startDate, endDate, userId, tableName,roundId } = params;
      const queryParams = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(search && { search }), // roundId alias
        ...(startDate && { startDate: String(startDate) }),
        ...(endDate && { endDate: String(endDate) }),
        ...(userId && { userId }),
        ...(tableName && { tableName }),
                ...(roundId && { roundId })

      });

      const response = await fetch(
        `${this.baseURL}/api/v1/admin/reports/round-details?${queryParams.toString()}`,
        {
          method: 'GET',
          headers: this.getHeaders()
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;

      return { success: true, data };
    } catch (error) {
      console.error('Error fetching round details:', error);
      return { success: false, data: null, error: error.message };
    }
  }

  async getRoundDetailsByProvider(params) {
  try {
    const { providerId, roundId } = params;

    // Validate required parameters
    if (!providerId || !roundId) {
      throw new Error('providerId and roundId are required');
    }

    const response = await fetch(
      `${this.baseURL}/api/v1/admin/operators/get-round-details`,
      {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({
          providerId,
          roundId,
        }),
      }
    );

    const data = await this.handleResponse(response);
    if (data.status !== 'RS_OK') {
      return { success: false, data: null, error: data.errorDescription || 'Failed to fetch round details' };
    }

    return { success: true, data: data.roundReport };
  } catch (error) {
    console.error('Error fetching round details by provider:', error);
    return { success: false, data: null, error: error.message };
  }
}

  // async getRoundDetails(roundId) {
  //   try {
  //     const response = await fetch(
  //       `${this.baseURL}/reports/get-round-details`,
  //       {
  //         method: "POST",
  //         headers: this.getHeaders(),
  //         body: JSON.stringify({ roundId }),
  //       }
  //     );

  //     const data = await this.handleResponse(response);
  //     if (data.success === false) return data;

  //     return { success: true, data };
  //   } catch (error) {
  //     console.error("Error fetching round details:", error);
  //     return { success: false, data: null, error: error.message };
  //   }
  // }

  /**
   * Fetch game reports
   */
  async getGameReports(filters, pagination) {
    try {
      const startDate = filters.dateRange?.startDate
        ? new Date(filters.dateRange.startDate).getTime()
        : null;
      const endDate = filters.dateRange?.endDate
        ? new Date(filters.dateRange.endDate).getTime()
        : null;

      const payload = {
        ProviderId: "AISLOT",
        GameName: filters.selectedGame === "all" ? null : filters.selectedGame,
        TableName:
          filters.selectedTable === "all" ? null : filters.selectedTable,
        OperatorName:
          filters.selectedOperator === "all" ? null : filters.selectedOperator,
        StartDate: startDate,
        EndDate: endDate,
        Page: pagination.page + 1,
        PageSize: pagination.pageSize,
      };

      const response = await fetch(
        `${this.baseURL}/portal/rgadmin/royal-gaming-report`,
        {
          method: "POST",
          headers: this.getHeaders(),
          body: JSON.stringify(payload),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;

      return {
        success: true,
        data: {
          data: data?.gameReport || [],
          total: data?.totalRecords || 0,
          page: data?.page,
          pageSize: data?.pageSize,
        },
      };
    } catch (error) {
      console.error("Error fetching game reports:", error);
      return {
        success: false,
        data: { data: [], total: 0, page: pagination.page, pageSize: pagination.pageSize },
        error: error.message,
      };
    }
  }

  /**
   * Fetch user reports
   */
  async getUserReports(filters, pagination) {
    try {
      const startTime = filters.dateRange?.startDate
        ? new Date(filters.dateRange.startDate).getTime()
        : null;
      const endTime = filters.dateRange?.endDate
        ? new Date(filters.dateRange.endDate).getTime()
        : null;

      const payload = {
        user_name: filters.searchUserName || null,
        user_id: filters.searchUserId || null,
        start_time: startTime,
        end_time: endTime,
        status: "",
        provider_id: "AISLOT",
        Page: pagination.page + 1,
        pageSize: pagination.pageSize,
      };

      const response = await fetch(
        `${this.baseURL}/portal/rgadmin/get-user-report`,
        {
          method: "POST",
          headers: this.getHeaders(),
          body: JSON.stringify(payload),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;

      return {
        success: true,
        data: {
          data: data?.userReport || [],
          total: data?.totalRecords || 0,
          page: data?.page,
          pageSize: data?.pageSize,
        },
      };
    } catch (error) {
      console.error("Error fetching user reports:", error);
      return {
        success: false,
        data: { data: [], total: 0, page: pagination.page, pageSize: pagination.pageSize },
        error: error.message,
      };
    }
  }

  /**
   * Fetch crypto transactions
   */
  async getCryptoTransactions(filters, pagination) {
    try {
      const params = new URLSearchParams({
        type: filters.type || "all",
        userId: filters.userId || "",
        page: pagination.page + 1,
        limit: pagination.pageSize,
        startDate: filters.startDate || "",
        endDate: filters.endDate || "",
      });

      const response = await fetch(
        `${this.baseURL}/api/v1/admin/reports/crypto-transactions?${params}`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );

      return await this.handleResponse(response);
    } catch (error) {
      console.error("Error fetching crypto transactions:", error);
      return { success: false, error: error.message };
    }
  }
/**
 * Fetch login logs
 */
async getLoginLogs(filters, pagination) {
  try {
    const params = new URLSearchParams({
      userId: filters.userId || "",
      start: filters.start || "",
      end: filters.end || "",
      page: pagination.page + 1,
      limit: pagination.pageSize || 20,
    });

    const response = await fetch(
      `${this.baseURL}/api/v1/admin/reports/login-logs?${params}`,
      {
        method: "GET",
        headers: this.getHeaders(),
      }
    );

    return await this.handleResponse(response);
  } catch (error) {
    console.error("Error fetching login logs:", error);
    return { success: false, error: error.message };
  }
}

  /**
   * Fetch bonus credits
   */
  async getBonusCredits(filters, pagination) {
    try {
      const params = new URLSearchParams({
        page: pagination.page + 1,
        limit: pagination.pageSize,
        startDate: filters.startDate || "",
        endDate: filters.endDate || "",
        userId: filters.userId || "",
      });

      const response = await fetch(
        `${this.baseURL}/api/v1/admin/reports/bonus-credits?${params}`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );

      return await this.handleResponse(response);
    } catch (error) {
      console.error("Error fetching bonus credits:", error);
      return { success: false, error: error.message };
    }
  }
}

const betListService = new BetListService();
export default betListService;

// // Bet List API Service
// class BetListService {
//   constructor() {
//     this.baseURL = import.meta.env.VITE_APP_APIURL;
//   }

//   /**
//    * Get authorization headers
//    * @returns {Object} Headers object with authorization
//    */
//   getHeaders() {
//     const token = sessionStorage.getItem('accessToken');
//     return {
//       'Content-Type': 'application/json',
//       'Authorization': `Bearer ${token}`
//     };
//   }

//   /**
//    * Fetch bets with filters and pagination
//    * @param {Object} filters - Filter parameters
//    * @param {Object} pagination - Pagination parameters
//    * @returns {Promise<Object>} Bets response
//    */
//   async getBets(filters, pagination) {
//     try {
//       // Convert date range to timestamps
//       const startDate = filters.dateRange?.startDate ? new Date(filters.dateRange.startDate).getTime() : null;
//       const endDate = filters.dateRange?.endDate ? new Date(filters.dateRange.endDate).getTime() : null;

//       const payload = {
//         "providerId": "AISLOT", // Hardcoded as requested
//         "gameId": filters.selectedGame === 'all' ? null : filters.selectedGame,
//         "tableId": filters.selectedTable === 'all' ? null : filters.selectedTable,
//         "startDate": startDate,
//         "endDate": endDate,
//         "userId": filters.searchUserId || null,
//         "betId": filters.searchBetId || null,
//         "roundId": filters.searchRoundId || null,
//         "operatorId": filters.searchOperatorId || null,
//         "page": pagination.page + 1, // API expects 1-based pagination
//         "pageSize": pagination.pageSize,
//         "status": filters.selectedStatus === 'all' ? 'all' : filters.selectedStatus
//       };

//       const response = await fetch(`${this.baseURL}/portal/rgadmin/fetch-bets`, {
//         method: 'POST',
//         headers: this.getHeaders(),
//         body: JSON.stringify(payload)
//       });

//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }

//       const data = await response.json();

//       // Map the API response to the expected format
//       const mappedBets = data.bets?.map(bet => ({
//         id: bet.betId,
//         betId: bet.betId,
//         operatorId: bet.operatorId,
//         userId: bet.userId,
//         userName: bet.userName,
//         roundId: bet.roundId,
//         gameId: bet.gameId,
//         gameName: bet.gameName,
//         tableId: bet.tableId,
//         tableName: bet.tableName,
//         betTime: new Date(bet.BetTime).toISOString(),
//         betAmount: bet.betAmount,
//         wonAmount: bet.wonAmount,
//         winLossAmount: bet.wonAmount - bet.betAmount, // Calculate win/loss
//         status: bet.status,
//         providerName: bet.providerName,
//         providerId: bet.providerId,
//         partnerId: bet.partnerId, // Currency information
//         userIp: bet.userIp,
//         updatedAt: bet.updatedAt,
//         // Include original bet data for modals
//         originalData: bet
//       })) || [];

//       return {
//         success: true,
//         data: {
//           data: mappedBets,
//           total: data.totalRecords || 0,
//           page: data.page,
//           pageSize: data.pageSize
//         },
//         error: null
//       };

//     } catch (error) {
//       console.error('Error fetching bets:', error);
//       return {
//         success: false,
//         data: {
//           data: [],
//           total: 0,
//           page: pagination.page,
//           pageSize: pagination.pageSize
//         },
//         error: error.message || 'Network error occurred'
//       };
//     }
//   }

//   /**
//    * Fetch games list
//    * @returns {Promise<Object>} Games response
//    */
//   async getGames() {
//     try {
//       const response = await fetch(`${this.baseURL}/portal/rgadmin/games`, {
//         method: 'POST',
//         headers: this.getHeaders(),
//         body: JSON.stringify({
//           "ProviderId": "AISLOT"
//         })
//       });

//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }

//       const data = await response.json();
      
//       // Filter only active games and format for dropdown
//       const activeGames = data.games
//         ?.filter(game => game.status === 'ACTIVE')
//         ?.map(game => ({
//           GameId: game.GameId,
//           GameName: game.GameName
//         })) || [];

//       // Add "All Games" option at the beginning
//       const gamesWithAll = [{ GameId: 'all', GameName: 'All Games' }, ...activeGames];

//       return {
//         success: true,
//         data: gamesWithAll,
//         error: null
//       };
      
//     } catch (error) {
//       console.error('Error fetching games:', error);
//       return {
//         success: false,
//         data: [{ GameId: 'all', GameName: 'All Games' }],
//         error: error.message || 'Network error occurred'
//       };
//     }
//   }

//     /**
//    * Fetch games list
//    * @returns {Promise<Object>} Games response
//    */
//   async getOperators() {
//     try {
//       const response = await fetch(`${this.baseURL}/portal/get-operators`, {
//         method: 'POST',
//         headers: this.getHeaders(),
//       });

//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }

//       const data = await response.json();
      
//       // Filter only active games and format for dropdown
//       const activeOperators = data.operators
//         ?.filter(operator => operator.status === 'ACTIVE')
//         ?.map(operator => ({
//           OperatorId: operator.operator_id,
//           OperatorName: operator.operator_name
//         })) || [];

//       // Add "All Games" option at the beginning
//       const operatorsWithAll = [{ OperatorId: 'all', OperatorName: 'All Operators' }, ...activeOperators];

//       return {
//         success: true,
//         data: operatorsWithAll,
//         error: null
//       };
      
//     } catch (error) {
//       console.error('Error fetching games:', error);
//       return {
//         success: false,
//         data: [{ GameId: 'all', GameName: 'All Games' }],
//         error: error.message || 'Network error occurred'
//       };
//     }
//   }

//   /**
//    * Get bet details by bet ID
//    * @param {string} betId - The bet ID
//    * @returns {Promise<Object>} Bet details response
//    */
//   async getBetDetails(betId) {
//     try {
//       // TODO: Replace with actual API endpoint when available
//       const response = await fetch(`${this.baseURL}/portal/rgadmin/bet-details/${betId}`, {
//         method: 'GET',
//         headers: this.getHeaders()
//       });

//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }

//       const data = await response.json();
      
//       return {
//         success: true,
//         data: data,
//         error: null
//       };
      
//     } catch (error) {
//       console.error('Error fetching bet details:', error);
//       return {
//         success: false,
//         data: null,
//         error: error.message || 'Network error occurred'
//       };
//     }
//   }

//   /**
//    * Export bets data
//    * @param {Object} filters - Filter parameters
//    * @param {string} format - Export format (csv, excel, pdf)
//    * @returns {Promise<Blob>} Export file blob
//    */
//   async exportBets(filters, format = 'csv') {
//     try {
//       const startDate = filters.dateRange?.startDate ? new Date(filters.dateRange.startDate).getTime() : null;
//       const endDate = filters.dateRange?.endDate ? new Date(filters.dateRange.endDate).getTime() : null;

//       const payload = {
//         "providerId": "AISLOT",
//         "gameId": filters.selectedGame === 'all' ? null : filters.selectedGame,
//         "tableId": filters.selectedTable === 'all' ? null : filters.selectedTable,
//         "startDate": startDate,
//         "endDate": endDate,
//         "userId": filters.searchUserId || null,
//         "betId": filters.searchBetId || null,
//         "roundId": filters.searchRoundId || null,
//         "operatorId": filters.searchOperatorId || null,
//         "status": filters.selectedStatus === 'all' ? 'all' : filters.selectedStatus,
//         "format": format
//       };

//       const response = await fetch(`${this.baseURL}/portal/rgadmin/export-bets`, {
//         method: 'POST',
//         headers: this.getHeaders(),
//         body: JSON.stringify(payload)
//       });

//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }

//       const blob = await response.blob();
//       return {
//         success: true,
//         data: blob,
//         error: null
//       };
      
//     } catch (error) {
//       console.error('Error exporting bets:', error);
//       return {
//         success: false,
//         data: null,
//         error: error.message || 'Export failed'
//       };
//     }
//   }

//    /**
//    * Fetch round details by round ID
//    * @param {string} roundId - The round ID to fetch details for
//    * @returns {Promise<Object>} Round details response
//    */
//   async getRoundDetails(roundId) {
//     try {
//       const response = await fetch(`${this.baseURL}/reports/get-round-details`, {
//         method: 'POST',
//         headers: this.getHeaders(),
//         body: JSON.stringify({
//           roundId
//         })
//       });

//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }

//       const data = await response.json();

//       return {
//         success: true,
//         data: data,
//         error: null
//       };
//     } catch (error) {
//       console.error('Error fetching round details:', error);
//       return {
//         success: false,
//         data: null,
//         error: error.message || 'Network error occurred'
//       };
//     }
//   }

//   /**
//    * Fetch game reports with filters and pagination
//    * @param {Object} filters - Filter parameters
//    * @param {Object} pagination - Pagination parameters
//    * @returns {Promise<Object>} Game reports response
//    */
//   async getGameReports(filters, pagination) {
//     try {
//       // Convert date range to timestamps
//       const startDate = filters.dateRange?.startDate ? new Date(filters.dateRange.startDate).getTime() : null;
//       const endDate = filters.dateRange?.endDate ? new Date(filters.dateRange.endDate).getTime() : null;

//       const payload = {
//         "ProviderId": "AISLOT", // Hardcoded as requested
//         "GameName": filters.selectedGame === 'all' ? null : filters.selectedGame,
//         "TableName": filters.selectedTable === 'all' ? null : filters.selectedTable,
//         "OperatorName": filters.selectedOperator === 'all' ? null : filters.selectedOperator,
//         "StartDate": startDate,
//         "EndDate": endDate,
//         "Page": pagination.page + 1, // API expects 1-based pagination
//         "PageSize": pagination.pageSize
//       };

//       const response = await fetch(`${this.baseURL}/portal/rgadmin/royal-gaming-report`, {
//         method: 'POST',
//         headers: this.getHeaders(),
//         body: JSON.stringify(payload)
//       });

//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }

//       const data = await response.json();
//       return {
//         success: true,
//         data: {
//           data: data?.gameReport||[],
//           total: data?.totalRecords || 0,
//           page: data?.page,
//           pageSize: data?.pageSize
//         },
//         error: null
//       };

//     } catch (error) {
//       console.error('Error fetching game reports:', error);
//       return {
//         success: false,
//         data: {
//           data: [],
//           total: 0,
//           page: pagination.page,
//           pageSize: pagination.pageSize
//         },
//         error: error.message || 'Network error occurred'
//       };
//     }
//   }

//   /**
//    * Fetch user reports with filters and pagination
//    * @param {Object} filters - Filter parameters
//    * @param {Object} pagination - Pagination parameters
//    * @returns {Promise<Object>} User reports response
//    */
//   async getUserReports(filters, pagination) {
//     try {
//       // Convert date range to timestamps
//       const startTime = filters.dateRange?.startDate ? new Date(filters.dateRange.startDate).getTime() : null;
//       const endTime = filters.dateRange?.endDate ? new Date(filters.dateRange.endDate).getTime() : null;

//       const payload = {
//         "user_name": filters.searchUserName || null,
//         "user_id": filters.searchUserId || null,
//         "start_time": startTime,
//         "end_time": endTime,
//         "status": "",
//         "provider_id": "AISLOT",
//         "Page": pagination.page + 1, // API expects 1-based pagination
//         "pageSize": pagination.pageSize
//       };

//       const response = await fetch(`${this.baseURL}/portal/rgadmin/get-user-report`, {
//         method: 'POST',
//         headers: this.getHeaders(),
//         body: JSON.stringify(payload)
//       });

//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }

//       const data = await response.json();

//       return {
//         success: true,
//         data: {
//           data: data?.userReport||[],
//           total: data?.totalRecords || 0,
//           page: data?.page,
//           pageSize: data?.pageSize
//         },
//         error: null
//       };

//     } catch (error) {
//       console.error('Error fetching user reports:', error);
//       return {
//         success: false,
//         data: {
//           data: [],
//           total: 0,
//           page: pagination.page,
//           pageSize: pagination.pageSize
//         },
//         error: error.message || 'Network error occurred'
//       };
//     }
//   }
//  /**
//  * Fetch Crypto Transactions
//  */
// async getCryptoTransactions(filters, pagination) {
//   try {
//     const params = new URLSearchParams({
//       type: filters.type || 'all',
//       userId: filters.userId || '',
//       page: pagination.page + 1, // API is 1-based
//       limit: pagination.pageSize,
//       startDate: filters.startDate || '',
//       endDate: filters.endDate || ''
//     });

//     const response = await fetch(
//       `${this.baseURL}/api/v1/admin/reports/crypto-transactions?${params}`,
//       {
//         method: 'GET',
//         headers: this.getHeaders()
//       }
//     );

//     if (!response.ok) {
//       throw new Error(`HTTP error! Status: ${response.status}`);
//     }

//     return await response.json();
//   } catch (error) {
//     console.error('Error fetching crypto transactions:', error);
//     throw error;
//   }
// }

// /**
//  * Fetch Bonus Credits
//  */
// async getBonusCredits(filters, pagination) {
//   try {
//     const params = new URLSearchParams({
//       page: pagination.page + 1, // API is 1-based
//       limit: pagination.pageSize,
//       startDate: filters.startDate || '',
//       endDate: filters.endDate || '',
//       userId: filters.userId || ''
//     });

//     const response = await fetch(
//       `${this.baseURL}/api/v1/admin/reports/bonus-credits?${params}`,
//       {
//         method: 'GET',
//         headers: this.getHeaders()
//       }
//     );

//     if (!response.ok) {
//       throw new Error(`HTTP error! Status: ${response.status}`);
//     }

//     return await response.json();
//   } catch (error) {
//     console.error('Error fetching bonus credits:', error);
//     throw error;
//   }
// }



// }

// // Create and export singleton instance
// const betListService = new BetListService();
// export default betListService;
