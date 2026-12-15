import express from "express";
import { uploadModelFile } from "../middleware/uploadMiddleware.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import {
  uploadModel,
  analyzeModel,
  runAdvancedAnalysis,
  getModelFile,
} from "../controllers/modelController.js";

const router = express.Router();

// POST /upload-model
router.post(
  "/upload-model",
  uploadModelFile.single("model"),
  asyncHandler(uploadModel)
);

// GET /model-file/:assetModelId
router.get("/model-file/:assetModelId", asyncHandler(getModelFile));

// POST /analyze-model
router.post("/analyze-model", asyncHandler(analyzeModel));

// POST /advanced-analysis
router.post("/advanced-analysis", asyncHandler(runAdvancedAnalysis));

export default router;
