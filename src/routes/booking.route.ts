/**
 * Booking routes for creating, listing, and cancelling bookings.
 * User routes require authentication; admin routes also require admin role.
 * Mounted at `/api/bookings`.
 * @module booking.route
 */
import { Router } from "express";
import { BookingController } from "../controllers/booking.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorizeAdmin } from "../middleware/authorized.middleware";

const router = Router();
const controller = new BookingController();

// User routes
router.post("/", authenticate, controller.create.bind(controller));
router.get("/my-bookings", authenticate, controller.getUserBookings.bind(controller));
router.patch("/:id/cancel", authenticate, controller.cancel.bind(controller));

// Public route (no auth needed - anyone browsing seats should see which are taken)
router.get("/booked-seats", controller.getBookedSeats.bind(controller));

// Admin routes
router.get("/", authenticate, authorizeAdmin, controller.getAll.bind(controller));

export default router;