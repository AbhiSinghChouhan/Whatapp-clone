// Re-export types that match backend API responses
export interface User {
  _id: string;
  phone: string;
  name?: string;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

export interface Chat {
  _id: string;
  participants: string[];
  lastMessage?: string;
  lastMessageAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatWithParticipants extends Omit<Chat, "participants"> {
  participants: User[];
  lastMessage?: MessageWithSender;
}

export interface Message {
  _id: string;
  sender: string;
  chatId: string;
  content: string;
  readBy: ReadReceipt[];
  createdAt: string;
  updatedAt: string;
}

export interface MessageWithSender extends Omit<Message, "sender"> {
  sender: User;
}

export interface ReadReceipt {
  userId: string;
  readAt: string;
}

// API Response types
export interface ApiResponse<T = unknown> {
  status: "success" | "error";
  data?: T;
  message?: string;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}

// Auth types
export interface SignupRequest {
  phone: string;
  password: string;
  name?: string;
}

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Form types
export interface LoginFormData {
  phone: string;
  password: string;
}

export interface SignupFormData {
  phone: string;
  password: string;
  name?: string;
}

