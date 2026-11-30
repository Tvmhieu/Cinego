import express from "express";
import {
  register,
  login,
  googleLogin,
  getMe,
  forgotPassword,
  resetPassword,
} from "../controllers/authControllers.js";
import { protectUser } from "../middleware/auth.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/google", googleLogin);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.get("/me", protectUser, getMe);

export default router;
