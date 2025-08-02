import publicApi from "./axios/public";
import type { IAuthRequest, IAuthResponse } from "@/types/auth";

export const authApi = {
  signIn: async (data: IAuthRequest): Promise<IAuthResponse> => {
    const response = await publicApi.post<IAuthResponse>("/auth/signin", data);
    const { token, refreshToken } = response.data;
    localStorage.setItem("accessToken", token);
    localStorage.setItem("refreshToken", refreshToken);
    return response.data;
  },

  signUp: async (data: IAuthRequest): Promise<IAuthResponse> => {
    const response = await publicApi.post<IAuthResponse>("/auth/signup", data);
    const { token, refreshToken } = response.data;
    localStorage.setItem("accessToken", token);
    localStorage.setItem("refreshToken", refreshToken);
    return response.data;
  },

  refreshToken: async (refreshToken: string): Promise<IAuthResponse> => {
    const response = await publicApi.post<IAuthResponse>("/auth/refresh", {
      refreshToken,
    });
    const { token: newAccessToken, refreshToken: newRefreshToken } =
      response.data;
    localStorage.setItem("accessToken", newAccessToken);
    localStorage.setItem("refreshToken", newRefreshToken);
    return response.data;
  },
};
