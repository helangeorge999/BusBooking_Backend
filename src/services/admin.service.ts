import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AdminRepository } from "../repositories/admin.repository";
import { JWT_SECRET } from "../config/env";

const JWT_EXPIRES_IN = "7d";

/**
 * Service handling admin authentication and user management operations.
 */
export class AdminService {
  private repo = new AdminRepository();

  /**
   * Registers a new admin account.
   * @param data - Admin registration data with name, email, and password
   * @returns Object with the new admin's id, name, and email
   * @throws Error if the admin email is already registered
   */
  async registerAdmin(data: { name: string; email: string; password: string }) {
    const existing = await this.repo.getAdminByEmail(data.email);
    if (existing) throw new Error("Admin email already registered");

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const admin = await this.repo.createAdmin({
      name:     data.name,
      email:    data.email,
      password: hashedPassword,
    });

    return { id: admin._id, name: admin.name, email: admin.email };
  }

  /**
   * Authenticates an admin and returns a signed JWT token.
   * @param data - Login credentials with email and password
   * @returns Object containing the JWT token and admin profile (id, name, email, role)
   * @throws Error if the email or password is invalid
   */
  async loginAdmin(data: { email: string; password: string }) {
    const admin = await this.repo.getAdminByEmail(data.email);
    if (!admin) throw new Error("Invalid email or password");

    const isMatch = await bcrypt.compare(data.password, admin.password);
    if (!isMatch) throw new Error("Invalid email or password");

    const token = jwt.sign(
      { adminId: admin._id.toString(), role: "admin" },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return {
      token,
      admin: { id: admin._id, name: admin.name, email: admin.email, role: "admin" as const },
    };
  }

  /**
   * Retrieves the admin's profile by ID.
   * @param adminId - The ID of the admin to look up
   * @returns Admin profile object with id, name, email, photoUrl, and role
   * @throws Error if the admin is not found
   */
  async getAdminProfile(adminId: string) {
    const admin = await this.repo.getAdminById(adminId);
    if (!admin) throw new Error("Admin not found");
    return { id: admin._id, name: admin.name, email: admin.email, photoUrl: admin.photoUrl, role: "admin" as const };
  }

  /**
   * Retrieves all registered users (passwords excluded).
   * @returns Array of user documents without password fields
   */
  async getAllUsers() {
    return this.repo.getAllUsers();
  }

  /**
   * Deletes a user account by ID.
   * @param userId - The ID of the user to delete
   * @returns The deleted user document
   * @throws Error if the user is not found
   */
  async deleteUser(userId: string) {
    const user = await this.repo.getUserById(userId);
    if (!user) throw new Error("User not found");
    return this.repo.deleteUser(userId);
  }

  /**
   * Updates a user's information by ID.
   * @param userId - The ID of the user to update
   * @param data - Object containing the fields to update
   * @returns The updated user document
   * @throws Error if the user is not found
   */
  async updateUser(userId: string, data: object) {
    const user = await this.repo.getUserById(userId);
    if (!user) throw new Error("User not found");
    return this.repo.updateUser(userId, data);
  }
}