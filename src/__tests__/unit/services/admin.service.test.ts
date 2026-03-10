import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { AdminService } from "../../../services/admin.service";
import Admin from "../../../models/admin.model";
import User from "../../../models/user.model";
import bcrypt from "bcryptjs";

let mongoServer: MongoMemoryServer;
let service: AdminService;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

beforeEach(() => {
  service = new AdminService();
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
  name: "Admin User",
  email: "admin@example.com",
  password: "admin123",
};

describe("AdminService", () => {
  describe("registerAdmin", () => {
    it("should create admin and return id, name, email", async () => {
      const result = await service.registerAdmin(adminData);
      expect(result).toHaveProperty("id");
      expect(result.name).toBe("Admin User");
      expect(result.email).toBe("admin@example.com");
    });

    it("should hash password before saving", async () => {
      await service.registerAdmin(adminData);
      const admin = await Admin.findOne({ email: "admin@example.com" });
      expect(admin!.password).not.toBe("admin123");
      const isMatch = await bcrypt.compare("admin123", admin!.password);
      expect(isMatch).toBe(true);
    });

    it("should throw if email already registered", async () => {
      await service.registerAdmin(adminData);
      await expect(service.registerAdmin(adminData)).rejects.toThrow("Admin email already registered");
    });
  });

  describe("loginAdmin", () => {
    beforeEach(async () => {
      await service.registerAdmin(adminData);
    });

    it("should return token and admin for valid credentials", async () => {
      const result = await service.loginAdmin({ email: "admin@example.com", password: "admin123" });
      expect(result).toHaveProperty("token");
      expect(result.admin.email).toBe("admin@example.com");
      expect(result.admin.role).toBe("admin");
    });

    it("should throw for wrong credentials", async () => {
      await expect(
        service.loginAdmin({ email: "admin@example.com", password: "wrong" })
      ).rejects.toThrow("Invalid email or password");
    });
  });

  describe("getAllUsers", () => {
    it("should return all users", async () => {
      await User.create({ email: "u1@test.com", password: "hashed", name: "User 1" });
      await User.create({ email: "u2@test.com", password: "hashed", name: "User 2" });
      const users = await service.getAllUsers();
      expect(users).toHaveLength(2);
    });
  });

  describe("deleteUser", () => {
    it("should delete existing user", async () => {
      const user = await User.create({ email: "del@test.com", password: "hashed", name: "Delete Me" });
      await service.deleteUser(user._id.toString());
      const found = await User.findById(user._id);
      expect(found).toBeNull();
    });

    it("should throw for non-existent user", async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      await expect(service.deleteUser(fakeId)).rejects.toThrow("User not found");
    });
  });

  describe("updateUser", () => {
    it("should update and return the user", async () => {
      const user = await User.create({ email: "upd@test.com", password: "hashed", name: "Old Name" });
      const updated = await service.updateUser(user._id.toString(), { name: "New Name" });
      expect(updated!.name).toBe("New Name");
    });
  });
});
