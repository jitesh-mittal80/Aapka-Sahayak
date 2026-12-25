import express from "express";
import { markComplaintResolved } from "../controllers/complaint.controller.js";
import { adminAuth } from "../middleware/adminAuth.js";

const router = express.Router();

router.post("/:id/mark-resolved", adminAuth, markComplaintResolved);

export default router;