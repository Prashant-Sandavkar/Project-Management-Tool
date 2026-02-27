import express from "express";
import {
    createProject,
    getProjects,
    getProject,
    updateProject,
    deleteProject,
    addMember,
    getProjectAnalytics,
} from "../controllers/project.controller.js";
import protect from "../middleware/auth.middleware.js";
import isProjectMember from "../middleware/isProjectMember.middleware.js";
import { projectValidation } from "../utils/validators.js";

const router = express.Router();

router.use(protect);

// List all & create
router.route("/").get(getProjects).post(projectValidation, createProject);

// Single project routes — team access enforced
router.route("/:id")
    .get(isProjectMember, getProject)
    .put(isProjectMember, updateProject)
    .delete(isProjectMember, deleteProject);

router.post("/:id/members", isProjectMember, addMember);
router.get("/:id/analytics", isProjectMember, getProjectAnalytics);

export default router;
