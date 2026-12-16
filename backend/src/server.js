import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import { connectDB, disconnectDB, isDbConnected } from "./config/db.js";

const PORT = Number(process.env.PORT || 5000);
const HOST = process.env.HOST || "0.0.0.0";
const DB_REQUIRED = process.env.DB_REQUIRED !== "false";
const RECONNECT_INTERVAL_MS = Number(process.env.DB_RECONNECT_INTERVAL_MS || 10000);

let server;
let reconnectTimer = null;

function scheduleReconnect() {
  if (reconnectTimer || isDbConnected()) return;
  reconnectTimer = setInterval(async () => {
    if (isDbConnected()) {
      clearInterval(reconnectTimer);
      reconnectTimer = null;
      return;
    }
    try {
      await connectDB(process.env.MONGO_URI, { retries: 1, retryDelayMs: 0 });
      clearInterval(reconnectTimer);
      reconnectTimer = null;
    } catch (error) {
      console.warn(`⚠️ MongoDB reconnect failed: ${error.message}`);
    }
  }, RECONNECT_INTERVAL_MS);
  reconnectTimer.unref?.();
}

async function start() {
  try {
    await connectDB(process.env.MONGO_URI, {
      retries: Number(process.env.DB_CONNECT_RETRIES || 5),
      retryDelayMs: Number(process.env.DB_CONNECT_RETRY_DELAY_MS || 3000),
    });
  } catch (error) {
    if (DB_REQUIRED) {
      console.error("❌ Could not connect to MongoDB and DB_REQUIRED=true. Exiting.", error.message);
      process.exit(1);
    }
    console.warn(
      "⚠️ Starting in degraded mode without a database connection. " +
        "Endpoints that need MongoDB will return 503 until it recovers."
    );
    scheduleReconnect();
  }

  server = app.listen(PORT, HOST, () => {
    console.log(`✅ Server running on http://${HOST}:${PORT} (${process.env.NODE_ENV || "development"})`);
    console.log(`   Health probe: http://${HOST}:${PORT}/api/health`);
    if (!isDbConnected()) scheduleReconnect();
  });
}

// ---------------------------------------------------------------------------
// Graceful shutdown
// ---------------------------------------------------------------------------
async function shutdown(signal) {
  console.log(`\n${signal} received. Shutting down gracefully...`);

  if (reconnectTimer) clearInterval(reconnectTimer);

  const forceExit = setTimeout(() => {
    console.error("Forced shutdown after timeout");
    process.exit(1);
  }, 10000);
  forceExit.unref?.();

  try {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
      console.log("HTTP server closed");
    }
    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error("Error during shutdown:", error);
    process.exit(1);
  }
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
  shutdown("uncaughtException");
});

start();
