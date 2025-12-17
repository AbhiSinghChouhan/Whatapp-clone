import { Response, NextFunction } from "express";
import { RequestWithUser } from "../types";
import { getUserChats, findOrCreateChat, getChatMessages as getChatMessagesService } from "../services/chat.service";
import { AppError } from "../middleware/errorHandler";

export const getChats = async (
  req: RequestWithUser,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      const error = new Error("User not authenticated") as AppError;
      error.statusCode = 401;
      error.code = "NOT_AUTHENTICATED";
      throw error;
    }

    const chats = await getUserChats(req.user._id);
    res.json({
      status: "success",
      data: chats,
    });
  } catch (error) {
    next(error);
  }
};

export const createOrGetChat = async (
  req: RequestWithUser,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      const error = new Error("User not authenticated") as AppError;
      error.statusCode = 401;
      error.code = "NOT_AUTHENTICATED";
      throw error;
    }

    const { userId } = req.body;

    if (!userId) {
      const error = new Error("userId is required") as AppError;
      error.statusCode = 400;
      error.code = "MISSING_USER_ID";
      throw error;
    }

    const chat = await findOrCreateChat(req.user._id, userId);
    res.json({
      status: "success",
      data: chat,
    });
  } catch (error) {
    next(error);
  }
};

export const getChatMessages = async (
  req: RequestWithUser,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      const error = new Error("User not authenticated") as AppError;
      error.statusCode = 401;
      error.code = "NOT_AUTHENTICATED";
      throw error;
    }

    const { chatId } = req.params;
    const limit = parseInt(req.query.limit as string) || 50;
    const before = req.query.before as string | undefined;

    const messages = await getChatMessagesService(chatId, req.user._id, limit, before);
    res.json({
      status: "success",
      data: messages,
    });
  } catch (error) {
    next(error);
  }
};

