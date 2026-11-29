import express from "express";
import {
  getAllConcessions,
  getAdminConcessions,
  addConcession,
  updateConcession,
  deleteConcession,
} from "../controllers/concessionControllers.js";
import { protectAdmin } from "../middleware/auth.js";

const concessionRouter = express.Router();

// Public / User routes
concessionRouter.get("/all", getAllConcessions);

// Admin routes
concessionRouter.get("/admin/all", protectAdmin, getAdminConcessions);
concessionRouter.post("/add", protectAdmin, addConcession);
concessionRouter.put("/:id", protectAdmin, updateConcession);
concessionRouter.delete("/:id", protectAdmin, deleteConcession);

export default concessionRouter;
