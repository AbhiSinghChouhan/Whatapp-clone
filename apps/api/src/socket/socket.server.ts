import { Server as HTTPServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import { env } from "../config/env";
import { setupSocketHandlers } from "./socket.handlers";

let io: SocketIOServer | null = null;

export const initializeSocketIO = (httpServer: HTTPServer): SocketIOServer => {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: env.CORS_ORIGIN || "*",
      credentials: true,
      methods: ["GET", "POST"],
    },
    path: "/socket.io/",
  });

  // Set up event handlers
  setupSocketHandlers(io);

  console.log("✅ Socket.io server initialized");

  return io;
};

export const getIO = (): SocketIOServer => {
  if (!io) {
    throw new Error("Socket.io not initialized. Call initializeSocketIO first.");
  }
  return io;
};

export const closeSocketIO = (): Promise<void> => {
  return new Promise((resolve) => {
    if (io) {
      io.close(() => {
        console.log("✅ Socket.io server closed");
        io = null;
        resolve();
      });
    } else {
      resolve();
    }
  });
};

