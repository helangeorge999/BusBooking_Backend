import { z } from "zod";

/**
 * Zod schema for validating user registration payloads.
 * Enforces matching password and confirmPassword fields.
 */
export const CreateUserDTO = z
  .object({
    name:            z.string().min(2, "Name must be at least 2 characters"),
    email:           z.string().email("Invalid email"),
    dob:             z.string().min(1, "Date of birth is required"),
    gender:          z.enum(["male", "female"]),
    phone:           z.string().min(7, "Invalid phone number"),
    password:        z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

/** Inferred TypeScript type for a validated user registration payload. */
export type CreateUserDTO = z.infer<typeof CreateUserDTO>;

/**
 * Zod schema for validating user login payloads.
 */
export const LoginUserDTO = z.object({
  email:    z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

/** Inferred TypeScript type for a validated user login payload. */
export type LoginUserDTO = z.infer<typeof LoginUserDTO>;