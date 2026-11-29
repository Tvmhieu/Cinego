import mongoose from "mongoose";

const voucherSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    discountType: {
      type: String,
      enum: ["percentage", "fixed"],
      default: "percentage",
    },
    discountValue: { type: Number, required: true }, // % or fixed amount (VNĐ)
    maxDiscount: { type: Number, default: 0 }, // max discount in VNĐ for percentage type (0 = no limit)
    minOrderAmount: { type: Number, default: 0 }, // min total order to apply
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date, required: true },
    usageLimit: { type: Number, default: 100 },
    usedCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    targetUser: { type: String, default: null }, // If set, only this userId can use it (e.g. for refund vouchers)
  },
  { timestamps: true }
);

const Voucher = mongoose.model("Voucher", voucherSchema);

export default Voucher;
