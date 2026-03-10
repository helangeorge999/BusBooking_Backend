import mongoose, { Schema, Document } from "mongoose";

/**
 * Represents a bus available for booking.
 */
export interface IBus extends Document {
  /** Name or label of the bus (e.g. operator name). */
  name: string;
  /** Departure city or stop. */
  from: string;
  /** Arrival city or stop. */
  to: string;
  /** Scheduled departure time. */
  departureTime: string;
  /** Scheduled arrival time. */
  arrivalTime: string;
  /** Ticket price per seat. */
  price: number;
  /** Total number of seats on the bus. */
  totalSeats: number;
  /** Bus type (e.g. "AC", "Non-AC", "Sleeper"). */
  type: string;
  /** Average rating of the bus (0 - 5). */
  rating: number;
  /** Timestamp when the record was created. */
  createdAt: Date;
  /** Timestamp when the record was last updated. */
  updatedAt: Date;
}

/** Mongoose schema definition for {@link IBus}. */
const BusSchema = new Schema(
  {
    name: { type: String, required: true },
    from: { type: String, required: true },
    to: { type: String, required: true },
    departureTime: { type: String, required: true },
    arrivalTime: { type: String, required: true },
    price: { type: Number, required: true },
    totalSeats: { type: Number, default: 40 },
    type: { type: String, required: true },
    rating: { type: Number, default: 4.0, min: 0, max: 5 },
  },
  { timestamps: true }
);

export default mongoose.model<IBus>("Bus", BusSchema);