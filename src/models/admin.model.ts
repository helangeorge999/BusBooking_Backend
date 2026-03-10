import mongoose, { Schema, Document } from "mongoose";

/**
 * Represents an admin user with elevated privileges.
 */
export interface IAdmin extends Document {
  /** Full name of the admin. */
  name: string;
  /** Email address used for authentication. */
  email: string;
  /** Hashed password. */
  password: string;
  /** URL of the admin's profile photo. */
  photoUrl?: string;
  /** Timestamp when the admin was created. */
  createdAt?: Date;
  /** Timestamp when the admin was last updated. */
  updatedAt?: Date;
}

/** Mongoose schema definition for {@link IAdmin}. */
const AdminSchema: Schema = new Schema(
  {
    name:     { type: String, required: true },
    email:    { type: String, required: true, unique: true },
    password: { type: String, required: true },
    photoUrl: { type: String },
  },
  { timestamps: true, collection: "admins" }
);

export default mongoose.model<IAdmin>("Admin", AdminSchema);