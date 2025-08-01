import axios from "axios";
import { getSession, signIn } from "next-auth/react";

// Create authenticated axios instance for protected endpoints
const privateApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000",
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
privateApi.interceptors.request.use(
  async (config) => {
    const session = await getSession();

    if (session?.access_token) {
      config.headers.Authorization = `Bearer ${session.access_token}`;
    }

    return config;
  },
  (error) => {
    console.error("[Request Interceptor] Error:", error.message);
    return Promise.reject(error);
  }
);

// Response interceptor for token refresh
privateApi.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    console.error("[Response Interceptor] Error:", {
      url: error.config?.url,
      status: error.response?.status,
      message: error.message,
    });

    const originalRequest = error.config;

    // Handle 401 errors (unauthorized)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Get the current session to get the refresh token
        const currentSession = await getSession();
        if (!currentSession?.refresh_token) {
          console.error("[Response Interceptor] No refresh token available");
          throw new Error("No refresh token available");
        }

        // Attempt to refresh the token using NextAuth's signIn
        const result = await signIn("refresh-token", {
          refresh_token: currentSession.refresh_token,
          redirect: false,
        });

        if (result?.error) {
          console.error(
            "[Response Interceptor] Token refresh failed:",
            result.error
          );
          signIn();
          return Promise.reject(error);
        }

        // Get the new session with the refreshed token
        const session = await getSession();

        // Update the original request with the new token
        if (session?.access_token) {
          originalRequest.headers.Authorization = `Bearer ${session.access_token}`;
          return privateApi(originalRequest);
        }
      } catch (refreshError) {
        console.error(
          "[Response Interceptor] Token refresh error:",
          refreshError
        );
        signIn();
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

export default privateApi;
