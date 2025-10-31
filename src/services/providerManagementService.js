
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

class ProviderManagementService {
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
   * Create a new provider
   */
  async createProvider(providerData) {
    try {
      const response = await fetch(
        `${this.baseURL}/api/v1/admin/providers/create`,
        {
          method: "POST",
          headers: this.getHeaders(),
          body: JSON.stringify(providerData),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;

      if (data.status !== "success")
        throw new Error(data.message || "Failed to create provider");

      return { success: true, data };
    } catch (error) {
      console.error("Error creating provider:", error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Update an existing provider
   */
  async updateProvider(providerData) {
    try {
      const id = providerData.providerId;
      const response = await fetch(
        `${this.baseURL}/api/v1/admin/providers/${id}`,
        {
          method: "PUT",
          headers: this.getHeaders(),
          body: JSON.stringify(providerData),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;

      if (data.status !== "success")
        throw new Error(data.message || "Failed to update provider");

      return { success: true, data };
    } catch (error) {
      console.error("Error updating provider:", error);
      return { success: false, error: error.message };
    }
  }

  /**
   * List all providers
   */
  async listProviders(search = "") {
    try {
      const url = new URL(`${this.baseURL}/api/v1/admin/providers`);
      if (search) url.searchParams.append("search", search);

      const response = await fetch(url.toString(), {
        method: "GET",
        headers: this.getHeaders(),
      });

      const data = await this.handleResponse(response);
      if (data.success === false) return data;

      if (data.status !== "success")
        throw new Error(data.message || "Failed to fetch providers");

      return { success: true, data: data.data };
    } catch (error) {
      console.error("Error fetching providers:", error);
      return { success: false, error: error.message, data: [] };
    }
  }

  /**
   * Get provider by ID
   */
  async getProviderById(operatorId) {
    try {
      const response = await fetch(
        `${this.baseURL}/api/v1/admin/providers/${operatorId}`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;

      if (data.status !== "success")
        throw new Error(data.message || "Failed to fetch provider");

      return { success: true, data: data.data };
    } catch (error) {
      console.error("Error fetching provider by ID:", error);
      return { success: false, error: error.message, data: null };
    }
  }

  /**
   * Update provider status
   */
  async updateProviderStatus(operatorId, statusData) {
    try {
      const response = await fetch(
        `${this.baseURL}/api/v1/admin/providers/${operatorId}/status`,
        {
          method: "PATCH",
          headers: this.getHeaders(),
          body: JSON.stringify(statusData),
        }
      );

      const data = await this.handleResponse(response);
      if (data.success === false) return data;

      if (data.status !== "success")
        throw new Error(data.message || "Failed to update provider status");

      return { success: true, data };
    } catch (error) {
      console.error("Error updating provider status:", error);
      return { success: false, error: error.message };
    }
  }
}

 const providerManagementService = new ProviderManagementService();
 export default providerManagementService;

// // Provider Management API Service
// class ProviderManagementService {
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
//    * Create a new provider
//    * @param {Object} providerData - Provider payload
//    * @returns {Promise<Object>} Create response
//    */
//   async createProvider(providerData) {
//     try {
//       const response = await fetch(`${this.baseURL}/api/v1/admin/providers/create`, {
//         method: 'POST',
//         headers: this.getHeaders(),
//         body: JSON.stringify(providerData)
//       });

//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }

//       const data = await response.json();

//       if (data.status !== 'success') {
//         throw new Error(data.message || 'Failed to create provider');
//       }

//       return { success: true, data };
//     } catch (error) {
//       console.error('Error creating provider:', error);
//       return { success: false, error: error.message };
//     }
//   }

//   /**
//    * Update an existing provider
//    * @param {string} operatorId - Provider operator ID
//    * @param {Object} providerData - Provider fields to update
//    * @returns {Promise<Object>} Update response
//    */
//   // async updateProvider(operatorId, providerData) {
//   //   console.log(operatorId,providerData)
//   //   try {
//   //     const response = await fetch(`${this.baseURL}/api/v1/admin/providers/${operatorId}`, {
//   //       method: 'PUT',
//   //       headers: this.getHeaders(),
//   //       body: JSON.stringify(providerData)
//   //     });

//   //     if (!response.ok) {
//   //       throw new Error(`HTTP error! status: ${response.status}`);
//   //     }

//   //     const data = await response.json();

//   //     if (data.status !== 'success') {
//   //       throw new Error(data.message || 'Failed to update provider');
//   //     }

//   //     return { success: true, data };
//   //   } catch (error) {
//   //     console.error('Error updating provider:', error);
//   //     return { success: false, error: error.message };
//   //   }
//   // }
// async updateProvider(providerData) {
//   const id = providerData.providerId; // ✅ pick the one available
//   const response = await fetch(`${this.baseURL}/api/v1/admin/providers/${id}`, {
//     method: 'PUT',
//     headers: this.getHeaders(),
//     body: JSON.stringify(providerData)
//   });

//   if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

//   const data = await response.json();
//   if (data.status !== 'success') throw new Error(data.message || 'Failed to update provider');

//   return { success: true, data };
// }

//   /**
//    * List all providers
//    * @param {string} search - Optional search string
//    * @returns {Promise<Object>} List response
//    */
//   async listProviders(search = "") {
//     try {
//       const url = new URL(`${this.baseURL}/api/v1/admin/providers`);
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
//         throw new Error(data.message || 'Failed to fetch providers');
//       }

//       return { success: true, data: data.data };
//     } catch (error) {
//       console.error('Error fetching providers:', error);
//       return { success: false, error: error.message, data: [] };
//     }
//   }

//   /**
//    * Get provider by ID
//    * @param {string} operatorId - Provider operator ID
//    * @returns {Promise<Object>} Provider response
//    */
//   async getProviderById(operatorId) {
//     try {
//       const response = await fetch(`${this.baseURL}/api/v1/admin/providers/${operatorId}`, {
//         method: 'GET',
//         headers: this.getHeaders()
//       });

//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }

//       const data = await response.json();

//       if (data.status !== 'success') {
//         throw new Error(data.message || 'Failed to fetch provider');
//       }

//       return { success: true, data: data.data };
//     } catch (error) {
//       console.error('Error fetching provider by ID:', error);
//       return { success: false, error: error.message, data: null };
//     }
//   }
//   /**
//  * Update provider status
//  * @param {string} operatorId - Provider operator ID
//  * @param {Object} statusData - Example: { status: "ACTIVE" }
//  * @returns {Promise<Object>} API response
//  */
// async updateProviderStatus(operatorId, statusData) {
//   console.log(operatorId)
//   console.log(statusData)
//   try {
//     const response = await fetch(`${this.baseURL}/api/v1/admin/providers/${operatorId}/status`, {
//       method: 'PATCH',
//       headers: this.getHeaders(),
//       body: JSON.stringify(statusData)
//     });

//     if (!response.ok) {
//       throw new Error(`HTTP error! status: ${response.status}`);
//     }

//     const data = await response.json();

//     if (data.status !== 'success') {
//       throw new Error(data.message || 'Failed to update provider status');
//     }

//     return { success: true, data };
//   } catch (error) {
//     console.error('Error updating provider status:', error);
//     return { success: false, error: error.message };
//   }
// }

// }


// // Singleton instance
// const providerManagementService = new ProviderManagementService();
// export default providerManagementService;
