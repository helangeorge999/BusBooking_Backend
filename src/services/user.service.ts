import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { UserRepository } from "../repositories/user.repository";
import { JWT_SECRET, HOST_URL } from "../config/env";

const JWT_EXPIRES_IN = "7d";

/**
 * Service handling user authentication, profile management, and password recovery.
 */
export class UserService {
  private repo = new UserRepository();

  /** In-memory OTP store: email -> { otp, expiresAt } */
  private otpStore = new Map<string, { otp: string; expiresAt: Date }>();

  /**
   * Registers a new user account.
   * @param data - User registration data including name, email, dob, gender, phone, and password
   * @returns Object with the new user's id, name, and email
   * @throws Error if the email is already registered
   */
  async createUser(data: {
    name: string;
    email: string;
    dob: string;
    gender: string;
    phone: string;
    password: string;
  }) {
    const existing = await this.repo.getUserByEmail(data.email);
    if (existing) throw new Error("Email already registered");

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = await this.repo.createUser({
      name: data.name,
      email: data.email,
      dob: data.dob,
      gender: data.gender,
      phone: data.phone,
      password: hashedPassword,
    });

    return { id: user._id, name: user.name, email: user.email };
  }

  /**
   * Authenticates a user and returns a signed JWT token.
   * @param data - Login credentials with email and password
   * @returns Object containing the user document and a JWT token
   * @throws Error if the email or password is invalid
   */
  async loginUser(data: { email: string; password: string }) {
    const user = await this.repo.getUserByEmail(data.email);
    if (!user) throw new Error("Invalid email or password");

    const isMatch = await bcrypt.compare(data.password, user.password);
    if (!isMatch) throw new Error("Invalid email or password");

    const token = jwt.sign(
      { userId: user._id.toString(), role: "user" },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return { user, token };
  }

  /**
   * Retrieves the user's profile, resolving the photo URL to a full URL.
   * @param userId - The ID of the user to look up
   * @returns User profile object with id, name, email, phone, gender, dob, photoUrl, and role
   * @throws Error if the user is not found
   */
  async getUserProfile(userId: string) {
    const user = await this.repo.getUserById(userId);
    if (!user) throw new Error("User not found");

    // Handle both old (full URL) and new (relative path) formats in DB
    let photoUrl: string | undefined;
    if (user.photoUrl && user.photoUrl.trim() !== '') {
      if (user.photoUrl.startsWith('http')) {
        // Already a full URL — extract relative path first
        const relativePath = user.photoUrl.replace(HOST_URL, '');
        photoUrl = `${HOST_URL}${relativePath.startsWith('/') ? '' : '/'}${relativePath}`;
      } else {
        // Relative path — just prepend HOST_URL
        photoUrl = `${HOST_URL}${user.photoUrl}`;
      }
    }

    return {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      gender: user.gender,
      dob: user.dob,
      photoUrl,
      role: "user" as const,
    };
  }

  /**
   * Updates the user's profile photo URL.
   * @param userId - The ID of the user
   * @param photoUrl - The new photo URL or relative path
   * @returns The updated user document
   */
  async uploadPhoto(userId: string, photoUrl: string) {
    return this.repo.updateUserPhoto(userId, photoUrl);
  }

  /**
   * Changes the user's password after verifying the current one.
   * @param userId - The ID of the user
   * @param currentPassword - The user's current password for verification
   * @param newPassword - The new password to set
   * @returns Success message object
   * @throws Error if the user is not found or the current password is incorrect
   */
  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await this.repo.getUserById(userId);
    if (!user) throw new Error("User not found");

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) throw new Error("Current password is incorrect");

    const hashed = await bcrypt.hash(newPassword, 10);
    user.password = hashed;
    await user.save();

    return { message: "Password changed successfully" };
  }

  /**
   * Updates the user's profile fields (name, phone, gender, dob).
   * @param userId - The ID of the user to update
   * @param data - Partial object with fields to update
   * @returns The updated user document
   */
  async updateProfile(
    userId: string,
    data: Partial<{ name: string; phone: string; gender: string; dob: string }>
  ) {
    return this.repo.updateUserProfile(userId, data);
  }

  /**
   * Generates a 6-digit OTP for password reset and stores it in memory (valid for 10 minutes).
   * @param email - The email address of the account requesting a reset
   * @returns Object containing the generated OTP
   * @throws Error if no account is found with the given email
   */
  async forgotPassword(email: string): Promise<{ otp: string }> {
    const user = await this.repo.getUserByEmail(email);
    if (!user) throw new Error("No account found with this email");

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    this.otpStore.set(email.toLowerCase(), { otp, expiresAt });
    return { otp };
  }

  /**
   * Resets the user's password after verifying the OTP.
   * @param email - The email address of the account
   * @param otp - The one-time password to verify
   * @param newPassword - The new password to set
   * @throws Error if no reset request exists, the OTP has expired, or the OTP is invalid
   */
  async resetPassword(email: string, otp: string, newPassword: string): Promise<void> {
    const key = email.toLowerCase();
    const stored = this.otpStore.get(key);
    if (!stored) throw new Error("No reset request found. Please request a new code.");
    if (new Date() > stored.expiresAt) {
      this.otpStore.delete(key);
      throw new Error("Reset code has expired. Please request a new one.");
    }
    if (stored.otp !== otp) throw new Error("Invalid reset code");

    const user = await this.repo.getUserByEmail(email);
    if (!user) throw new Error("User not found");

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    this.otpStore.delete(key);
  }
}