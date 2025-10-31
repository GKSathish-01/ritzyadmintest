import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

class OperatorManagementService {
  constructor() {
    this.baseURL = import.meta.env.VITE_APP_APIURL;
  }

  /**
   * Get authorization headers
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
   * List all operators
   * @param {string} search - Optional search string
   * @returns {Promise<Object>} List response
   */
  async listOperators(search = "") {
    try {
      const url = new URL(`${this.baseURL}/api/v1/admin/operators`);
      if (search) url.searchParams.append("search", search);

      const response = await fetch(url.toString(), {
        method: "GET",
        headers: this.getHeaders(),
      });

      const data = await this.handleResponse(response);
      if (data.success === false) return data;

      if (data.status !== "success") {
        throw new Error(data.message || "Failed to fetch operators");
      }

      return { success: true, data: data.data };
    } catch (error) {
      console.error("Error fetching operators:", error);
      return { success: false, error: error.message, data: [] };
    }
  }
}

 const operatorManagementService = new OperatorManagementService();
 export default operatorManagementService;


// // Operator Management API Service
// class OperatorManagementService {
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
//    * List all operators
//    * @param {string} search - Optional search string
//    * @returns {Promise<Object>} List response
//    */
//   async listOperators(search = "") {
//     try {
//       const url = new URL(`${this.baseURL}/api/v1/admin/operators`);
//       if (search) url.searchParams.append("search", search);

//       const response = await fetch(url.toString(), {
//         method: 'GET',
//         headers: this.getHeaders()
//       });

//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }

//       const data = await response.json();

//       if (data.status !== 'success') {
//         throw new Error(data.message || 'Failed to fetch operators');
//       }

//       return { success: true, data: data.data };
//     } catch (error) {
//       console.error('Error fetching operators:', error);
//       return { success: false, error: error.message, data: [] };
//     }
//   }
// }

// const operatorManagementService = new OperatorManagementService();
// export default operatorManagementService;
