import axios, { AxiosInstance, AxiosError } from "axios";
import { ApiResponse, ApiError, SignupRequest, LoginRequest, AuthResponse, User, Chat, ChatWithParticipants, Message, MessageWithSender } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: `${API_URL}/api`,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }

  // Set authorization token
  setToken(token: string | null): void {
    if (token) {
      this.client.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete this.client.defaults.headers.common["Authorization"];
    }
  }

  // Generic request method
  private async request<T>(
    method: "get" | "post" | "put" | "delete",
    url: string,
    data?: unknown
  ): Promise<T> {
    try {
      const response = await this.client.request<ApiResponse<T>>({
        method,
        url,
        data,
      });

      if (response.data.status === "error") {
        throw new Error(response.data.message || "API request failed");
      }

      return response.data.data as T;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<{ error: ApiError }>;
        if (axiosError.response?.data?.error) {
          throw new Error(axiosError.response.data.error.message);
        }
        throw new Error(axiosError.message || "API request failed");
      }
      throw error;
    }
  }

  async get<T>(url: string): Promise<T> {
    return this.request<T>("get", url);
  }

  async post<T>(url: string, data?: unknown): Promise<T> {
    return this.request<T>("post", url, data);
  }

  async put<T>(url: string, data?: unknown): Promise<T> {
    return this.request<T>("put", url, data);
  }

  async delete<T>(url: string): Promise<T> {
    return this.request<T>("delete", url);
  }
}

// Create singleton instance
const apiClient = new ApiClient();

// Auth API
export const authApi = {
  signup: async (data: SignupRequest): Promise<AuthResponse> => {
    return apiClient.post<AuthResponse>("/auth/signup", data);
  },
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    return apiClient.post<AuthResponse>("/auth/login", data);
  },
};

// Chat API
export const chatApi = {
  getChats: async (): Promise<ChatWithParticipants[]> => {
    return apiClient.get<ChatWithParticipants[]>("/chats");
  },
  createChat: async (userId: string): Promise<ChatWithParticipants> => {
    return apiClient.post<ChatWithParticipants>("/chats", { userId });
  },
  getMessages: async (chatId: string, limit?: number, before?: string): Promise<MessageWithSender[]> => {
    const params = new URLSearchParams();
    if (limit) params.append("limit", limit.toString());
    if (before) params.append("before", before);
    const query = params.toString();
    return apiClient.get<MessageWithSender[]>(`/chats/${chatId}/messages${query ? `?${query}` : ""}`);
  },
};

// User API
export const userApi = {
  getAllUsers: async (): Promise<User[]> => {
    return apiClient.get<User[]>("/users");
  },
  searchUsers: async (query: string): Promise<User[]> => {
    return apiClient.get<User[]>(`/users/search?q=${encodeURIComponent(query)}`);
  },
};

// Message API
export const messageApi = {
  getMessages: async (chatId: string, limit?: number, before?: string): Promise<MessageWithSender[]> => {
    return chatApi.getMessages(chatId, limit, before);
  },
};

// Export API client instance for token management
export { apiClient };

