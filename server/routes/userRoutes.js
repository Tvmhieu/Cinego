import express from "express";
import {
  getFavourites,
  getUserBookings,
  updateFavourite,
} from "../controllers/userControllers.js";
import { protectUser } from "../middleware/auth.js";

const userRouter = express.Router();

userRouter.use(protectUser);
userRouter.get("/bookings", getUserBookings);
userRouter.post("/update-favourite", updateFavourite);
userRouter.get("/favourites", getFavourites);

export default userRouter;
