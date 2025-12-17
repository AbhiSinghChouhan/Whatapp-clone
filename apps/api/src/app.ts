import express, { Express } from "express";
import helmet from "helmet";
import cors from "cors";
import { env } from "./config/env";
import { logger } from "./middleware/logger";
import { errorHandler } from "./middleware/errorHandler";
import { notFound } from "./middleware/notFound";
import healthRoutes from "./routes/health";
import authRoutes from "./routes/auth";
import chatRoutes from "./routes/chats";
import userRoutes from "./routes/users";

export const createApp = (): Express => {
  const app = express();

  // Security middleware
  app.use(helmet());

  // CORS configuration
  const corsOptions: cors.CorsOptions = {
    origin: env.CORS_ORIGIN || "*",
    credentials: true,
  };
  app.use(cors(corsOptions));

  // Body parsing middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Request logging
  app.use(logger);

  // Routes
  app.use("/api/health", healthRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/chats", chatRoutes);
  app.use("/api/users", userRoutes);

  // 404 handler (must be after all routes)
  app.use(notFound);

  // Error handler (must be last)
  app.use(errorHandler);

  return app;
};

