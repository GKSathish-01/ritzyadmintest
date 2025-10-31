

import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const withAuthHandling = (apiFunction) => {
  return async (...args) => {
    try {
      const response = await apiFunction(...args);
      const data = await response.json();

      // Handle HTTP errors
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          handleSessionExpired();
          return;
        }
        throw new Error(data.user_message || data.message || `HTTP error! status: ${response.status}`);
      }

      // Handle API-level session expiration
      if (data.code === "SESSION_INVALID" || data.status === "error" && data.message === "Invalid or expired session") {
        handleSessionExpired();
        return;
      }

      return data;
    } catch (error) {
      console.error("API Call Error:", error);
      throw error;
    }
  };
};

function handleSessionExpired() {
  toast.info("Session expired. Redirecting to login...");
  setTimeout(() => {
    sessionStorage.clear();
    localStorage.clear(); // optional if you store tokens here
    window.location.href = "/login";
  }, 2000);
}

// import { toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// export const withAuthHandling = (apiFunction) => {
//     return async (...args) => {
//       try {
//         const response = await apiFunction(...args);

//         // Parse the response JSON first
//         const data = await response.json();

//         // Handle non-OK responses
//         if (!response.ok) {
//             if (response.status === 401 || response.status === 403) {
//                 toast.info("Session expired. Redirecting to login...");

//                 setTimeout(() => {
//                   sessionStorage.clear();
//                   window.location.href = "/login";
//                 }, 2000);
//                 return;
//             }

//             // For other errors, throw an error with the message from the API
//             const errorMessage = data.user_message || data.message || `HTTP error! status: ${response.status}`;
//             throw new Error(errorMessage);
//         }

//         // Check if the API response itself indicates an error
//         if (data.status === 'error') {
//             const errorMessage = data.user_message || data.message || 'An error occurred';
//             throw new Error(errorMessage);
//         }

//         return data; // Return parsed JSON data for successful responses
//       } catch (error) {
//         console.error("API Call Error:", error);
//         throw error;
//       }
//     };
//   };
  
