import express from "express";
import {
  getAvailableVouchers,
  verifyVoucher,
  getAllVouchersAdmin,
  createVoucher,
  updateVoucher,
  deleteVoucher,
} from "../controllers/voucherControllers.js";
import { protectAdmin } from "../middleware/auth.js";

const voucherRouter = express.Router();

// User routes
voucherRouter.get("/available", getAvailableVouchers);
voucherRouter.post("/verify", verifyVoucher);

// Admin routes
voucherRouter.get("/admin/all", protectAdmin, getAllVouchersAdmin);
voucherRouter.post("/add", protectAdmin, createVoucher);
voucherRouter.put("/:id", protectAdmin, updateVoucher);
voucherRouter.delete("/:id", protectAdmin, deleteVoucher);

export default voucherRouter;
