import http from "http";
import { env } from "./config/env";
import { connectDatabase, disconnectDatabase } from "./config/database";
import { createApp } from "./app";
import { initializeSocketIO, closeSocketIO } from "./socket/socket.server";

const app = createApp();
const server = http.createServer(app);

const startServer = async (): Promise<void> => {
  try {
    // Validate environment variables (already done in import, but ensure it's loaded)
    console.log("✅ Environment variables validated");

    // Connect to MongoDB
    await connectDatabase();

    // Initialize Socket.io
    initializeSocketIO(server);

    // Start HTTP server
    server.listen(env.PORT, () => {
      console.log(`🚀 Server running on http://localhost:${env.PORT}`);
      console.log(`📦 Environment: ${env.NODE_ENV}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

const shutdown = async (signal: string): Promise<void> => {
  console.log(`\n⚠️  ${signal} received. Shutting down gracefully...`);

  server.close(async () => {
    console.log("✅ HTTP server closed");

    // Close Socket.io connections
    await closeSocketIO();

    await disconnectDatabase();

    console.log("✅ Shutdown complete");
    process.exit(0);
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    console.error("❌ Forced shutdown after timeout");
    process.exit(1);
  }, 10000);
};

// Handle graceful shutdown
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
  console.error("❌ Unhandled Rejection at:", promise, "reason:", reason);
  shutdown("UNHANDLED_REJECTION");
});

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  console.error("❌ Uncaught Exception:", error);
  shutdown("UNCAUGHT_EXCEPTION");
});

// Start the server
startServer().catch((error) => {
  console.error("❌ Fatal error during startup:", error);
  process.exit(1);
});

export { server };

