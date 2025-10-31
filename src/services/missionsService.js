import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

class MissionsService {
  constructor() {
    this.baseURL = import.meta.env.VITE_APP_APIURL;
  }

  /**
   * Common headers with auth
   * @returns {Object} Headers object with authorization
   */
  getHeaders() {
    const token = sessionStorage.getItem("accessToken");
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }

  /**
   * Centralized response handler
   * @param {Response} response - Fetch response
   * @returns {Promise<Object>} Processed response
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
      (data.status === "error" && data.message === "Invalid or expired session")
    ) {
      this.handleSessionExpired();
      return { success: false, error: "Session expired" };
    }

    return data;
  }

  /**
   * Session expiration handler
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
   * Create a new mission
   * @param {Object} missionData - Mission creation data
   * @returns {Promise<Object>} Mission creation response
   */
  async createMission(missionData) {
    try {
      const response = await fetch(`${this.baseURL}/api/v1/admin/missions/create`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify(missionData),
      });

      const data = await this.handleResponse(response);
      if (data.success === false) return data;
      if (data.status !== "success") {
        throw new Error(data.message || "Failed to create mission");
      }

      return { success: true, data: data.data };
    } catch (error) {
      console.error("Error creating mission:", error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Fetch missions with pagination and filtering
   * @param {Object} params - Query parameters for pagination and filtering
   * @returns {Promise<Object>} Missions list response
   */
  async getMissions(params = { page: 1, limit: 10 }) {
    try {
      const url = new URL(`${this.baseURL}/api/v1/admin/missions/`);
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, value);
        }
      });

      const response = await fetch(url.toString(), {
        method: "GET",
        headers: this.getHeaders(),
      });

      const data = await this.handleResponse(response);
      if (data.success === false) return data;
      if (data.status !== "success") {
        throw new Error(data.message || "Failed to fetch missions");
      }

      return {
        success: true,
        data: data.data.missions || [],
        pagination: data.data.pagination,
      };
    } catch (error) {
      console.error("Error fetching missions:", error);
      return { success: false, error: error.message, data: [], pagination: {} };
    }
  }

  /**
   * Get mission details
   * @param {string} missionId - Mission ID
   * @returns {Promise<Object>} Mission details response
   */
  async getMissionDetails(missionId) {
    try {
      const response = await fetch(`${this.baseURL}/api/v1/admin/missions/${missionId}`, {
        method: "GET",
        headers: this.getHeaders(),
      });

      const data = await this.handleResponse(response);
      if (data.success === false) return data;
      if (data.status !== "success") {
        throw new Error(data.message || "Failed to fetch mission details");
      }

      return { success: true, data: data.data };
    } catch (error) {
      console.error("Error fetching mission details:", error);
      return { success: false, error: error.message, data: null };
    }
  }

  /**
   * Update mission
   * @param {string} missionId - Mission ID
   * @param {Object} missionData - Mission update data
   * @returns {Promise<Object>} Update response
   */
  async updateMission(missionId, missionData) {
    try {
      const response = await fetch(`${this.baseURL}/api/v1/admin/missions/${missionId}`, {
        method: "PUT",
        headers: this.getHeaders(),
        body: JSON.stringify(missionData),
      });

      const data = await this.handleResponse(response);
      if (data.success === false) return data;
      if (data.status !== "success") {
        throw new Error(data.message || "Failed to update mission");
      }

      return { success: true, data: data.data };
    } catch (error) {
      console.error("Error updating mission:", error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Update mission status
   * @param {string} missionId - Mission ID
   * @param {string} status - New status (ACTIVE/INACTIVE)
   * @returns {Promise<Object>} Status update response
   */
  async updateMissionStatus(missionId, status) {
    try {
      const response = await fetch(
        `${this.baseURL}/api/v1/admin/missions/${missionId}/status`,
        {
          method: "PATCH",
          headers: this.getHeaders(),
          body: JSON.stringify({ status }),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;
      if (data.status !== "success") {
        throw new Error(data.message || "Failed to update mission status");
      }

      return { success: true, data: data.data };
    } catch (error) {
      console.error("Error updating mission status:", error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Delete mission
   * @param {string} missionId - Mission ID
   * @returns {Promise<Object>} Delete response
   */
  async deleteMission(missionId) {
    try {
      const response = await fetch(
        `${this.baseURL}/api/v1/admin/missions/${missionId}`,
        {
          method: "DELETE",
          headers: this.getHeaders(),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;
      if (data.status !== "success") {
        throw new Error(data.message || "Failed to delete mission");
      }

      return { success: true, message: data.message };
    } catch (error) {
      console.error("Error deleting mission:", error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get user daily spin status with missions
   * @returns {Promise<Object>} Daily spin status response
   */
  async getDailySpinStatus() {
    try {
      const response = await fetch(
        `${this.baseURL}/api/v1/user/spin/daily/status`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;
      if (data.status !== "success") {
        throw new Error(data.message || "Failed to fetch daily spin status");
      }

      return { success: true, data };
    } catch (error) {
      console.error("Error fetching daily spin status:", error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Claim mission reward
   * @param {string} missionId - Mission ID
   * @returns {Promise<Object>} Claim response
   */
  async claimMissionReward(missionId) {
    try {
      const response = await fetch(
        `${this.baseURL}/api/v1/user/missions/${missionId}/claim`,
        {
          method: "POST",
          headers: this.getHeaders(),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;
      if (data.status !== "success") {
        throw new Error(data.message || "Failed to claim mission reward");
      }

      return { success: true, data: data.data };
    } catch (error) {
      console.error("Error claiming mission reward:", error);
      return { success: false, error: error.message };
    }
  }
   /**
   * 🆕 Get user mission progress (Admin)
   * @param {string} userId - User ID
   * @param {string} missionId - Mission ID
   * @returns {Promise<Object>} User mission progress response
   */
  async getUserMissionProgress(userId, missionId) {
    try {
      const response = await fetch(
        `${this.baseURL}/api/v1/admin/missions/user-progress`,
        {
          method: "POST",
          headers: this.getHeaders(),
          body: JSON.stringify({ user_id: userId, mission_id: missionId }),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;
      if (data.status !== "success") {
        throw new Error(data.message || "Failed to fetch user mission progress");
      }

      return { success: true, data: data.data };
    } catch (error) {
      console.error("Error fetching user mission progress:", error);
      return { success: false, error: error.message };
    }
  }

}

// Create and export a singleton instance
const missionsService = new MissionsService();
export default missionsService;