import path from "path";
import fs from "fs";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";
import rateLimit from "express-rate-limit";

import projectRoutes from "./routes/projectRoutes.js";
import modelRoutes from "./routes/modelRoutes.js";
import estimateRoutes from "./routes/estimateRoutes.js";
import maintenanceRoutes from "./routes/maintenanceRoutes.js";

import { getHealth } from "./controllers/healthController.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

// ---------------------------------------------------------------------------
// Baseline hardening
// ---------------------------------------------------------------------------
// Express "trust proxy": number (hop count), IP/CIDR string, or "false".
const trustProxyEnv = process.env.TRUST_PROXY;
if (trustProxyEnv === "false") {
  app.set("trust proxy", false);
} else if (trustProxyEnv && Number.isInteger(Number(trustProxyEnv))) {
  app.set("trust proxy", Number(trustProxyEnv));
} else if (trustProxyEnv) {
  app.set("trust proxy", trustProxyEnv);
} else {
  app.set("trust proxy", 1);
}
app.disable("x-powered-by");

app.use(
  helmet({
    // The 3D model files are streamed cross-origin when the API is hosted
    // separately from the frontend, so allow cross-origin resource loading.
    crossOriginResourcePolicy: { policy: "cross-origin" },
    // Keep CSP off: the SPA and model viewer are served from multiple setups.
    contentSecurityPolicy: false,
  })
);
app.use(compression());

const corsOrigins = (process.env.CORS_ORIGIN ?? "*")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors(
    corsOrigins.includes("*")
      ? undefined
      : { origin: corsOrigins, methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"] }
  )
);

app.use(
  morgan(process.env.NODE_ENV === "production" ? "combined" : "dev", {
    skip: (req) => req.path === "/api/health",
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ---------------------------------------------------------------------------
// Rate limiting
// ---------------------------------------------------------------------------
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX || 1000),
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many requests, please try again later." },
});

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.UPLOAD_RATE_LIMIT_MAX || 60),
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many uploads, please slow down." },
});

// ---------------------------------------------------------------------------
// Health probe (outside the rate limiter so LB checks never get throttled)
// ---------------------------------------------------------------------------
app.get(["/health", "/healthz", "/api/health"], getHealth);

// ---------------------------------------------------------------------------
// API routes (all routes live under /api in every environment)
// ---------------------------------------------------------------------------
app.use("/api", apiLimiter);

app.use("/api", (req, res, next) => {
  if (req.path.startsWith("/upload-model")) return uploadLimiter(req, res, next);
  return next();
});

app.use("/api", projectRoutes);
app.use("/api", modelRoutes);
app.use("/api", estimateRoutes);
app.use("/api", maintenanceRoutes);

// JSON 404 for unknown API routes
app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ---------------------------------------------------------------------------
// Static frontend (production single-server deploy)
// ---------------------------------------------------------------------------
const staticDir = process.env.STATIC_DIR
  ? path.resolve(process.env.STATIC_DIR)
  : path.resolve(process.cwd(), "../frontend/dist");

if (process.env.NODE_ENV === "production" && fs.existsSync(staticDir)) {
  app.use(
    express.static(staticDir, {
      maxAge: "7d",
      index: false,
      setHeaders: (res, filePath) => {
        // Hashed asset bundles are immutable; index.html must always revalidate.
        if (filePath.endsWith("index.html")) {
          res.setHeader("Cache-Control", "no-cache");
        }
      },
    })
  );

  // SPA fallback: serve index.html for all non-API GET routes
  app.get("*", (req, res) => {
    res.sendFile(path.join(staticDir, "index.html"));
  });
}

// ---------------------------------------------------------------------------
// 404 + error handling
// ---------------------------------------------------------------------------
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

app.use(errorHandler);

export default app;
