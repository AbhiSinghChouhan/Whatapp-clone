"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { User, SignupRequest, LoginRequest, AuthResponse } from "@/types";
import { authApi } from "@/lib/api";
import { apiClient } from "@/lib/api";

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (data: LoginRequest) => Promise<void>;
  signup: (data: SignupRequest) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = "whatsapp_token";
const USER_KEY = "whatsapp_user";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Load user and token from localStorage on mount
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      const storedUser = localStorage.getItem(USER_KEY);

      if (storedToken && storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          setToken(storedToken);
          setUser(parsedUser);
          apiClient.setToken(storedToken);
        } catch (error) {
          console.error("Error parsing stored user:", error);
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_KEY);
        }
      }
    } catch (error) {
      // localStorage might not be available (SSR, private mode, etc.)
      console.error("Error accessing localStorage:", error);
    } finally {
      // Always set loading to false, even if there was an error
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (data: LoginRequest): Promise<void> => {
    try {
      const response: AuthResponse = await authApi.login(data);
      setUser(response.user);
      setToken(response.token);
      apiClient.setToken(response.token);
      localStorage.setItem(TOKEN_KEY, response.token);
      localStorage.setItem(USER_KEY, JSON.stringify(response.user));
    } catch (error) {
      throw error;
    }
  }, []);

  const signup = useCallback(async (data: SignupRequest): Promise<void> => {
    try {
      const response: AuthResponse = await authApi.signup(data);
      setUser(response.user);
      setToken(response.token);
      apiClient.setToken(response.token);
      localStorage.setItem(TOKEN_KEY, response.token);
      localStorage.setItem(USER_KEY, JSON.stringify(response.user));
    } catch (error) {
      throw error;
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    apiClient.setToken(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }, []);

  const isAuthenticated = !!user && !!token;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        signup,
        logout,
        isAuthenticated,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

