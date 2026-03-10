import { Response, NextFunction } from "express";
import { authorizeUser, authorizeAdmin } from "../../../middleware/authorized.middleware";

const mockResponse = (): Response => {
  const res = {} as Response;
  res.status = jest.fn().mockReturnThis();
  res.json = jest.fn().mockReturnThis();
  return res;
};

describe("authorizeUser middleware", () => {
  it("should call next() if user owns the resource", () => {
    const req = {
      user: { userId: "user123", role: "user" },
      params: { id: "user123" },
      query: {},
      body: {},
    } as any;
    const res = mockResponse();
    const next: NextFunction = jest.fn();

    authorizeUser(req, res, next);

    expect(next).toHaveBeenCalled();
  });

  it("should call next() if user is admin (bypasses ownership)", () => {
    const req = {
      user: { adminId: "admin1", role: "admin" },
      params: {},
      query: { userId: "someone_else" },
      body: {},
    } as any;
    const res = mockResponse();
    const next: NextFunction = jest.fn();

    authorizeUser(req, res, next);

    expect(next).toHaveBeenCalled();
  });

  it("should return 403 if userId does not match and not admin", () => {
    const req = {
      user: { userId: "user123", role: "user" },
      params: {},
      query: { userId: "other_user" },
      body: {},
    } as any;
    const res = mockResponse();
    const next: NextFunction = jest.fn();

    authorizeUser(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("should return 400 if no userId in request", () => {
    const req = {
      user: { userId: "user123", role: "user" },
      params: {},
      query: {},
      body: {},
    } as any;
    const res = mockResponse();
    const next: NextFunction = jest.fn();

    authorizeUser(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
  });
});

describe("authorizeAdmin middleware", () => {
  it("should call next() if role is admin", () => {
    const req = { user: { role: "admin" } } as any;
    const res = mockResponse();
    const next: NextFunction = jest.fn();

    authorizeAdmin(req, res, next);

    expect(next).toHaveBeenCalled();
  });

  it("should return 403 if role is not admin", () => {
    const req = { user: { role: "user" } } as any;
    const res = mockResponse();
    const next: NextFunction = jest.fn();

    authorizeAdmin(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});
