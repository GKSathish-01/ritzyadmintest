
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

class ConfigService {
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
   * Handle session expiration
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
   * Fetch daily login config
   */
  async getDailyLoginConfig() {
    try {
      const response = await fetch(
        `${this.baseURL}/api/v1/admin/daily-login/daily-login-config`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;

      if (!data || data.status?.toLowerCase() !== "success") {
        throw new Error(
          data?.errorDescription || "Failed to fetch daily login config"
        );
      }

      return { success: true, data: data.config };
    } catch (error) {
      console.error("Error fetching daily login config:", error);
      return { success: false, data: null, error: error.message };
    }
  }

  /**
   * Update daily login config (POST)
   */
  async updateDailyLoginConfig(configData) {
    try {
      const response = await fetch(
        `${this.baseURL}/api/v1/admin/daily-login/daily-login-config`,
        {
          method: "POST",
          headers: this.getHeaders(),
          body: JSON.stringify(configData),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;

      if (!data || data.status?.toLowerCase() !== "success") {
        throw new Error(
          data?.errorDescription || "Failed to update daily login config"
        );
      }

      return { success: true, data: data };
    } catch (error) {
      console.error("Error updating daily login config:", error);
      return { success: false, data: null, error: error.message };
    }
  }
    /**
   * Fetch spin slices config
   * GET /api/v1/admin/spin/slices
   */
  async getSpinSlices() {
    try {
      const response = await fetch(
        `${this.baseURL}/api/v1/admin/spin/slices`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data.items;

      if (!data || data.status?.toLowerCase() !== "success") {
        throw new Error(
          data?.errorDescription || "Failed to fetch spin slices"
        );
      }

      return { success: true, data: data.items || [] };
    } catch (error) {
      console.error("Error fetching spin slices:", error);
      return { success: false, data: null, error: error.message };
    }
  }

  /**
   * Update spin configs
   * POST /api/v1/admin/spin/update-spin-configs
   */
  async updateSpinConfigs({ items: itemsArray }) {
    try {
      const response = await fetch(
        `${this.baseURL}/api/v1/admin/spin/update-spin-configs`,
        {
          method: "POST",
          headers: this.getHeaders(),
          body: JSON.stringify({  items: itemsArray } ),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;

      if (!data || data.status?.toLowerCase() !== "success") {
        throw new Error(
          data?.errorDescription || "Failed to update spin configs"
        );
      }

      return { success: true, data: data };
    } catch (error) {
      console.error("Error updating spin configs:", error);
      return { success: false, data: null, error: error.message };
    }
  }

  async sendCampaignEmail(emailData) {
    try {
      const response = await fetch(
        `${this.baseURL}/api/v1/admin/emails/send`,
        {
          method: "POST",
          headers: this.getHeaders(),
          body: JSON.stringify(emailData),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;

      if (!data || data.status?.toLowerCase() !== "success") {
        throw new Error(
          data?.errorDescription || "Failed to send campaign email"
        );
      }

      return { success: true, data: data };
    } catch (error) {
      console.error("Error sending campaign email:", error);
      return { success: false, data: null, error: error.message };
    }
  }
 // Existing APIs...

  /**
   * Fetch tickets with optional filters
   * GET /api/v1/admin/tickets
   */
async getTickets({ status, user_id, start_date, end_date, page  ,limit } = {}) {
  try {
    const query = new URLSearchParams();
    if (status) query.append("status", status);
    if (user_id) query.append("user_id", user_id);
    if (start_date) query.append("start_date", start_date);
    if (end_date) query.append("end_date", end_date);
    query.append("page", page);
    query.append("limit", limit);

    const response = await fetch(`${this.baseURL}/api/v1/admin/tickets?${query.toString()}`, {
      method: "GET",
      headers: this.getHeaders(),
    });

    const data = await this.handleResponse(response);
    if (data.success === false) return data;

    if (!data || data.status?.toLowerCase() !== "success") {
      throw new Error(data?.errorDescription || "Failed to fetch tickets");
    }

    // Corrected return
    return {
      success: true,
      data: {
        items: data.items || [],
        meta: data.meta || {}
      }
    };
  } catch (error) {
    console.error("Error fetching tickets:", error);
    return { success: false, data: null, error: error.message };
  }
}

  /**
   * Update ticket status
   * PATCH /api/v1/admin/tickets/:ticket_id/status
   */
  async updateTicketStatus(ticket_id, { status, resolution_notes }) {
    try {
      if (!ticket_id || !status) {
        throw new Error("ticket_id and status are required");
      }

      const response = await fetch(
        `${this.baseURL}/api/v1/admin/tickets/${ticket_id}/status`,
        {
          method: "PATCH",
          headers: this.getHeaders(),
          body: JSON.stringify({ status, resolution_notes }),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;

      if (!data || data.status?.toLowerCase() !== "success") {
        throw new Error(data?.errorDescription || "Failed to update ticket status");
      }

      return { success: true, data: data };
    } catch (error) {
      console.error("Error updating ticket status:", error);
      return { success: false, data: null, error: error.message };
    }
  }

    /**
   * Fetch ticket image URL
   * GET /api/v1/user/tickets/image-url
   */
  async getTicketImageUrl(key) {
    try {
      if (!key) {
        throw new Error("key is required");
      }

      const query = new URLSearchParams({ key });
      const response = await fetch(
        `${this.baseURL}/api/v1/admin/tickets/image-url?${query.toString()}`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;

      if (!data || data.status?.toLowerCase() !== "success") {
        throw new Error(
          data?.errorDescription || "Failed to fetch ticket image URL"
        );
      }

      return { success: true, data: data.data };
    } catch (error) {
      console.error("Error fetching ticket image URL:", error);
      return { success: false, data: null, error: error.message };
    }
  }
}

 const configService = new ConfigService();
 export default configService;
