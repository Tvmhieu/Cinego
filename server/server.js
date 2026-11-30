import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "./configs/db.js";
import { serve } from "inngest/express";
import { inngest, functions } from "./inngest/index.js";
import showRouter from "./routes/showRoutes.js";
import bookingRouter from "./routes/bookingRoutes.js";
import adminRouter from "./routes/adminRoutes.js";
import userRouter from "./routes/userRoutes.js";
import roomRouter from "./routes/roomRoutes.js";
import concessionRouter from "./routes/concessionRoutes.js";
import voucherRouter from "./routes/voucherRoutes.js";
import authRouter from "./routes/authRoutes.js";
import Booking from "./models/Booking.js";
import Show from "./models/Show.js";
import { seedInitialData } from "./utils/seedData.js";

const app = express();
const port = process.env.PORT || 3000;

await connectDB();
await seedInitialData();

// Middleware
app.use(express.json());
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      process.env.CLIENT_URL || "https://cinego.vercel.app",
      "https://cinego-56dg.vercel.app",
      "https://cinego-lemon.vercel.app",
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  }),
);

// API Routes
app.get("/", (req, res) => res.send("CineGo Server is Live!"));
app.use("/api/auth", authRouter);
app.use("/api/inngest", serve({ client: inngest, functions }));
app.use("/api/show", showRouter);
app.use("/api/booking", bookingRouter);
app.use("/api/admin", adminRouter);
app.use("/api/user", userRouter);
app.use("/api/room", roomRouter);
app.use("/api/concession", concessionRouter);
app.use("/api/voucher", voucherRouter);

// Fallback background cleanup for unpaid expired bookings (checks every 60s)
setInterval(async () => {
  try {
    const expiredThreshold = new Date(Date.now() - 10 * 60 * 1000); // 10 minutes ago
    const expiredBookings = await Booking.find({
      isPaid: false,
      isCancelled: false,
      createdAt: { $lt: expiredThreshold },
    });

    for (const booking of expiredBookings) {
      booking.isCancelled = true;
      booking.cancellationReason = "Hết hạn thanh toán (tự động hủy sau 10 phút)";
      await booking.save();

      // Release occupied seats atomically
      const unsetSeats = {};
      booking.bookedSeats.forEach((seat) => {
        unsetSeats[`occupiedSeats.${seat}`] = 1;
      });
      if (Object.keys(unsetSeats).length > 0) {
        await Show.findByIdAndUpdate(booking.show, { $unset: unsetSeats });
      }
    }
  } catch (err) {
    console.error("Auto-cancel expired bookings error:", err.message);
  }
}, 60000);

app.listen(port, () =>
  console.log(`Server listening at http://localhost:${port}`),
);
