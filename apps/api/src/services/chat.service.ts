import { Chat } from "../models/Chat";
import { Message } from "../models/Message";
import { User } from "../models/User";
import { ChatWithParticipants } from "../types";
import { AppError } from "../middleware/errorHandler";

export const getUserChats = async (userId: string): Promise<ChatWithParticipants[]> => {
  // Find all chats where user is a participant
  const chats = await Chat.find({
    participants: userId,
  })
    .populate("participants", "phone name status")
    .populate({
      path: "lastMessage",
      populate: {
        path: "sender",
        select: "phone name status",
      },
    })
    .sort({ lastMessageAt: -1, updatedAt: -1 })
    .lean();

  // Transform to ChatWithParticipants format
  const chatsWithParticipants: ChatWithParticipants[] = chats.map((chat) => {
    const chatObj = chat as any;
    const participants = chatObj.participants.map((p: any) => ({
      _id: p._id.toString(),
      phone: p.phone,
      name: p.name,
      status: p.status,
      createdAt: p.createdAt?.toISOString() || new Date().toISOString(),
      updatedAt: p.updatedAt?.toISOString() || new Date().toISOString(),
    }));

    let lastMessage = undefined;
    if (chatObj.lastMessage) {
      const msg = chatObj.lastMessage;
      lastMessage = {
        _id: msg._id.toString(),
        sender: {
          _id: msg.sender._id.toString(),
          phone: msg.sender.phone,
          name: msg.sender.name,
          status: msg.sender.status,
          createdAt: msg.sender.createdAt?.toISOString() || new Date().toISOString(),
          updatedAt: msg.sender.updatedAt?.toISOString() || new Date().toISOString(),
        },
        chatId: msg.chatId.toString(),
        content: msg.content,
        readBy: msg.readBy.map((r: any) => ({
          userId: r.userId.toString(),
          readAt: r.readAt.toISOString(),
        })),
        createdAt: msg.createdAt.toISOString(),
        updatedAt: msg.updatedAt.toISOString(),
      };
    }

    return {
      _id: chatObj._id.toString(),
      participants,
      lastMessage,
      lastMessageAt: chatObj.lastMessageAt?.toISOString(),
      createdAt: chatObj.createdAt.toISOString(),
      updatedAt: chatObj.updatedAt.toISOString(),
    };
  });

  return chatsWithParticipants;
};

export const findOrCreateChat = async (
  userId1: string,
  userId2: string
): Promise<ChatWithParticipants> => {
  // Validate both users exist
  const [user1, user2] = await Promise.all([
    User.findById(userId1),
    User.findById(userId2),
  ]);

  if (!user1 || !user2) {
    const error = new Error("One or both users not found") as AppError;
    error.statusCode = 404;
    error.code = "USER_NOT_FOUND";
    throw error;
  }

  if (userId1 === userId2) {
    const error = new Error("Cannot create chat with yourself") as AppError;
    error.statusCode = 400;
    error.code = "INVALID_CHAT";
    throw error;
  }

  // Find or create chat
  const chat = await Chat.findOrCreateChat(userId1, userId2);

  // Populate and return
  const populatedChat = await Chat.findById(chat._id)
    .populate("participants", "phone name status")
    .populate({
      path: "lastMessage",
      populate: {
        path: "sender",
        select: "phone name status",
      },
    })
    .lean();

  if (!populatedChat) {
    const error = new Error("Failed to create chat") as AppError;
    error.statusCode = 500;
    error.code = "CHAT_CREATION_ERROR";
    throw error;
  }

  const chatObj = populatedChat as any;
  const participants = chatObj.participants.map((p: any) => ({
    _id: p._id.toString(),
    phone: p.phone,
    name: p.name,
    status: p.status,
    createdAt: p.createdAt?.toISOString() || new Date().toISOString(),
    updatedAt: p.updatedAt?.toISOString() || new Date().toISOString(),
  }));

  let lastMessage = undefined;
  if (chatObj.lastMessage) {
    const msg = chatObj.lastMessage;
    lastMessage = {
      _id: msg._id.toString(),
      sender: {
        _id: msg.sender._id.toString(),
        phone: msg.sender.phone,
        name: msg.sender.name,
        status: msg.sender.status,
        createdAt: msg.sender.createdAt?.toISOString() || new Date().toISOString(),
        updatedAt: msg.sender.updatedAt?.toISOString() || new Date().toISOString(),
      },
      chatId: msg.chatId.toString(),
      content: msg.content,
      readBy: msg.readBy.map((r: any) => ({
        userId: r.userId.toString(),
        readAt: r.readAt.toISOString(),
      })),
      createdAt: msg.createdAt.toISOString(),
      updatedAt: msg.updatedAt.toISOString(),
    };
  }

  return {
    _id: chatObj._id.toString(),
    participants,
    lastMessage,
    lastMessageAt: chatObj.lastMessageAt?.toISOString(),
    createdAt: chatObj.createdAt.toISOString(),
    updatedAt: chatObj.updatedAt.toISOString(),
  };
};

export const getChatMessages = async (
  chatId: string,
  userId: string,
  limit: number = 50,
  before?: string
): Promise<any[]> => {
  // Verify chat exists and user is participant
  const chat = await Chat.findById(chatId);
  if (!chat) {
    const error = new Error("Chat not found") as AppError;
    error.statusCode = 404;
    error.code = "CHAT_NOT_FOUND";
    throw error;
  }

  const isParticipant = chat.participants.some((p) => p.toString() === userId);
  if (!isParticipant) {
    const error = new Error("User is not a participant of this chat") as AppError;
    error.statusCode = 403;
    error.code = "NOT_PARTICIPANT";
    throw error;
  }

  // Build query
  const query: any = { chatId };
  if (before) {
    query._id = { $lt: before };
  }

  // Fetch messages
  const messages = await Message.find(query)
    .populate("sender", "phone name status")
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  // Transform to MessageWithSender format
  const messagesWithSender = messages.map((msg: any) => ({
    _id: msg._id.toString(),
    sender: {
      _id: msg.sender._id.toString(),
      phone: msg.sender.phone,
      name: msg.sender.name,
      status: msg.sender.status,
      createdAt: msg.sender.createdAt?.toISOString() || new Date().toISOString(),
      updatedAt: msg.sender.updatedAt?.toISOString() || new Date().toISOString(),
    },
    chatId: msg.chatId.toString(),
    content: msg.content,
    readBy: msg.readBy.map((r: any) => ({
      userId: r.userId.toString(),
      readAt: r.readAt.toISOString(),
    })),
    createdAt: msg.createdAt.toISOString(),
    updatedAt: msg.updatedAt.toISOString(),
  }));

  // Reverse to get chronological order (oldest first)
  return messagesWithSender.reverse();
};

