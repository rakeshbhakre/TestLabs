const isProduction = process.env.NODE_ENV === "production";

/**
 * Central error handler. Maps known error types to meaningful HTTP responses
 * and never leaks stack traces in production.
 */
export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal server error";

  // Mongoose bad ObjectId
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid value for '${err.path}'`;
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors || {})
      .map((e) => e.message)
      .join("; ");
  }

  // MongoDB duplicate key
  if (err.code === 11000) {
    statusCode = 409;
    const fields = Object.keys(err.keyValue || {}).join(", ");
    message = `Duplicate value for: ${fields || "unique field"}`;
  }

  // Multer upload errors
  if (err.name === "MulterError") {
    statusCode = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    message =
      err.code === "LIMIT_FILE_SIZE"
        ? "File too large. Maximum upload size exceeded."
        : `Upload error: ${err.message}`;
  }

  // Database unavailable / operation buffering timeout
  if (
    err.name === "MongoNetworkError" ||
    err.name === "MongoServerSelectionError" ||
    /buffering timed out/i.test(err.message || "")
  ) {
    statusCode = 503;
    message = "Database unavailable. Please try again later.";
  }

  if (statusCode >= 500) {
    console.error("❌ Error:", err);
  } else {
    console.warn(`⚠️ ${statusCode} ${message}`);
  }

  return res.status(statusCode).json({
    success: false,
    message,
    ...(isProduction ? {} : { stack: err.stack }),
  });
}
