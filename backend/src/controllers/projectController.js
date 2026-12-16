import { ApiError } from "../utils/ApiError.js";
import { hashPassword } from "../utils/password.js";
import Project from "../models/Project.js";
import User from "../models/User.js";

// Helper to get or create a default demo user
async function getDefaultUser() {
  let user = await User.findOne({ email: "demo@testlabs.com" });
  if (!user) {
    user = await User.create({
      name: "Demo User",
      email: "demo@testlabs.com",
      passwordHash: hashPassword(process.env.DEMO_USER_PASSWORD || "demo"),
      role: "user",
    });
  }
  return user;
}

// GET /projects - Get all projects
export async function getAllProjects(req, res) {
  const user = await getDefaultUser();
  const projects = await Project.find({ owner: user._id })
    .sort({ createdAt: -1 })
    .lean();

  return res.json({
    success: true,
    data: projects,
  });
}

// GET /projects/:id - Get project by ID
export async function getProjectById(req, res) {
  const { id } = req.params;
  const user = await getDefaultUser();

  const project = await Project.findOne({ _id: id, owner: user._id }).lean();

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  return res.json({
    success: true,
    data: project,
  });
}

// POST /projects - Create new project
export async function createProject(req, res) {
  const { title, description, regionCode, qualityTier } = req.body;

  if (!title) {
    throw new ApiError(400, "Title is required");
  }

  const user = await getDefaultUser();

  const project = await Project.create({
    owner: user._id,
    title,
    description: description || "",
    regionCode: regionCode || "IN-PN",
    qualityTier: qualityTier || "standard",
    status: "draft",
  });

  return res.status(201).json({
    success: true,
    message: "Project created successfully",
    data: project,
  });
}

// PUT /projects/:id - Update project
export async function updateProject(req, res) {
  const { id } = req.params;
  const updates = req.body;
  const user = await getDefaultUser();

  const project = await Project.findOne({ _id: id, owner: user._id });

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  // Update allowed fields
  if (updates.title !== undefined) project.title = updates.title;
  if (updates.description !== undefined) project.description = updates.description;
  if (updates.regionCode !== undefined) project.regionCode = updates.regionCode;
  if (updates.qualityTier !== undefined) project.qualityTier = updates.qualityTier;
  if (updates.status !== undefined) project.status = updates.status;

  await project.save();

  return res.json({
    success: true,
    message: "Project updated successfully",
    data: project,
  });
}

// DELETE /projects/:id - Delete project
export async function deleteProject(req, res) {
  const { id } = req.params;
  const user = await getDefaultUser();

  const project = await Project.findOneAndDelete({ _id: id, owner: user._id });

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  return res.json({
    success: true,
    message: "Project deleted successfully",
  });
}

