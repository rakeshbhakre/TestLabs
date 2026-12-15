import express from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} from "../controllers/projectController.js";

const router = express.Router();

// GET /projects
router.get("/projects", asyncHandler(getAllProjects));

// GET /projects/:id
router.get("/projects/:id", asyncHandler(getProjectById));

// POST /projects
router.post("/projects", asyncHandler(createProject));

// PUT /projects/:id
router.put("/projects/:id", asyncHandler(updateProject));

// DELETE /projects/:id
router.delete("/projects/:id", asyncHandler(deleteProject));

export default router;

