import express from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { createEstimate } from "../controllers/estimateController.js";

const router = express.Router();

// POST /estimate
router.post("/estimate", asyncHandler(createEstimate));

export default router;
