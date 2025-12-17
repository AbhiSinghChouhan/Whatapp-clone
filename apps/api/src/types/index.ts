import { Request } from "express";
import { IUser } from "../models/User";
import { IChat } from "../models/Chat";
import { IMessage, ReadReceipt } from "../models/Message";

export interface ApiResponse<T = unknown> {
  data?: T;
  message?: string;
  status: "success" | "error";
}

export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}

export interface HealthCheckResponse {
  status: "ok" | "error";
  timestamp: string;
  uptime: number;
  database: "connected" | "disconnected";
}

// Auth types
export type User = Omit<IUser, "password"> & {
  _id: string;
};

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

// Extend Express Request to include user
export interface RequestWithUser extends Request {
  user?: User;
}

// Chat types
export type Chat = Omit<IChat, "participants"> & {
  _id: string;
  participants: string[];
  lastMessage?: string;
};

export interface ChatWithParticipants extends Omit<Chat, "participants"> {
  participants: User[];
  lastMessage?: MessageWithSender;
}

// Message types
export type Message = Omit<IMessage, "sender" | "chatId" | "readBy"> & {
  _id: string;
  sender: string;
  chatId: string;
  readBy: ReadReceipt[];
};

export interface MessageWithSender extends Omit<Message, "sender"> {
  sender: User;
}

// Re-export ReadReceipt for convenience
export type { ReadReceipt };

// Socket.io types
export interface SocketData {
  user: User;
  userId: string;
}

// Client to Server Events
export interface SocketEvents {
  "join:chat": (payload: JoinChatPayload) => void;
  "leave:chat": (payload: LeaveChatPayload) => void;
  "message:send": (payload: MessageSendPayload) => void;
  "message:read": (payload: MessageReadPayload) => void;
}

// Server to Client Events
export interface ServerEvents {
  "message:new": (payload: MessageNewPayload) => void;
  "message:read": (payload: MessageReadReceiptPayload) => void;
  "user:online": (payload: UserOnlinePayload) => void;
  "user:offline": (payload: UserOfflinePayload) => void;
  error: (payload: SocketErrorPayload) => void;
}

// Event Payloads
export interface JoinChatPayload {
  chatId: string;
}

export interface LeaveChatPayload {
  chatId: string;
}

export interface MessageSendPayload {
  chatId: string;
  content: string;
}

export interface MessageReadPayload {
  messageId: string;
  chatId: string;
}

export interface MessageNewPayload {
  message: MessageWithSender;
  chatId: string;
}

export interface MessageReadReceiptPayload {
  messageId: string;
  readBy: {
    userId: string;
    readAt: Date;
  };
  chatId: string;
}

export interface UserOnlinePayload {
  userId: string;
  chatId: string;
}

export interface UserOfflinePayload {
  userId: string;
  chatId: string;
}

export interface SocketErrorPayload {
  message: string;
  code: string;
}

