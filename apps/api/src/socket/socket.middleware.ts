import { Socket } from "socket.io";
import { ExtendedError } from "socket.io/dist/namespace";
import { getTokenFromHeader, verifyToken } from "../services/jwt.service";
import { getUserById } from "../services/auth.service";
import { SocketData } from "../types";

export const socketAuthMiddleware = async (
  socket: Socket,
  next: (err?: ExtendedError) => void
): Promise<void> => {
  try {
    // Extract token from handshake auth (recommended) or query parameter
    const token =
      (socket.handshake.auth?.token as string) ||
      (socket.handshake.query?.token as string);

    if (!token) {
      return next(new Error("Authentication token is required") as ExtendedError);
    }

    // Verify token
    let payload;
    try {
      payload = verifyToken(token);
    } catch (error) {
      return next(
        new Error(
          error instanceof Error ? error.message : "Invalid or expired token"
        ) as ExtendedError
      );
    }

    // Fetch user from database
    const user = await getUserById(payload.userId);
    if (!user) {
      return next(new Error("User not found") as ExtendedError);
    }

    // Check if user is active
    if (user.status !== "active") {
      return next(new Error("Account is inactive") as ExtendedError);
    }

    // Attach user to socket data
    socket.data = {
      user,
      userId: user._id,
    } as SocketData;

    next();
  } catch (error) {
    next(
      new Error(
        error instanceof Error ? error.message : "Authentication failed"
      ) as ExtendedError
    );
  }
};

