import dotenv from "dotenv";
dotenv.config();

import { connectDB } from "./config/db";
import { PORT } from "./config/env";
import app from "./app";

connectDB().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
});