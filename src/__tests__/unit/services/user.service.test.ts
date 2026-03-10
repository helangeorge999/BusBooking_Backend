import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { UserService } from "../../../services/user.service";
import User from "../../../models/user.model";
import bcrypt from "bcryptjs";

let mongoServer: MongoMemoryServer;
let service: UserService;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

beforeEach(() => {
  service = new UserService();
});

afterEach(async () => {
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

const userData = {
  name: "John Doe",
  email: "john@example.com",
  dob: "2000-01-01",
  gender: "male",
  phone: "1234567890",
  password: "password123",
};

describe("UserService", () => {
  describe("createUser", () => {
    it("should create a new user and return id, name, email", async () => {
      const result = await service.createUser(userData);
      expect(result).toHaveProperty("id");
      expect(result.name).toBe("John Doe");
      expect(result.email).toBe("john@example.com");
    });

    it("should hash the password before saving", async () => {
      await service.createUser(userData);
      const user = await User.findOne({ email: "john@example.com" });
      expect(user!.password).not.toBe("password123");
      const isMatch = await bcrypt.compare("password123", user!.password);
      expect(isMatch).toBe(true);
    });

    it("should throw if email already registered", async () => {
      await service.createUser(userData);
      await expect(service.createUser(userData)).rejects.toThrow("Email already registered");
    });
  });

  describe("loginUser", () => {
    beforeEach(async () => {
      await service.createUser(userData);
    });

    it("should return user and token for valid credentials", async () => {
      const result = await service.loginUser({ email: "john@example.com", password: "password123" });
      expect(result).toHaveProperty("token");
      expect(result).toHaveProperty("user");
      expect(result.user.email).toBe("john@example.com");
    });

    it("should throw for wrong email", async () => {
      await expect(
        service.loginUser({ email: "wrong@example.com", password: "password123" })
      ).rejects.toThrow("Invalid email or password");
    });

    it("should throw for wrong password", async () => {
      await expect(
        service.loginUser({ email: "john@example.com", password: "wrongpass" })
      ).rejects.toThrow("Invalid email or password");
    });
  });

  describe("getUserProfile", () => {
    it("should return formatted user profile", async () => {
      const created = await service.createUser(userData);
      const profile = await service.getUserProfile(created.id.toString());
      expect(profile.name).toBe("John Doe");
      expect(profile.email).toBe("john@example.com");
      expect(profile.role).toBe("user");
    });

    it("should throw for invalid userId", async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      await expect(service.getUserProfile(fakeId)).rejects.toThrow("User not found");
    });
  });

  describe("changePassword", () => {
    it("should change password when current password is correct", async () => {
      const created = await service.createUser(userData);
      const result = await service.changePassword(created.id.toString(), "password123", "newpass123");
      expect(result.message).toBe("Password changed successfully");
    });

    it("should throw for wrong current password", async () => {
      const created = await service.createUser(userData);
      await expect(
        service.changePassword(created.id.toString(), "wrongpass", "newpass123")
      ).rejects.toThrow("Current password is incorrect");
    });
  });

  describe("forgotPassword and resetPassword", () => {
    beforeEach(async () => {
      await service.createUser(userData);
    });

    it("should generate a 6-digit OTP", async () => {
      const result = await service.forgotPassword("john@example.com");
      expect(result.otp).toMatch(/^\d{6}$/);
    });

    it("should throw if email not found", async () => {
      await expect(service.forgotPassword("nobody@example.com")).rejects.toThrow(
        "No account found with this email"
      );
    });

    it("should reset password with valid OTP", async () => {
      const { otp } = await service.forgotPassword("john@example.com");
      await service.resetPassword("john@example.com", otp, "newpassword");
      // Verify new password works
      const result = await service.loginUser({ email: "john@example.com", password: "newpassword" });
      expect(result).toHaveProperty("token");
    });

    it("should throw for invalid OTP", async () => {
      await service.forgotPassword("john@example.com");
      await expect(
        service.resetPassword("john@example.com", "000000", "newpass")
      ).rejects.toThrow("Invalid reset code");
    });
  });
});
