import publicApi from "./axios/public";
import type { IAuthRequest, IAuthResponse } from "@/types/auth";

export const authApi = {
  signIn: async (data: IAuthRequest): Promise<IAuthResponse> => {
    const response = await publicApi.post<IAuthResponse>("api/v1.0/auth/signin", data);
    return response.data;
  },

  signUp: async (data: IAuthRequest): Promise<IAuthResponse> => {
    const response = await publicApi.post<IAuthResponse>("api/v1.0/auth/signup", data);
    return response.data;
  },

  refreshToken: async (refreshToken: string): Promise<IAuthResponse> => {
    const response = await publicApi.post<IAuthResponse>("api/v1.0/auth/refresh", {
      refreshToken,
    });
    return response.data;
  },
};
