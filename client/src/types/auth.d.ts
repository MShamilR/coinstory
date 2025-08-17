export interface IAuthRequest {
  email: string;
  password: string;
}

export interface IAuthResponse {
  user: string;
  accessToken: string;
  refreshToken: string;
}
