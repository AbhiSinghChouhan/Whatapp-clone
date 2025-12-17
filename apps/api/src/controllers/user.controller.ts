import { Response, NextFunction } from "express";
import { RequestWithUser } from "../types";
import { User } from "../models/User";
import { AppError } from "../middleware/errorHandler";

export const getAllUsers = async (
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

    // Get all users except current user
    const users = await User.find({
      _id: { $ne: req.user._id },
      status: "active",
    })
      .select("-password")
      .sort({ name: 1, phone: 1 })
      .lean();

    // Transform to User format
    const usersList = users.map((user: any) => ({
      _id: user._id.toString(),
      phone: user.phone,
      name: user.name,
      status: user.status,
      createdAt: user.createdAt?.toISOString() || new Date().toISOString(),
      updatedAt: user.updatedAt?.toISOString() || new Date().toISOString(),
    }));

    res.json({
      status: "success",
      data: usersList,
    });
  } catch (error) {
    next(error);
  }
};

export const searchUsers = async (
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

    const query = req.query.q as string;

    if (!query || query.trim().length === 0) {
      // If no query, return all users (same as getAllUsers)
      return getAllUsers(req, res, next);
    }

    const searchTerm = query.trim();

    // Search by name or phone
    const users = await User.find({
      _id: { $ne: req.user._id },
      status: "active",
      $or: [
        { name: { $regex: searchTerm, $options: "i" } },
        { phone: { $regex: searchTerm, $options: "i" } },
      ],
    })
      .select("-password")
      .sort({ name: 1, phone: 1 })
      .lean();

    // Transform to User format
    const usersList = users.map((user: any) => ({
      _id: user._id.toString(),
      phone: user.phone,
      name: user.name,
      status: user.status,
      createdAt: user.createdAt?.toISOString() || new Date().toISOString(),
      updatedAt: user.updatedAt?.toISOString() || new Date().toISOString(),
    }));

    res.json({
      status: "success",
      data: usersList,
    });
  } catch (error) {
    next(error);
  }
};

