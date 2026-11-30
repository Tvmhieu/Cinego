import express from "express";
import {
  createBooking,
  getOccupiedSeats,
  getBookingById,
  sepayWebhook,
  cancelBooking,
} from "../controllers/bookingControllers.js";
import { protectUser } from "../middleware/auth.js";

const bookingRouter = express.Router();

bookingRouter.post("/create", protectUser, createBooking);
bookingRouter.get("/seats/:showId", getOccupiedSeats);
bookingRouter.get("/detail/:bookingId", getBookingById);
bookingRouter.post("/sepay-webhook", sepayWebhook);
bookingRouter.post("/cancel/:bookingId", protectUser, cancelBooking);

export default bookingRouter;
