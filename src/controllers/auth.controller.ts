import { Request, Response } from "express";
import { UserService } from "../services/user.service";

/**
 * Controller handling user authentication endpoints.
 */
export class AuthController {
  private service = new UserService();

  /**
   * Registers a new user.
   * @route POST /api/auth/register
   */
  async register(req: Request, res: Response): Promise<void> {
    try {
      const user = await this.service.createUser(req.body);
      res.status(201).json({ success: true, message: "Signup successful", user });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  /**
   * Authenticates a user and returns a JWT token.
   * @route POST /api/auth/login
   */
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      const { user, token } = await this.service.loginUser({ email, password });
      const fullUser = await this.service.getUserProfile(user._id.toString());
      res.status(200).json({
        success: true,
        message: "Login successful",
        token,
        user: fullUser,
      });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  /**
   * Generates a password reset OTP for the given email.
   * @route POST /api/auth/forgot-password
   */
  async forgotPassword(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body;
      if (!email) {
        res.status(400).json({ success: false, message: "Email is required" });
        return;
      }
      const { otp } = await this.service.forgotPassword(email);
      res.json({ success: true, message: "Reset code generated", otp });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  /**
   * Resets the user's password using the provided OTP.
   * @route POST /api/auth/reset-password
   */
  async resetPassword(req: Request, res: Response): Promise<void> {
    try {
      const { email, otp, newPassword } = req.body;
      if (!email || !otp || !newPassword) {
        res.status(400).json({ success: false, message: "email, otp, and newPassword are required" });
        return;
      }
      await this.service.resetPassword(email, otp, newPassword);
      res.json({ success: true, message: "Password reset successfully" });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }
}