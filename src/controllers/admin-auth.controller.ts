import { Request, Response } from "express";
import { AdminService } from "../services/admin.service";

/**
 * Controller handling admin authentication endpoints.
 */
export class AdminAuthController {
  private service = new AdminService();

  /**
   * Registers a new admin account.
   * @route POST /api/admin/auth/register
   */
  async register(req: Request, res: Response): Promise<void> {
    try {
      const admin = await this.service.registerAdmin(req.body);
      res.status(201).json({ success: true, message: "Admin created", admin });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  /**
   * Authenticates an admin and returns a JWT token.
   * @route POST /api/admin/auth/login
   */
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      const { token, admin } = await this.service.loginAdmin({ email, password });
      res.status(200).json({
        success: true,
        message: "Admin login successful",
        token,
        user: admin,
      });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }
}