import mongoose, { Schema, Document } from "mongoose";

/**
 * Represents a seat booking made by a user for a specific bus.
 */
export interface IBooking extends Document {
  /** Reference to the user who made the booking. */
  userId: mongoose.Types.ObjectId;
  /** Reference to the booked bus. */
  busId: mongoose.Types.ObjectId;
  /** Unique human-readable booking identifier. */
  bookingId: string;
  /** Departure city or stop. */
  from: string;
  /** Arrival city or stop. */
  to: string;
  /** Date of travel. */
  travelDate: string;
  /** Comma-separated list of booked seat numbers. */
  seats: string;
  /** Total amount charged for the booking. */
  totalAmount: number;
  /** Full name of the passenger. */
  passengerName: string;
  /** Phone number of the passenger. */
  passengerPhone: string;
  /** Email address of the passenger. */
  passengerEmail: string;
  /** Current booking status. */
  status: "confirmed" | "cancelled";
  /** Timestamp when the booking was created. */
  createdAt: Date;
  /** Timestamp when the booking was last updated. */
  updatedAt: Date;
}

/** Mongoose schema definition for {@link IBooking}. */
const BookingSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    busId: { type: Schema.Types.ObjectId, ref: "Bus", required: true },
    bookingId: { type: String, required: true, unique: true },
    from: { type: String, required: true },
    to: { type: String, required: true },
    travelDate: { type: String, required: true },
    seats: { type: String, required: true },
    totalAmount: { type: Number, required: true },
    passengerName: { type: String, required: true },
    passengerPhone: { type: String, required: true },
    passengerEmail: { type: String, required: true },
    status: {
      type: String,
      enum: ["confirmed", "cancelled"],
      default: "confirmed",
    },
  },
  { timestamps: true }
);

export default mongoose.model<IBooking>("Booking", BookingSchema);