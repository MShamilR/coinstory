import axios from "axios";

// Create public axios instance for non-authenticated endpoints
const publicApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000",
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
