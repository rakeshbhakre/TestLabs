import mongoose from "mongoose";

/**
 * Connect to MongoDB with bounded retries.
 * Throws the last connection error if all attempts fail.
 */
export async function connectDB(uri, { retries = 5, retryDelayMs = 3000 } = {}) {
  if (!uri) {
    throw new Error("MONGO_URI is not configured");
  }

  mongoose.set("strictQuery", true);

  let lastError;
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000,
        heartbeatFrequencyMS: 10000,
      });
      console.log("✅ MongoDB connected");
      return true;
    } catch (error) {
      lastError = error;
      console.warn(
        `⚠️ MongoDB connection attempt ${attempt}/${retries} failed: ${error.message}`
      );
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
      }
    }
  }

  throw lastError;
}

/** True when mongoose has an active connection. */
export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

/** Gracefully close the MongoDB connection. */
export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log("MongoDB connection closed");
  }
}
