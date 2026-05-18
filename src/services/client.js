import axios from 'axios';
import { getToken } from '../utils/token';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Global Response Interceptor for Error Handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const customError = new Error();
    customError.originalError = error;

    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      if (error.response.status === 401) {
        console.error("Authentication Error: Token may be expired.");
        // We could dispatch a global logout event here
        window.dispatchEvent(new CustomEvent('auth-error'));
      }
      customError.message = error.response.data.detail || error.response.data.message || "An unexpected error occurred.";
      customError.status = error.response.status;
    } else if (error.request) {
      // The request was made but no response was received
      console.error("Network Error: No response received from server.");
      customError.message = "Network error. Please check your connection.";
      customError.status = 503;
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error("Client Error:", error.message);
      customError.message = error.message;
      customError.status = 500;
    }

    // Generic fallback to prevent uncaught promise errors if not handled downstream
    alert(`Error: ${customError.message}`);
    return Promise.reject(customError);
  }
);

export default apiClient;
