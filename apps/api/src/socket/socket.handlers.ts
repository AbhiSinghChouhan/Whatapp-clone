import { Server as SocketIOServer } from "socket.io";
import { Socket } from "socket.io";
import { socketAuthMiddleware } from "./socket.middleware";
import { createMessage, markMessageAsRead } from "../services/message.service";
import { Chat } from "../models/Chat";
import {
  SocketData,
  SocketEvents,
  ServerEvents,
  JoinChatPayload,
  LeaveChatPayload,
  MessageSendPayload,
  MessageReadPayload,
} from "../types";

// Track online users: Map<userId, Set<socketId>>
const onlineUsers = new Map<string, Set<string>>();

// Track user's active chats: Map<userId, Set<chatId>>
const userActiveChats = new Map<string, Set<string>>();

export const setupSocketHandlers = (io: SocketIOServer): void => {
  // Apply authentication middleware
  io.use(socketAuthMiddleware);

  io.on("connection", (socket: Socket<SocketEvents, ServerEvents, {}, SocketData>) => {
    const user = socket.data.user;
    const userId = socket.data.userId;

    if (!user || !userId) {
      socket.disconnect();
      return;
    }

    console.log(`✅ User ${user.name || user.phone} (${userId}) connected`);

    // Track online user
    if (!onlineUsers.has(userId)) {
      onlineUsers.set(userId, new Set());
    }
    onlineUsers.get(userId)!.add(socket.id);

    // Get user's chats and notify participants
    Chat.find({ participants: userId })
      .then((chats) => {
        chats.forEach((chat) => {
          const chatId = chat._id.toString();
          const roomName = `chat:${chatId}`;

          // Track user's active chats
          if (!userActiveChats.has(userId)) {
            userActiveChats.set(userId, new Set());
          }
          userActiveChats.get(userId)!.add(chatId);

          // Join the chat room
          socket.join(roomName);

          // Notify other participants that user is online
          socket.to(roomName).emit("user:online", {
            userId,
            chatId,
          });
        });
      })
      .catch((error) => {
        console.error("Error fetching user chats:", error);
      });

    // Handle joining a chat room
    socket.on("join:chat", async (payload: JoinChatPayload) => {
      try {
        const { chatId } = payload;

        // Validate chat exists and user is participant
        const chat = await Chat.findById(chatId);
        if (!chat) {
          socket.emit("error", {
            message: "Chat not found",
            code: "CHAT_NOT_FOUND",
          });
          return;
        }

        const isParticipant = chat.participants.some(
          (p) => p.toString() === userId
        );
        if (!isParticipant) {
          socket.emit("error", {
            message: "You are not a participant of this chat",
            code: "NOT_PARTICIPANT",
          });
          return;
        }

        const roomName = `chat:${chatId}`;
        socket.join(roomName);

        // Track user's active chats
        if (!userActiveChats.has(userId)) {
          userActiveChats.set(userId, new Set());
        }
        userActiveChats.get(userId)!.add(chatId);

        console.log(`✅ User ${userId} joined chat ${chatId}`);
      } catch (error) {
        socket.emit("error", {
          message: error instanceof Error ? error.message : "Failed to join chat",
          code: "JOIN_CHAT_ERROR",
        });
      }
    });

    // Handle leaving a chat room
    socket.on("leave:chat", async (payload: LeaveChatPayload) => {
      try {
        const { chatId } = payload;
        const roomName = `chat:${chatId}`;
        socket.leave(roomName);

        // Remove from user's active chats
        if (userActiveChats.has(userId)) {
          userActiveChats.get(userId)!.delete(chatId);
        }

        console.log(`✅ User ${userId} left chat ${chatId}`);
      } catch (error) {
        socket.emit("error", {
          message: error instanceof Error ? error.message : "Failed to leave chat",
          code: "LEAVE_CHAT_ERROR",
        });
      }
    });

    // Handle sending a message
    socket.on("message:send", async (payload: MessageSendPayload) => {
      try {
        const { chatId, content } = payload;

        // Validate content
        if (!content || !content.trim()) {
          socket.emit("error", {
            message: "Message content is required",
            code: "INVALID_MESSAGE",
          });
          return;
        }

        // Create message
        const message = await createMessage(userId, chatId, content);

        // Broadcast to chat room (excluding sender)
        const roomName = `chat:${chatId}`;
        socket.to(roomName).emit("message:new", {
          message,
          chatId,
        });

        // Also emit to sender (for confirmation)
        socket.emit("message:new", {
          message,
          chatId,
        });

        console.log(`✅ Message sent in chat ${chatId} by user ${userId}`);
      } catch (error) {
        socket.emit("error", {
          message: error instanceof Error ? error.message : "Failed to send message",
          code: "SEND_MESSAGE_ERROR",
        });
      }
    });

    // Handle marking message as read
    socket.on("message:read", async (payload: MessageReadPayload) => {
      try {
        const { messageId, chatId } = payload;

        // Mark message as read
        const readReceipt = await markMessageAsRead(messageId, userId, chatId);

        // Broadcast read receipt to chat room
        const roomName = `chat:${chatId}`;
        io.to(roomName).emit("message:read", {
          messageId: readReceipt.messageId,
          readBy: readReceipt.readBy,
          chatId,
        });

        console.log(`✅ Message ${messageId} marked as read by user ${userId}`);
      } catch (error) {
        socket.emit("error", {
          message: error instanceof Error ? error.message : "Failed to mark message as read",
          code: "MARK_READ_ERROR",
        });
      }
    });

    // Handle disconnect
    socket.on("disconnect", () => {
      console.log(`⚠️  User ${userId} disconnected`);

      // Remove socket from online users
      if (onlineUsers.has(userId)) {
        onlineUsers.get(userId)!.delete(socket.id);
        // If no more sockets for this user, remove from online users
        if (onlineUsers.get(userId)!.size === 0) {
          onlineUsers.delete(userId);

          // Notify chat participants that user is offline
          if (userActiveChats.has(userId)) {
            const chats = userActiveChats.get(userId)!;
            chats.forEach((chatId) => {
              const roomName = `chat:${chatId}`;
              io.to(roomName).emit("user:offline", {
                userId,
                chatId,
              });
            });
            userActiveChats.delete(userId);
          }
        }
      }
    });
  });
};

