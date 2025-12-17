import { Response, NextFunction } from "express";
import { verifyToken, getTokenFromHeader } from "../services/jwt.service";
import { getUserById } from "../services/auth.service";
import { RequestWithUser } from "../types";
import { AppError } from "./errorHandler";

export const authenticate = async (
  req: RequestWithUser,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    const token = getTokenFromHeader(authHeader);

    if (!token) {
      const error = new Error("Authentication token is required") as AppError;
      error.statusCode = 401;
      error.code = "MISSING_TOKEN";
      throw error;
    }

    // Verify token
    let payload;
    try {
      payload = verifyToken(token);
    } catch (err) {
      const error = new Error(
        err instanceof Error ? err.message : "Invalid or expired token"
      ) as AppError;
      error.statusCode = 401;
      error.code = "INVALID_TOKEN";
      throw error;
    }

    // Fetch user from database
    const user = await getUserById(payload.userId);
    if (!user) {
      const error = new Error("User not found") as AppError;
      error.statusCode = 401;
      error.code = "USER_NOT_FOUND";
      throw error;
    }

    // Check if user is active
    if (user.status !== "active") {
      const error = new Error("Account is inactive") as AppError;
      error.statusCode = 403;
      error.code = "ACCOUNT_INACTIVE";
      throw error;
    }

    // Attach user to request
    req.user = user;

    next();
  } catch (error) {
    next(error);
  }
};

