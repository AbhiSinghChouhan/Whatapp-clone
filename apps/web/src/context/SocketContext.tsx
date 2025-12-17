"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { Socket } from "socket.io-client";
import { createSocketConnection, disconnectSocket, getSocket, isSocketConnected } from "@/lib/socket";
import { useAuth } from "./AuthContext";
import {
  MessageWithSender,
  MessageReadReceiptPayload,
  UserOnlinePayload,
  UserOfflinePayload,
  MessageNewPayload,
} from "@/types";

interface SocketContextType {
  socket: Socket | null;
  connected: boolean;
  joinChat: (chatId: string) => void;
  leaveChat: (chatId: string) => void;
  sendMessage: (chatId: string, content: string) => void;
  markMessageRead: (messageId: string, chatId: string) => void;
  onMessage: (callback: (payload: MessageNewPayload) => void) => void;
  onMessageRead: (callback: (payload: MessageReadReceiptPayload) => void) => void;
  onUserOnline: (callback: (payload: UserOnlinePayload) => void) => void;
  onUserOffline: (callback: (payload: UserOfflinePayload) => void) => void;
  offMessage: () => void;
  offMessageRead: () => void;
  offUserOnline: () => void;
  offUserOffline: () => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);

  // Initialize socket when authenticated
  useEffect(() => {
    if (isAuthenticated && token && !socket) {
      const newSocket = createSocketConnection(token);
      setSocket(newSocket);

      newSocket.on("connect", () => {
        console.log("✅ Socket connected");
        setConnected(true);
      });

      newSocket.on("disconnect", () => {
        console.log("⚠️ Socket disconnected");
        setConnected(false);
      });

      newSocket.on("connect_error", (error) => {
        console.error("❌ Socket connection error:", error);
        setConnected(false);
      });
    }

    // Cleanup on unmount or logout
    return () => {
      if (socket && !isAuthenticated) {
        disconnectSocket();
        setSocket(null);
        setConnected(false);
      }
    };
  }, [isAuthenticated, token, socket]);

  const joinChat = useCallback(
    (chatId: string) => {
      if (socket && connected) {
        socket.emit("join:chat", { chatId });
      }
    },
    [socket, connected]
  );

  const leaveChat = useCallback(
    (chatId: string) => {
      if (socket && connected) {
        socket.emit("leave:chat", { chatId });
      }
    },
    [socket, connected]
  );

  const sendMessage = useCallback(
    (chatId: string, content: string) => {
      if (socket && connected) {
        socket.emit("message:send", { chatId, content });
      }
    },
    [socket, connected]
  );

  const markMessageRead = useCallback(
    (messageId: string, chatId: string) => {
      if (socket && connected) {
        socket.emit("message:read", { messageId, chatId });
      }
    },
    [socket, connected]
  );

  const onMessage = useCallback(
    (callback: (payload: MessageNewPayload) => void) => {
      if (socket) {
        socket.off("message:new"); // Remove previous listener
        socket.on("message:new", callback);
      }
    },
    [socket]
  );

  const onMessageRead = useCallback(
    (callback: (payload: MessageReadReceiptPayload) => void) => {
      if (socket) {
        socket.off("message:read"); // Remove previous listener
        socket.on("message:read", callback);
      }
    },
    [socket]
  );

  const onUserOnline = useCallback(
    (callback: (payload: UserOnlinePayload) => void) => {
      if (socket) {
        socket.on("user:online", callback);
      }
    },
    [socket]
  );

  const onUserOffline = useCallback(
    (callback: (payload: UserOfflinePayload) => void) => {
      if (socket) {
        socket.on("user:offline", callback);
      }
    },
    [socket]
  );

  const offMessage = useCallback(() => {
    if (socket) {
      socket.off("message:new");
    }
  }, [socket]);

  const offMessageRead = useCallback(() => {
    if (socket) {
      socket.off("message:read");
    }
  }, [socket]);

  const offUserOnline = useCallback(() => {
    if (socket) {
      socket.off("user:online");
    }
  }, [socket]);

  const offUserOffline = useCallback(() => {
    if (socket) {
      socket.off("user:offline");
    }
  }, [socket]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        connected,
        joinChat,
        leaveChat,
        sendMessage,
        markMessageRead,
        onMessage,
        onMessageRead,
        onUserOnline,
        onUserOffline,
        offMessage,
        offMessageRead,
        offUserOnline,
        offUserOffline,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = (): SocketContextType => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error("useSocket must be used within a SocketProvider");
  }
  return context;
};

