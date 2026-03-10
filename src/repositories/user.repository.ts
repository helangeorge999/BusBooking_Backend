import User, { IUser } from "../models/user.model";

/**
 * Repository for user data access operations against the User collection.
 */
export class UserRepository {
  /**
   * Creates a new user document in the database.
   * @param data - Partial user data to persist
   * @returns The newly created user document
   */
  async createUser(data: Partial<IUser>) {
    return User.create(data);
  }

  /**
   * Finds a user by their email address.
   * @param email - The email to search for
   * @returns The matching user document, or null if not found
   */
  async getUserByEmail(email: string) {
    return User.findOne({ email });
  }

  /**
   * Finds a user by their document ID.
   * @param id - The MongoDB ObjectId string of the user
   * @returns The matching user document, or null if not found
   */
  async getUserById(id: string) {
    return User.findById(id);
  }

  /**
   * Updates a user's profile photo URL.
   * @param id - The user's document ID
   * @param photoUrl - The new photo URL or relative path
   * @returns The updated user document
   */
  async updateUserPhoto(id: string, photoUrl: string) {
    return User.findByIdAndUpdate(id, { photoUrl }, { new: true });
  }

  /**
   * Updates a user's profile fields.
   * @param id - The user's document ID
   * @param data - Partial user data with fields to update
   * @returns The updated user document
   */
  async updateUserProfile(id: string, data: Partial<IUser>) {
    return User.findByIdAndUpdate(id, data, { new: true });
  }
}