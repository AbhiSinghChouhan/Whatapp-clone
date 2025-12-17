import { Message } from "../models/Message";
import { Chat } from "../models/Chat";
import { MessageWithSender } from "../types";
import { AppError } from "../middleware/errorHandler";
import { User } from "../models/User";

export const createMessage = async (
  senderId: string,
  chatId: string,
  content: string
): Promise<MessageWithSender> => {
  // Validate chat exists and sender is participant
  const chat = await Chat.findById(chatId);
  if (!chat) {
    const error = new Error("Chat not found") as AppError;
    error.statusCode = 404;
    error.code = "CHAT_NOT_FOUND";
    throw error;
  }

  // Check if sender is a participant
  const isParticipant = chat.participants.some(
    (p) => p.toString() === senderId
  );
  if (!isParticipant) {
    const error = new Error("User is not a participant of this chat") as AppError;
    error.statusCode = 403;
    error.code = "NOT_PARTICIPANT";
    throw error;
  }

  // Create message
  const message = await Message.create({
    sender: senderId,
    chatId,
    content: content.trim(),
  });

  // Populate sender information
  await message.populate("sender", "phone name status");

  // Convert to MessageWithSender type
  const sender = await User.findById(senderId);
  if (!sender) {
    const error = new Error("Sender not found") as AppError;
    error.statusCode = 404;
    error.code = "SENDER_NOT_FOUND";
    throw error;
  }

  const messageObj = message.toObject();
  const { password, ...senderWithoutPassword } = sender.toObject();

  const messageWithSender: MessageWithSender = {
    _id: messageObj._id.toString(),
    sender: {
      ...senderWithoutPassword,
      _id: sender._id.toString(),
    } as any,
    chatId: messageObj.chatId.toString(),
    content: messageObj.content,
    readBy: messageObj.readBy.map((r) => ({
      userId: r.userId.toString(),
      readAt: r.readAt,
    })),
    createdAt: messageObj.createdAt,
    updatedAt: messageObj.updatedAt,
  };

  return messageWithSender;
};

export const markMessageAsRead = async (
  messageId: string,
  userId: string,
  chatId: string
): Promise<{ messageId: string; readBy: { userId: string; readAt: Date } }> => {
  // Find message
  const message = await Message.findById(messageId);
  if (!message) {
    const error = new Error("Message not found") as AppError;
    error.statusCode = 404;
    error.code = "MESSAGE_NOT_FOUND";
    throw error;
  }

  // Verify message belongs to chat
  if (message.chatId.toString() !== chatId) {
    const error = new Error("Message does not belong to this chat") as AppError;
    error.statusCode = 400;
    error.code = "INVALID_CHAT";
    throw error;
  }

  // Verify user is chat participant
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

  // Mark as read if not already read
  if (!message.isReadBy(userId)) {
    message.markAsRead(userId);
    await message.save();
  }

  // Get the read receipt for this user
  const readReceipt = message.readBy.find(
    (r) => r.userId.toString() === userId
  );

  if (!readReceipt) {
    const error = new Error("Failed to mark message as read") as AppError;
    error.statusCode = 500;
    error.code = "READ_RECEIPT_ERROR";
    throw error;
  }

  return {
    messageId: message._id.toString(),
    readBy: {
      userId: readReceipt.userId.toString(),
      readAt: readReceipt.readAt,
    },
  };
};

