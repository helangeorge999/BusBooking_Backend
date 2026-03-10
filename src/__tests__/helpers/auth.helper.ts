import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../../config/env";

export function generateUserToken(userId: string): string {
  return jwt.sign({ userId, role: "user" }, JWT_SECRET, { expiresIn: "1h" });
}

export function generateAdminToken(adminId: string): string {
  return jwt.sign({ adminId, role: "admin" }, JWT_SECRET, { expiresIn: "1h" });
}
