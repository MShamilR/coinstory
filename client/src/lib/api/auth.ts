import publicApi from "./axios/public";

export interface SignInResponse {
  token: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    isVerified: boolean;
    isOnboarded: boolean;
    isTermsAccepted: boolean;
    isPromotionalConsent: boolean;
    onboardingStatus:
      | "VERIFY_EMAIL"
      | "SELECT_PLAN"
      | "CREATE_AGENCY"
      | "CREATE_BRAND"
      | "COMPLETED";
    provider: string;
    providerId: string | null;
    createdAt: string;
    updatedAt: string;
    roles: string[];
    permissions: string[];
  };
}

interface SignInRequest {
  email: string;
  password: string;
}

interface SignUpRequest {
  email: string;
  password: string;
}

interface OAuthSignInRequest {
  email: string;
  provider: "GOOGLE" | "MICROSOFT";
  providerId: string;
  name: {
    givenName: string;
    familyName: string;
  };
}

export const authApi = {
  signIn: async (data: SignInRequest): Promise<SignInResponse> => {
    const response = await publicApi.post<SignInResponse>("/auth/signin", data);
    return response.data;
  },

  signUp: async (data: SignUpRequest): Promise<SignInResponse> => {
    const response = await publicApi.post<SignInResponse>("/auth/signup", data);
    return response.data;
  },

  oauthSignIn: async (data: OAuthSignInRequest): Promise<SignInResponse> => {
    const response = await publicApi.post<SignInResponse>("/auth/oauth", data);
    return response.data;
  },

  refreshToken: async (refreshToken: string): Promise<SignInResponse> => {
    const response = await publicApi.post<SignInResponse>("/auth/refresh", {
      refreshToken,
    });
    return response.data;
  },
};
