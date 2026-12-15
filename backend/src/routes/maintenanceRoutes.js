import express from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import {
  streamSensorData,
  predictMaintenance,
} from "../controllers/maintenanceController.js";

const router = express.Router();

// POST /maintenance/stream
router.post("/maintenance/stream", asyncHandler(streamSensorData));

// POST /maintenance/predict
router.post("/maintenance/predict", asyncHandler(predictMaintenance));

export default router;
