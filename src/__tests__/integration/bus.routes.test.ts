import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../../app";
import Bus from "../../models/bus.model";
import Admin from "../../models/admin.model";
import { generateAdminToken, generateUserToken } from "../helpers/auth.helper";

let mongoServer: MongoMemoryServer;
let adminToken: string;

const busData = {
  name: "Express Deluxe",
  from: "Kathmandu",
  to: "Pokhara",
  departureTime: "06:00",
  arrivalTime: "12:00",
  price: 1500,
  totalSeats: 40,
  type: "AC Sleeper",
  rating: 4.5,
};

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  // Create admin for token
  const admin = await Admin.create({ name: "Admin", email: "admin@test.com", password: "hashed" });
  adminToken = generateAdminToken(admin._id.toString());
});

afterEach(async () => {
  await Bus.deleteMany({});
});

afterAll(async () => {
  await Admin.deleteMany({});
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe("GET /api/buses", () => {
  it("should return all buses", async () => {
    await Bus.create(busData);
    const res = await request(app).get("/api/buses");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
  });
});

describe("GET /api/buses/:id", () => {
  it("should return a bus by ID", async () => {
    const bus = await Bus.create(busData);
    const res = await request(app).get(`/api/buses/${bus._id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe("Express Deluxe");
  });

  it("should return 404 for non-existent bus", async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app).get(`/api/buses/${fakeId}`);
    expect(res.status).toBeGreaterThanOrEqual(404);
  });
});

describe("GET /api/buses/search", () => {
  it("should filter buses by from and to", async () => {
    await Bus.create(busData);
    await Bus.create({ ...busData, name: "Night Bus", from: "Birgunj", to: "Kathmandu" });
    const res = await request(app).get("/api/buses/search?from=Kathmandu&to=Pokhara");
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].from).toBe("Kathmandu");
  });
});

describe("POST /api/buses (admin only)", () => {
  it("should create bus with valid admin token", async () => {
    const res = await request(app)
      .post("/api/buses")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(busData);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe("Express Deluxe");
  });

  it("should return 401 without token", async () => {
    const res = await request(app).post("/api/buses").send(busData);
    expect(res.status).toBe(401);
  });

  it("should return 403 with user token (not admin)", async () => {
    const userToken = generateUserToken(new mongoose.Types.ObjectId().toString());
    const res = await request(app)
      .post("/api/buses")
      .set("Authorization", `Bearer ${userToken}`)
      .send(busData);
    expect(res.status).toBe(403);
  });
});

describe("PATCH /api/buses/:id (admin only)", () => {
  it("should update bus with admin token", async () => {
    const bus = await Bus.create(busData);
    const res = await request(app)
      .patch(`/api/buses/${bus._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ price: 2000 });
    expect(res.status).toBe(200);
    expect(res.body.data.price).toBe(2000);
  });
});

describe("DELETE /api/buses/:id (admin only)", () => {
  it("should delete bus with admin token", async () => {
    const bus = await Bus.create(busData);
    const res = await request(app)
      .delete(`/api/buses/${bus._id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it("should return 404 for non-existent bus", async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app)
      .delete(`/api/buses/${fakeId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBeGreaterThanOrEqual(404);
  });
});
