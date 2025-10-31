
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

class GameManagementService {
  constructor() {
    this.baseURL = import.meta.env.VITE_APP_APIURL;
  }

  // Common headers with auth
  getHeaders() {
    const token = sessionStorage.getItem("accessToken");
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }

  // Centralized response handler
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

  // Session expiration handler
  handleSessionExpired() {
    toast.info("Session expired. Redirecting to login...");
    setTimeout(() => {
      sessionStorage.clear();
      localStorage.clear();
      window.location.href = "/login";
    }, 2000);
  }

  // Create a new game
  async createGame(gameData) {
    try {
      const response = await fetch(
        `${this.baseURL}/api/v1/admin/games/create`,
        {
          method: "POST",
          headers: this.getHeaders(),
          body: JSON.stringify(gameData),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;
      if (data.status !== "success")
        throw new Error(data.message || "Failed to create game");

      return { success: true, data };
    } catch (error) {
      console.error("Error creating game:", error);
      return { success: false, error: error.message };
    }
  }

  // Update an existing game
  async updateGame(tableKey, gameData) {
    try {
      const response = await fetch(
        `${this.baseURL}/api/v1/admin/games/${tableKey}`,
        {
          method: "PUT",
          headers: this.getHeaders(),
          body: JSON.stringify(gameData),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;
      if (data.status !== "success")
        throw new Error(data.message || "Failed to update game");

      return { success: true, data };
    } catch (error) {
      console.error("Error updating game:", error);
      return { success: false, error: error.message };
    }
  }

  // Update game status (active/inactive)
  async updateGameStatus(tableKey, gameStatus) {
    try {
      const response = await fetch(
        `${this.baseURL}/api/v1/admin/games/${tableKey}/status`,
        {
          method: "PATCH",
          headers: this.getHeaders(),
          body: JSON.stringify({ gameStatus }),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;
      if (data.status !== "success")
        throw new Error(data.message || "Failed to update game status");

      return { success: true, data };
    } catch (error) {
      console.error("Error updating game status:", error);
      return { success: false, error: error.message };
    }
  }

  // Delete a game
  async deleteGame(tableKey) {
    try {
      const response = await fetch(
        `${this.baseURL}/api/v1/admin/games/${tableKey}`,
        {
          method: "DELETE",
          headers: this.getHeaders(),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;
      if (data.status !== "success")
        throw new Error(data.message || "Failed to delete game");

      return { success: true, data };
    } catch (error) {
      console.error("Error deleting game:", error);
      return { success: false, error: error.message };
    }
  }

  // List games with optional query params
  async listGames(params = {}) {
    try {
      const url = new URL(`${this.baseURL}/api/v1/admin/games/`);
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null)
          url.searchParams.append(key, value);
      });

      const response = await fetch(url.toString(), {
        method: "GET",
        headers: this.getHeaders(),
      });

      const data = await this.handleResponse(response);
      if (data.success === false) return data;
      if (data.status !== "success")
        throw new Error(data.message || "Failed to fetch games");

      return {
        success: true,
        data: data.data,
        pagination: data.pagination,
      };
    } catch (error) {
      console.error("Error fetching games:", error);
      return { success: false, error: error.message, data: [] };
    }
  }

  // Get game by tableKey
  async getGameByTableKey(tableKey) {
    try {
      const response = await fetch(
        `${this.baseURL}/api/v1/admin/games/${tableKey}`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;
      if (data.status !== "success")
        throw new Error(data.message || "Failed to fetch game");

      return { success: true, data: data.data };
    } catch (error) {
      console.error("Error fetching game by tableKey:", error);
      return { success: false, error: error.message, data: null };
    }
  }
}

 const gameManagementService = new GameManagementService();
  export default gameManagementService;

// Game Management API Service
// class GameManagementService {
//   constructor() {
//     this.baseURL = import.meta.env.VITE_APP_APIURL;
//   }

//   // Common headers with auth
//   getHeaders() {
//     const token = sessionStorage.getItem('accessToken');
//     return {
//       'Content-Type': 'application/json',
//       'Authorization': `Bearer ${token}`
//     };
//   }

//   /**
//    * Create a new game
//    * @param {Object} gameData - Game payload
//    * @returns {Promise<Object>}
//    */
//   async createGame(gameData) {
//     try {
//       const response = await fetch(`${this.baseURL}/api/v1/admin/games/create`, {
//         method: 'POST',
//         headers: this.getHeaders(),
//         body: JSON.stringify(gameData)
//       });

//       if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
//       const data = await response.json();
//       if (data.status !== 'success') throw new Error(data.message || 'Failed to create game');

//       return { success: true, data };
//     } catch (error) {
//       console.error('Error creating game:', error);
//       return { success: false, error: error.message };
//     }
//   }

//   /**
//    * Update an existing game
//    * @param {string} tableKey - Game table key
//    * @param {Object} gameData - Fields to update
//    * @returns {Promise<Object>}
//    */
//   async updateGame(tableKey, gameData) {
//     try {
//       const response = await fetch(`${this.baseURL}/api/v1/admin/games/${tableKey}`, {
//         method: 'PUT',
//         headers: this.getHeaders(),
//         body: JSON.stringify(gameData)
//       });

//       if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
//       const data = await response.json();
//       if (data.status !== 'success') throw new Error(data.message || 'Failed to update game');

//       return { success: true, data };
//     } catch (error) {
//       console.error('Error updating game:', error);
//       return { success: false, error: error.message };
//     }
//   }

//   /**
//    * Update game status (active/inactive)
//    * @param {string} tableKey - Game table key
//    * @param {boolean} gameStatus - Status to set
//    * @returns {Promise<Object>}
//    */
//   async updateGameStatus(tableKey, gameStatus) {
//     try {
//       const response = await fetch(`${this.baseURL}/api/v1/admin/games/${tableKey}/status`, {
//         method: 'PATCH',
//         headers: this.getHeaders(),
//         body: JSON.stringify({ gameStatus })
//       });

//       if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
//       const data = await response.json();
//       if (data.status !== 'success') throw new Error(data.message || 'Failed to update game status');

//       return { success: true, data };
//     } catch (error) {
//       console.error('Error updating game status:', error);
//       return { success: false, error: error.message };
//     }
//   }

//   /**
//    * Delete a game
//    * @param {string} tableKey - Game table key
//    * @returns {Promise<Object>}
//    */
//   async deleteGame(tableKey) {
//     try {
//       const response = await fetch(`${this.baseURL}/api/v1/admin/games/${tableKey}`, {
//         method: 'DELETE',
//         headers: this.getHeaders()
//       });

//       if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
//       const data = await response.json();
//       if (data.status !== 'success') throw new Error(data.message || 'Failed to delete game');

//       return { success: true, data };
//     } catch (error) {
//       console.error('Error deleting game:', error);
//       return { success: false, error: error.message };
//     }
//   }

//   /**
//    * List games with optional query params
//    * @param {Object} params - Query parameters: page, limit, search, gameStatus, includeDeleted
//    * @returns {Promise<Object>}
//    */
//   async listGames(params = {}) {
//     try {
//       const url = new URL(`${this.baseURL}/api/v1/admin/games/`);
//       Object.entries(params).forEach(([key, value]) => {
//         if (value !== undefined && value !== null) url.searchParams.append(key, value);
//       });

//       const response = await fetch(url.toString(), {
//         method: 'GET',
//         headers: this.getHeaders()
//       });

//       if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
//       const data = await response.json();
//       if (data.status !== 'success') throw new Error(data.message || 'Failed to fetch games');

//       return { success: true, data: data.data,  pagination: data.pagination // <-- add this
//  };
//     } catch (error) {
//       console.error('Error fetching games:', error);
//       return { success: false, error: error.message, data: [] };
//     }
//   }

//   /**
//    * Get game by tableKey
//    * @param {string} tableKey - Game table key
//    * @returns {Promise<Object>}
//    */
//   async getGameByTableKey(tableKey) {
//     try {
//       const response = await fetch(`${this.baseURL}/api/v1/admin/games/${tableKey}`, {
//         method: 'GET',
//         headers: this.getHeaders()
//       });

//       if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
//       const data = await response.json();
//       if (data.status !== 'success') throw new Error(data.message || 'Failed to fetch game');

//       return { success: true, data: data.data };
//     } catch (error) {
//       console.error('Error fetching game by tableKey:', error);
//       return { success: false, error: error.message, data: null };
//     }
//   }
// }

// // Singleton instance
// const gameManagementService = new GameManagementService();
// export default gameManagementService;
