import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

class GameAnalyticsService {
  constructor() {
    this.baseURL = import.meta.env.VITE_APP_APIURL;
  }

  getHeaders() {
    const token = sessionStorage.getItem("accessToken");
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }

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
        return { success: false, error: "Session expired", data: [] };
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
      return { success: false, error: "Session expired", data: [] };
    }

    return data;
  }

  handleSessionExpired() {
    toast.info("Session expired. Redirecting to login...");
    setTimeout(() => {
      sessionStorage.clear();
      localStorage.clear();
      window.location.href = "/login";
    }, 2000);
  }

  /**
   * Fetch game analytics with filters
   * @param {number} startDate - Start timestamp (ms)
   * @param {number} endDate - End timestamp (ms)
   * @param {string} [gameId] - Optional game id
   * @param {string} [userId] - Optional user id
   * @param {string} [gameProvider] - Optional game provider
   * @returns {Promise<Object>} Analytics response
   */
  async getGameAnalytics(startDate, endDate, gameId = "", userId = "", gameProvider = "") {
    try {
      const url = new URL(`${this.baseURL}/api/v1/admin/analytics/games`);
      url.searchParams.append("start_date", startDate);
      url.searchParams.append("end_date", endDate);
      if (gameId) url.searchParams.append("game_id", gameId);
      if (userId) url.searchParams.append("user_id", userId);
      if (gameProvider) url.searchParams.append("game_provider", gameProvider);

      const response = await fetch(url.toString(), {
        method: "GET",
        headers: this.getHeaders(),
      });

      const data = await this.handleResponse(response);
      if (data.success === false) return data;

      if (data.status !== "success") {
        throw new Error(data.message || "Failed to fetch game analytics");
      }

      return { success: true, data: data.data };
    } catch (error) {
      console.error("Error fetching game analytics:", error);
      return { success: false, error: error.message, data: [] };
    }
  }
}

const gameAnalyticsService = new GameAnalyticsService();
export default gameAnalyticsService;
