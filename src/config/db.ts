import mongoose from "mongoose";
import { MONGODB_URI } from "./env";

/**
 * Establishes a connection to MongoDB using the configured URI.
 * Exits the process with code 1 if the connection fails.
 */
export const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ MongoDB connected");
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error);
    process.exit(1);
  }
};