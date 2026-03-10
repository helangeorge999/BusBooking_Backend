import mongoose, { Schema, Document } from "mongoose";

/**
 * Represents a user in the system.
 */
export interface IUser extends Document {
  /** Full name of the user. */
  name: string;
  /** Email address used for authentication. */
  email: string;
  /** Hashed password. */
  password: string;
  /** Phone number of the user. */
  phone?: string;
  /** Gender of the user. */
  gender?: string;
  /** Date of birth as a string. */
  dob?: string;
  /** URL of the user's profile photo. */
  photoUrl?: string;
  /** Timestamp when the user was created. */
  createdAt?: Date;
  /** Timestamp when the user was last updated. */
  updatedAt?: Date;
}

/** Mongoose schema definition for {@link IUser}. */
const UserSchema: Schema = new Schema(
  {
    name:     { type: String },
    email:    { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone:    { type: String },
    gender:   { type: String },
    dob:      { type: String },
    photoUrl: { type: String },
  },
  { timestamps: true, collection: "users" }
);

export default mongoose.model<IUser>("User", UserSchema);