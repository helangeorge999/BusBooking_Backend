/**
 * Augments the Express Request interface to include a `user` property
 * populated by the authentication middleware after JWT verification.
 */
declare namespace Express {
  interface Request {
    user?: {
      userId?: string;
      adminId?: string;
      role: string;
    };
  }
}