import express from "express";
import { adminAuth } from "../middleware/adminAuth.js";
import { getTodayActivity } from "../controllers/adminDashboard.controller.js";

const router = express.Router();

router.get("/today-activity", adminAuth, getTodayActivity);

export default router;
