import axios from "axios";

// Base URL from Vite environment variable
const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1.0";

// Create Axios instance
const privateApi = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor — attach access token
privateApi.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem("accessToken");
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => {
    console.error("[Request Interceptor Error]:", error);
    return Promise.reject(error);
  }
);

// Response interceptor — refresh token on 401
privateApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const refreshToken = localStorage.getItem("refreshToken");
      if (!refreshToken) {
        console.warn("[Auth] No refresh token, redirecting to login");
        localStorage.clear();
        window.location.href = "/login";
        return Promise.reject(error);
      }

      try {
        const refreshResponse = await axios.post(
          `${baseURL}/auth/refresh`,
          {
            refreshToken,
          }
        );

        const newAccessToken = refreshResponse.data.data.accessToken;
        if (newAccessToken) {
          localStorage.setItem("accessToken", newAccessToken);

          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return privateApi(originalRequest); // retry original request
        }

        throw new Error("No accessToken in refresh response");
      } catch (refreshError) {
        console.error("[Token Refresh Failed]:", refreshError);
        localStorage.clear();
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default privateApi;
