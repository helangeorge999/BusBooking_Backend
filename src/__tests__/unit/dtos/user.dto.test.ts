import { CreateUserDTO, LoginUserDTO } from "../../../dtos/user.dto";

describe("CreateUserDTO", () => {
  const validData = {
    name: "John Doe",
    email: "john@example.com",
    dob: "2000-01-01",
    gender: "male" as const,
    phone: "1234567890",
    password: "password123",
    confirmPassword: "password123",
  };

  it("should validate correct registration data", () => {
    const result = CreateUserDTO.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it("should reject missing email", () => {
    const { email, ...noEmail } = validData;
    const result = CreateUserDTO.safeParse(noEmail);
    expect(result.success).toBe(false);
  });

  it("should reject password shorter than 6 chars", () => {
    const result = CreateUserDTO.safeParse({ ...validData, password: "123", confirmPassword: "123" });
    expect(result.success).toBe(false);
  });

  it("should reject when passwords do not match", () => {
    const result = CreateUserDTO.safeParse({ ...validData, confirmPassword: "different" });
    expect(result.success).toBe(false);
  });

  it("should reject invalid gender value", () => {
    const result = CreateUserDTO.safeParse({ ...validData, gender: "other" });
    expect(result.success).toBe(false);
  });
});

describe("LoginUserDTO", () => {
  it("should validate correct login data", () => {
    const result = LoginUserDTO.safeParse({ email: "test@test.com", password: "password123" });
    expect(result.success).toBe(true);
  });

  it("should reject invalid email format", () => {
    const result = LoginUserDTO.safeParse({ email: "notanemail", password: "password123" });
    expect(result.success).toBe(false);
  });
});
