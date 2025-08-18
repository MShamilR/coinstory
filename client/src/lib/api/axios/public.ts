import axios from "axios";

// Base URL from Vite environment variable
const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1.0";

// Create Axios instance
const publicApi = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add response interceptor for basic error handling
publicApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Handle network errors
    if (!error.response) {
      return Promise.reject(new Error("Network error occurred"));
    }

    // Handle rate limiting
    if (error.response.status === 429) {
      return Promise.reject(
        new Error("Too many requests. Please try again later")
      );
    }

    // Handle server errors
    if (error.response.status >= 500) {
      return Promise.reject(new Error("Server error occurred"));
    }

    return Promise.reject(error);
  }
);

export default publicApi;
