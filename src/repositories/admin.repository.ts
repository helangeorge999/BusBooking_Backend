import Admin, { IAdmin } from "../models/admin.model";
import User from "../models/user.model";

/**
 * Repository for admin and admin-managed user data access operations.
 */
export class AdminRepository {
  /**
   * Creates a new admin document in the database.
   * @param data - Partial admin data to persist
   * @returns The newly created admin document
   */
  async createAdmin(data: Partial<IAdmin>) {
    return Admin.create(data);
  }

  /**
   * Finds an admin by their email address.
   * @param email - The email to search for
   * @returns The matching admin document, or null if not found
   */
  async getAdminByEmail(email: string) {
    return Admin.findOne({ email });
  }

  /**
   * Finds an admin by their document ID.
   * @param id - The MongoDB ObjectId string of the admin
   * @returns The matching admin document, or null if not found
   */
  async getAdminById(id: string) {
    return Admin.findById(id);
  }

  /**
   * Retrieves all admin documents with passwords excluded.
   * @returns Array of admin documents without the password field
   */
  async getAllAdmins() {
    return Admin.find({}, { password: 0 });
  }

  /**
   * Updates an admin's fields by ID.
   * @param id - The admin's document ID
   * @param data - Partial admin data with fields to update
   * @returns The updated admin document
   */
  async updateAdmin(id: string, data: Partial<IAdmin>) {
    return Admin.findByIdAndUpdate(id, data, { new: true });
  }

  /**
   * Deletes an admin document by ID.
   * @param id - The admin's document ID
   * @returns The deleted admin document, or null if not found
   */
  async deleteAdmin(id: string) {
    return Admin.findByIdAndDelete(id);
  }

  /**
   * Retrieves all user documents with passwords excluded.
   * @returns Array of user documents without the password field
   */
  async getAllUsers() {
    return User.find({}, { password: 0 });
  }

  /**
   * Finds a user by their document ID.
   * @param id - The user's MongoDB ObjectId string
   * @returns The matching user document, or null if not found
   */
  async getUserById(id: string) {
    return User.findById(id);
  }

  /**
   * Deletes a user document by ID.
   * @param id - The user's document ID
   * @returns The deleted user document, or null if not found
   */
  async deleteUser(id: string) {
    return User.findByIdAndDelete(id);
  }

  /**
   * Updates a user's fields by ID.
   * @param id - The user's document ID
   * @param data - Object containing the fields to update
   * @returns The updated user document
   */
  async updateUser(id: string, data: object) {
    return User.findByIdAndUpdate(id, data, { new: true });
  }
}