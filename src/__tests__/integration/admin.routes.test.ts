import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../../app";
import Admin from "../../models/admin.model";
import User from "../../models/user.model";
import { generateAdminToken, generateUserToken } from "../helpers/auth.helper";

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  await Admin.deleteMany({});
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

const adminData = {
  name: "Test Admin",
  email: "admin@test.com",
  password: "admin123",
};

describe("POST /api/admin/auth/register", () => {
  it("should register a new admin", async () => {
    const res = await request(app).post("/api/admin/auth/register").send(adminData);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.admin).toHaveProperty("id");
  });
});

describe("POST /api/admin/auth/login", () => {
  beforeEach(async () => {
    await request(app).post("/api/admin/auth/register").send(adminData);
  });

  it("should login admin and return token", async () => {
    const res = await request(app)
      .post("/api/admin/auth/login")
      .send({ email: "admin@test.com", password: "admin123" });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body).toHaveProperty("token");
  });
});

describe("GET /api/admin/users", () => {
  it("should return all users for admin", async () => {
    const admin = await Admin.create({ name: "Admin", email: "a@test.com", password: "hashed" });
    const adminToken = generateAdminToken(admin._id.toString());

    await User.create({ name: "User 1", email: "u1@test.com", password: "hashed" });
    await User.create({ name: "User 2", email: "u2@test.com", password: "hashed" });

    const res = await request(app)
      .get("/api/admin/users")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
  });

  it("should return 403 for non-admin", async () => {
    const userToken = generateUserToken(new mongoose.Types.ObjectId().toString());
    const res = await request(app)
      .get("/api/admin/users")
      .set("Authorization", `Bearer ${userToken}`);
    expect(res.status).toBe(403);
  });
});

describe("PATCH /api/admin/users/:id", () => {
  it("should update user", async () => {
    const admin = await Admin.create({ name: "Admin", email: "a@test.com", password: "hashed" });
    const adminToken = generateAdminToken(admin._id.toString());
    const user = await User.create({ name: "Old Name", email: "u@test.com", password: "hashed" });

    const res = await request(app)
      .patch(`/api/admin/users/${user._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "New Name" });
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe("New Name");
  });
});

describe("DELETE /api/admin/users/:id", () => {
  it("should delete user", async () => {
    const admin = await Admin.create({ name: "Admin", email: "a@test.com", password: "hashed" });
    const adminToken = generateAdminToken(admin._id.toString());
    const user = await User.create({ name: "Delete Me", email: "d@test.com", password: "hashed" });

    const res = await request(app)
      .delete(`/api/admin/users/${user._id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it("should return 400 for non-existent user", async () => {
    const admin = await Admin.create({ name: "Admin", email: "a@test.com", password: "hashed" });
    const adminToken = generateAdminToken(admin._id.toString());
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .delete(`/api/admin/users/${fakeId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(400);
  });
});
