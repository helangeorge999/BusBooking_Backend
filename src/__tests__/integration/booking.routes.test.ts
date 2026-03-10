import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../../app";
import User from "../../models/user.model";
import Bus from "../../models/bus.model";
import Booking from "../../models/booking.model";
import Admin from "../../models/admin.model";
import { generateUserToken, generateAdminToken } from "../helpers/auth.helper";

let mongoServer: MongoMemoryServer;
let userToken: string;
let adminToken: string;
let userId: string;
let busId: string;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  const user = await User.create({
    name: "Booking User",
    email: "book@test.com",
    password: "hashed",
  });
  userId = user._id.toString();
  userToken = generateUserToken(userId);

  const admin = await Admin.create({ name: "Admin", email: "admin@test.com", password: "hashed" });
  adminToken = generateAdminToken(admin._id.toString());

  const bus = await Bus.create({
    name: "Test Bus",
    from: "Kathmandu",
    to: "Pokhara",
    departureTime: "06:00",
    arrivalTime: "12:00",
    price: 1500,
    totalSeats: 40,
    type: "AC",
    rating: 4.0,
  });
  busId = bus._id.toString();
});

afterEach(async () => {
  await Booking.deleteMany({});
});

afterAll(async () => {
  await User.deleteMany({});
  await Bus.deleteMany({});
  await Admin.deleteMany({});
  await mongoose.disconnect();
  await mongoServer.stop();
});

const bookingData = () => ({
  busId,
  from: "Kathmandu",
  to: "Pokhara",
  travelDate: "2026-04-01",
  seats: "1A,1B",
  totalAmount: 3000,
  passengerName: "John",
  passengerPhone: "1234567890",
  passengerEmail: "john@test.com",
});

describe("POST /api/bookings", () => {
  it("should create a booking for authenticated user", async () => {
    const res = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${userToken}`)
      .send(bookingData());
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty("bookingId");
  });

  it("should return 401 without token", async () => {
    const res = await request(app).post("/api/bookings").send(bookingData());
    expect(res.status).toBe(401);
  });

  it("should return 404 if busId does not exist", async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ ...bookingData(), busId: fakeId });
    expect(res.status).toBe(404);
  });
});

describe("GET /api/bookings/my-bookings", () => {
  it("should return bookings for the authenticated user", async () => {
    await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${userToken}`)
      .send(bookingData());

    const res = await request(app)
      .get("/api/bookings/my-bookings")
      .set("Authorization", `Bearer ${userToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
  });

  it("should return empty array if no bookings", async () => {
    const res = await request(app)
      .get("/api/bookings/my-bookings")
      .set("Authorization", `Bearer ${userToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(0);
  });
});

describe("PATCH /api/bookings/:id/cancel", () => {
  it("should cancel booking owned by user", async () => {
    const createRes = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${userToken}`)
      .send(bookingData());

    const bookingDbId = createRes.body.data._id;
    const res = await request(app)
      .patch(`/api/bookings/${bookingDbId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe("cancelled");
  });

  it("should return 403 if user does not own the booking", async () => {
    const createRes = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${userToken}`)
      .send(bookingData());

    const otherUserId = new mongoose.Types.ObjectId().toString();
    const otherToken = generateUserToken(otherUserId);
    const bookingDbId = createRes.body.data._id;

    const res = await request(app)
      .patch(`/api/bookings/${bookingDbId}/cancel`)
      .set("Authorization", `Bearer ${otherToken}`);
    expect(res.status).toBe(403);
  });
});

describe("GET /api/bookings (admin)", () => {
  it("should return all bookings for admin", async () => {
    await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${userToken}`)
      .send(bookingData());

    const res = await request(app)
      .get("/api/bookings")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
  });

  it("should return 403 for non-admin", async () => {
    const res = await request(app)
      .get("/api/bookings")
      .set("Authorization", `Bearer ${userToken}`);
    expect(res.status).toBe(403);
  });
});
