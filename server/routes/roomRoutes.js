import express from "express";
import { addRoom, getAllRooms, deleteRoom, updateRoom, getRoomStats } from "../controllers/roomControllers.js";
import { protectAdmin } from "../middleware/auth.js";

const roomRouter = express.Router();

// Only admin can add, update, delete or view stats for rooms
roomRouter.post("/add", protectAdmin, addRoom);
roomRouter.get("/all", getAllRooms); // Public for seat layouts and booking
roomRouter.delete("/:roomId", protectAdmin, deleteRoom);
roomRouter.put("/:roomId", protectAdmin, updateRoom);
roomRouter.get("/stats/:roomId", protectAdmin, getRoomStats);

export default roomRouter;
