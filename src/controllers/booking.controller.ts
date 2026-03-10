import { Request, Response } from "express";
import Booking from "../models/booking.model";
import Bus from "../models/bus.model";

/**
 * Controller handling booking creation, retrieval, and cancellation.
 */
export class BookingController {
  /**
   * Creates a new booking for the authenticated user.
   * @route POST /api/bookings
   */
  async create(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const { busId, from, to, travelDate, seats, totalAmount, passengerName, passengerPhone, passengerEmail } = req.body;

      if (!busId) {
        res.status(400).json({ success: false, message: "busId is required" });
        return;
      }

      // Verify bus exists
      const bus = await Bus.findById(busId);
      if (!bus) {
        res.status(404).json({ success: false, message: "Bus not found" });
        return;
      }

      // Generate booking ID
      const bookingId = `BK${Date.now()}`;

      const booking = await Booking.create({
        userId,
        busId,
        bookingId,
        from,
        to,
        travelDate,
        seats,
        totalAmount,
        passengerName,
        passengerPhone,
        passengerEmail,
      });

      res.status(201).json({ success: true, data: booking });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message || "Failed to create booking" });
    }
  }

  /**
   * Retrieves all bookings for the authenticated user.
   * @route GET /api/bookings/my-bookings
   */
  async getUserBookings(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const bookings = await Booking.find({ userId })
        .populate("busId")
        .sort({ createdAt: -1 });

      res.json({ success: true, data: bookings });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || "Failed to fetch bookings" });
    }
  }

  /**
   * Returns booked seat numbers for a given bus and travel date.
   * @route GET /api/bookings/booked-seats?busId=...&travelDate=...
   */
  async getBookedSeats(req: Request, res: Response): Promise<void> {
    try {
      const { busId, travelDate } = req.query;
      if (!busId || !travelDate) {
        res.status(400).json({ success: false, message: "busId and travelDate are required" });
        return;
      }

      const bookings = await Booking.find({
        busId,
        travelDate,
        status: "confirmed",
      }).select("seats");

      const bookedSeats = bookings
        .flatMap((b) => b.seats.split(",").map((s) => parseInt(s.trim(), 10)))
        .filter((n) => !isNaN(n));

      res.json({ success: true, data: bookedSeats });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || "Failed to fetch booked seats" });
    }
  }

  /**
   * Retrieves all bookings with populated user and bus data. Admin only.
   * @route GET /api/bookings
   */
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const bookings = await Booking.find()
        .populate("userId", "name email")
        .populate("busId")
        .sort({ createdAt: -1 });

      res.json({ success: true, data: bookings });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || "Failed to fetch bookings" });
    }
  }

  /**
   * Cancels a booking owned by the authenticated user.
   * @route PATCH /api/bookings/:id/cancel
   */
  async cancel(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      const booking = await Booking.findById(id);
      if (!booking) {
        res.status(404).json({ success: false, message: "Booking not found" });
        return;
      }

      if (booking.userId.toString() !== userId) {
        res.status(403).json({ success: false, message: "Not authorized" });
        return;
      }

      booking.status = "cancelled";
      await booking.save();

      res.json({ success: true, data: booking });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || "Failed to cancel booking" });
    }
  }
}