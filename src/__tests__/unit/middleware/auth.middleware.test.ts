import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { authenticate, requireAdmin } from "../../../middleware/auth.middleware";
import { JWT_SECRET } from "../../../config/env";

const mockResponse = (): Response => {
  const res = {} as Response;
  res.status = jest.fn().mockReturnThis();
  res.json = jest.fn().mockReturnThis();
  return res;
};

describe("authenticate middleware", () => {
  it("should call next() and attach user for valid token", () => {
    const token = jwt.sign({ userId: "123", role: "user" }, JWT_SECRET);
    const req = { headers: { authorization: `Bearer ${token}` } } as Request;
    const res = mockResponse();
    const next: NextFunction = jest.fn();

    authenticate(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.user).toBeDefined();
    expect(req.user?.userId).toBe("123");
  });

  it("should return 401 if no Authorization header", () => {
    const req = { headers: {} } as Request;
    const res = mockResponse();
    const next: NextFunction = jest.fn();

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("should return 401 if token format is not Bearer", () => {
    const req = { headers: { authorization: "Basic abc123" } } as Request;
    const res = mockResponse();
    const next: NextFunction = jest.fn();

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("should return 401 if token is invalid", () => {
    const req = { headers: { authorization: "Bearer invalidtoken" } } as Request;
    const res = mockResponse();
    const next: NextFunction = jest.fn();

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
});

describe("requireAdmin middleware", () => {
  it("should call next() when role is admin", () => {
    const req = { user: { role: "admin", adminId: "123" } } as any;
    const res = mockResponse();
    const next: NextFunction = jest.fn();

    requireAdmin(req, res, next);

    expect(next).toHaveBeenCalled();
  });

  it("should return 403 when role is not admin", () => {
    const req = { user: { role: "user", userId: "123" } } as any;
    const res = mockResponse();
    const next: NextFunction = jest.fn();

    requireAdmin(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});
