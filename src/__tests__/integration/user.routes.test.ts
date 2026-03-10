import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../../app";
import User from "../../models/user.model";
import { generateUserToken } from "../helpers/auth.helper";

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

const registerUser = async () => {
  const res = await request(app).post("/api/auth/register").send({
    name: "Test User",
    email: "user@test.com",
    dob: "2000-01-01",
    gender: "male",
    phone: "1234567890",
    password: "password123",
    confirmPassword: "password123",
  });
  const userId = res.body.user.id;
  const token = generateUserToken(userId);
  return { userId, token };
};

describe("GET /api/user/profile", () => {
  it("should return profile for authenticated user", async () => {
    const { userId, token } = await registerUser();
    const res = await request(app)
      .get(`/api/user/profile?userId=${userId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.email).toBe("user@test.com");
  });

  it("should return 401 without token", async () => {
    const res = await request(app).get("/api/user/profile?userId=123");
    expect(res.status).toBe(401);
  });
});

describe("PATCH /api/user/profile", () => {
  it("should update profile fields", async () => {
    const { userId, token } = await registerUser();
    const res = await request(app)
      .patch(`/api/user/profile?userId=${userId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Updated Name", phone: "9876543210" });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

describe("POST /api/user/change-password", () => {
  it("should change password with correct current password", async () => {
    const { token } = await registerUser();
    const res = await request(app)
      .post("/api/user/change-password")
      .set("Authorization", `Bearer ${token}`)
      .send({ currentPassword: "password123", newPassword: "newpassword123" });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it("should return 400 with wrong current password", async () => {
    const { token } = await registerUser();
    const res = await request(app)
      .post("/api/user/change-password")
      .set("Authorization", `Bearer ${token}`)
      .send({ currentPassword: "wrongpassword", newPassword: "newpassword123" });
    expect(res.status).toBe(400);
  });
});

describe("POST /api/user/upload-photo", () => {
  it("should return 400 without file", async () => {
    const { token } = await registerUser();
    const res = await request(app)
      .post("/api/user/upload-photo")
      .set("Authorization", `Bearer ${token}`)
      .field("userId", "some-id");
    expect(res.status).toBe(400);
  });
});
