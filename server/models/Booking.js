import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    user: { type: String, required: true, ref: "User" },
    show: { type: String, required: true, ref: "Show" },
    amount: { type: Number, required: true },
    seatAmount: { type: Number, default: 0 },
    concessionAmount: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    bookedSeats: { type: Array, required: true },
    concessions: [
      {
        item: { type: mongoose.Schema.Types.ObjectId, ref: "Concession" },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true },
      },
    ],
    voucher: {
      code: { type: String, default: null },
      discountAmount: { type: Number, default: 0 },
    },
    isPaid: { type: Boolean, default: false },
    paymentLink: { type: String },
    bookingCode: { type: String },
    customerName: { type: String, required: true },
    customerPhone: { type: String, required: true },
    isCancelled: { type: Boolean, default: false },
    cancellationReason: { type: String, default: "" },
    isCheckedIn: { type: Boolean, default: false },
    refundVoucher: { type: String, default: null },
    refundAmount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
