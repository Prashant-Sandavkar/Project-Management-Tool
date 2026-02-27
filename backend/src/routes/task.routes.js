import express from "express";
import {
    createTask,
    getTasks,
    getTask,
    updateTask,
    reorderTasks,
    deleteTask,
} from "../controllers/task.controller.js";
import protect from "../middleware/auth.middleware.js";
import { taskValidation } from "../utils/validators.js";

const router = express.Router();

router.use(protect);

router.route("/").get(getTasks).post(taskValidation, createTask);

router.put("/reorder", reorderTasks);

router.route("/:id").get(getTask).put(updateTask).delete(deleteTask);

export default router;
