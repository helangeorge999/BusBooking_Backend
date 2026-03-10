import { Request, Response, NextFunction } from "express";

/**
 * Ensures the authenticated user is accessing their own resource,
 * or is an admin. The target userId is read from params, query, or body.
 */
export const authorizeUser = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const requestedId = (
    req.params.id ||
    req.query.userId ||
    req.body.userId
  ) as string;

  if (!requestedId) {
    res.status(400).json({ success: false, message: "userId is required" });
    return;
  }

  if (req.user?.role === "admin") {
    next();
    return;
  }

  if (req.user?.userId !== requestedId) {
    res.status(403).json({ success: false, message: "Access denied" });
    return;
  }

  next();
};

/**
 * Restricts access to admin users only.
 */
export const authorizeAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (req.user?.role !== "admin") {
    res.status(403).json({ success: false, message: "Access denied. Admins only." });
    return;
  }
  next();
};