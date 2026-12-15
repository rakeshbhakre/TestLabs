import path from "path";
import fs from "fs";
import { ApiError } from "../utils/ApiError.js";
import Project from "../models/Project.js";
import AssetModel from "../models/AssetModel.js";

import { saveModelFileMeta } from "../services/storageService.js";
import {
  extractGeometryFromModel,
  analyzeStructuralStress,
  thermalAnalysis,
  optimizeInteriorLayout,
  estimateMaterials,
  analyzeLighting,
  acousticAnalysis,
  accessibilityAudit,
  growthPlanning,
  environmentalImpact,
  generateARMetrics,
} from "../services/geometryService.js";

export async function uploadModel(req, res) {
  const { projectId } = req.body;
  if (!projectId) throw new ApiError(400, "projectId is required");
  if (!req.file) throw new ApiError(400, "model file is required");

  const project = await Project.findById(projectId);
  if (!project) throw new ApiError(404, "Project not found");

  const fileMeta = saveModelFileMeta(req.file);

  const asset = await AssetModel.create({
    project: project._id,
    file: fileMeta,
  });

  project.status = "draft";
  await project.save();

  return res.json({
    success: true,
    message: "Model uploaded successfully",
    data: {
      assetModelId: asset._id,
      file: asset.file,
    },
  });
}

export async function analyzeModel(req, res) {
  const { assetModelId } = req.body;
  if (!assetModelId) throw new ApiError(400, "assetModelId is required");

  const asset = await AssetModel.findById(assetModelId);
  if (!asset) throw new ApiError(404, "AssetModel not found");

  // Extract geometry
  const fullPath = asset.file.url; // local file path
  const geometry = await extractGeometryFromModel(fullPath);

  asset.geometry = {
    ...asset.geometry,
    ...geometry,
    extractedAt: new Date(),
  };
  await asset.save();

  return res.json({
    success: true,
    message: "Model analyzed successfully",
    data: {
      assetModelId: asset._id,
      geometry: asset.geometry,
    },
  });
}

/**
 * COMPREHENSIVE ADVANCED ANALYSIS
 * Runs all advanced analyses on the geometry
 */
export async function runAdvancedAnalysis(req, res) {
  const { assetModelId } = req.body;
  if (!assetModelId) throw new ApiError(400, "assetModelId is required");

  const asset = await AssetModel.findById(assetModelId);
  if (!asset) throw new ApiError(404, "AssetModel not found");
  if (!asset.geometry || !asset.geometry.surfaceAreaSqM) {
    throw new ApiError(400, "Please analyze model geometry first");
  }

  const geometry = asset.geometry;

  // Run all analyses in parallel
  const [
    structural,
    thermal,
    interior,
    materials,
    lighting,
    acoustic,
    accessibility,
    growth,
    environmental,
    arMetrics,
  ] = await Promise.all([
    analyzeStructuralStress(geometry),
    thermalAnalysis(geometry),
    optimizeInteriorLayout(geometry),
    estimateMaterials(geometry),
    analyzeLighting(geometry),
    acousticAnalysis(geometry),
    accessibilityAudit(geometry),
    growthPlanning(geometry),
    environmentalImpact(geometry),
    generateARMetrics(geometry),
  ]);

  const analysis = {
    structural,
    thermal,
    interior,
    materials,
    lighting,
    acoustic,
    accessibility,
    growth,
    environmental,
    arMetrics,
    analyzedAt: new Date(),
  };

  // Save analysis to asset
  asset.analysis = analysis;
  await asset.save();

  return res.json({
    success: true,
    message: "Advanced analysis completed",
    data: {
      assetModelId: asset._id,
      analysis,
    },
  });
}

/**
 * GET /model-file/:assetModelId
 * Serve the 3D model file for download/viewing
 */
export async function getModelFile(req, res) {
  const { assetModelId } = req.params;
  if (!assetModelId) throw new ApiError(400, "assetModelId is required");

  const asset = await AssetModel.findById(assetModelId);
  if (!asset) throw new ApiError(404, "AssetModel not found");
  if (!asset.file || !asset.file.url) throw new ApiError(404, "Model file not found");

  const filePath = asset.file.url;

  // Verify file exists
  if (!fs.existsSync(filePath)) {
    throw new ApiError(404, "Model file not found on server");
  }

  // Get file extension to set proper content type
  const ext = path.extname(filePath).toLowerCase();
  let contentType = "application/octet-stream";
  
  if (ext === ".glb") {
    contentType = "model/gltf-binary";
  } else if (ext === ".gltf") {
    contentType = "application/json";
  }

  res.setHeader("Content-Type", contentType);
  res.setHeader("Content-Disposition", `inline; filename="${asset.file.filename}"`);

  // Stream the file
  const fileStream = fs.createReadStream(filePath);
  fileStream.pipe(res);

  fileStream.on("error", (error) => {
    console.error("Error streaming model file:", error);
    res.status(500).json({ success: false, message: "Error reading file" });
  });
}
