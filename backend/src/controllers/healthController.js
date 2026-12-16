import mongoose from "mongoose";
import { isDbConnected } from "../config/db.js";

const DB_STATES = ["disconnected", "connected", "connecting", "disconnecting"];

/**
 * GET /api/health
 * Liveness/readiness probe. Returns 200 when the API and database are up,
 * 503 when the API is running but the database is unreachable.
 */
export function getHealth(req, res) {
  const connected = isDbConnected();
  const dbState =
    DB_STATES[mongoose.connection.readyState] || "unknown";

  return res.status(connected ? 200 : 503).json({
    success: connected,
    status: connected ? "ok" : "degraded",
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    version: process.env.APP_VERSION || "1.0.0",
    db: {
      status: dbState,
      connected,
    },
  });
}
