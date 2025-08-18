import React, { useEffect, useState } from "react";
import type { IAuthResponse } from "../types/auth";
import { AuthContext, type AuthContextType } from "./AuthContext.ts";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AuthContextType["user"] | null>(null);
  const [token, setToken] = useState<AuthContextType["token"] | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem("accessToken");
    const storedUser = localStorage.getItem("user");

    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setToken(storedToken);
        setUser(parsedUser);
      } catch (error) {
        console.error("Error parsing stored user data:", error);
        logout();
      }
    }
    setIsLoading(false);
  }, []);

  const login = (authData: IAuthResponse) => {
    const { accessToken, refreshToken, user: userEmail } = authData;

    // Create user object from email (server only returns email)
    const userObj = {
      id: "", // Will be populated from token if needed
      email: userEmail,
      role: "admin", // Default role, can be extracted from JWT if needed
    };

    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    localStorage.setItem("user", JSON.stringify(userObj));

    setToken(accessToken);
    setUser(userObj);
  };

  const logout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    logout,
    isAuthenticated: !!token && !!user,
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
