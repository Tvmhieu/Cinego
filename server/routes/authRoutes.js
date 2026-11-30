import express from "express";
import { register, login, googleLogin, getMe } from "../controllers/authControllers.js";
import { protectUser } from "../middleware/auth.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/google", googleLogin);
router.get("/me", protectUser, getMe);

export default router;
