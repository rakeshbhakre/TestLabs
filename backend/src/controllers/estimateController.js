import { ApiError } from "../utils/ApiError.js";
import Project from "../models/Project.js";
import AssetModel from "../models/AssetModel.js";
import RateCard from "../models/RateCard.js";
import Estimate from "../models/Estimate.js";

import { computeBOQ } from "../services/boqService.js";
import { computeEstimate } from "../services/estimateService.js";

export async function createEstimate(req, res) {
  const { projectId, assetModelId } = req.body;

  if (!projectId || !assetModelId) {
    throw new ApiError(400, "projectId and assetModelId are required");
  }

  const project = await Project.findById(projectId);
  if (!project) throw new ApiError(404, "Project not found");

  const asset = await AssetModel.findById(assetModelId);
  if (!asset) throw new ApiError(404, "AssetModel not found");

  if (!asset.geometry?.surfaceAreaSqM || !asset.geometry?.volumeCuM) {
    throw new ApiError(400, "Please analyze model first (missing geometry)");
  }

  const rateCard = await RateCard.findOne({
    regionCode: project.regionCode,
    qualityTier: project.qualityTier,
    isActive: true,
  }).sort({ version: -1 });

  if (!rateCard) {
    throw new ApiError(404, "RateCard not found for this region/tier");
  }

  const boq = computeBOQ(asset.geometry);
  const { costing, timeline } = computeEstimate(boq, rateCard);

  // upsert estimate (one estimate per project+asset+ratecard)
  const estimate = await Estimate.findOneAndUpdate(
    { project: project._id, assetModel: asset._id, rateCard: rateCard._id },
    {
      project: project._id,
      assetModel: asset._id,
      rateCard: rateCard._id,
      boq,
      costing,
      timeline,
    },
    { new: true, upsert: true }
  );

  project.status = "estimated";
  await project.save();

  return res.json({
    success: true,
    message: "Estimate generated successfully",
    data: estimate,
  });
}
