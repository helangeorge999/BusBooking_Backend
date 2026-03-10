import dotenv from "dotenv";
dotenv.config();

/** Port the HTTP server listens on. Defaults to 5050. */
export const PORT        = process.env.PORT ? parseInt(process.env.PORT) : 5050;

/** MongoDB connection URI. Defaults to a local instance. */
export const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/defaultdb";

/** Secret key used for signing and verifying JSON Web Tokens. */
export const JWT_SECRET  = process.env.JWT_SECRET  || "default_secret";

/** Public-facing base URL of the server. */
export const HOST_URL    = process.env.HOST_URL    || "http://localhost:5050";