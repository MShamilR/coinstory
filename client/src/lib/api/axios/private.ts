import axios from "axios";

// Base URL from Vite environment variable
const baseURL = import.meta.env.VITE_API_URL || "http://localhost:4000";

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
    const accessToken = localStorage.getItem("access_token");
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

      const refreshToken = localStorage.getItem("refresh_token");
      if (!refreshToken) {
        console.warn("[Auth] No refresh token, redirecting to login");
        window.location.href = "/login";
        return Promise.reject(error);
      }

      try {
        const refreshResponse = await axios.post(
          `${baseURL}/auth/refresh-token`,
          {
            refresh_token: refreshToken,
          }
        );

        const newAccessToken = refreshResponse.data.access_token;
        if (newAccessToken) {
          localStorage.setItem("access_token", newAccessToken);

          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return privateApi(originalRequest); // retry original request
        }

        throw new Error("No access_token in refresh response");
      } catch (refreshError) {
        console.error("[Token Refresh Failed]:", refreshError);
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default privateApi;
