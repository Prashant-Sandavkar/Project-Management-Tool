import { validationResult } from "express-validator";
import Task from "../models/Task.js";

// @desc    Create task
// @route   POST /api/tasks
export const createTask = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ message: errors.array()[0].msg });
        }

        const { projectId, title, description, assignee, status, priority, startDate, dueDate } =
            req.body;

        // Get the max order for that project+status
        const maxOrderTask = await Task.findOne({ projectId, status: status || "todo" })
            .sort("-order")
            .select("order");
        const order = maxOrderTask ? maxOrderTask.order + 1 : 0;

        const task = await Task.create({
            projectId,
            title,
            description,
            assignee,
            status,
            priority,
            startDate,
            dueDate,
            order,
        });

        await task.populate("assignee", "name email");

        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get tasks for a project
// @route   GET /api/tasks?projectId=xxx
export const getTasks = async (req, res) => {
    try {
        const { projectId } = req.query;

        if (!projectId) {
            return res.status(400).json({ message: "projectId query param is required" });
        }

        const tasks = await Task.find({ projectId })
            .populate("assignee", "name email")
            .sort("order");

        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
export const getTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id).populate("assignee", "name email");

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        res.json(task);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
export const updateTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        const allowedFields = [
            "title",
            "description",
            "assignee",
            "status",
            "priority",
            "startDate",
            "dueDate",
            "order",
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                task[field] = req.body[field];
            }
        });

        await task.save();
        await task.populate("assignee", "name email");

        res.json(task);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Batch update task positions (for drag & drop)
// @route   PUT /api/tasks/reorder
export const reorderTasks = async (req, res) => {
    try {
        const { tasks } = req.body; // [{ _id, status, order }]

        if (!Array.isArray(tasks)) {
            return res.status(400).json({ message: "Tasks array is required" });
        }

        const bulkOps = tasks.map((t) => ({
            updateOne: {
                filter: { _id: t._id },
                update: { $set: { status: t.status, order: t.order } },
            },
        }));

        await Task.bulkWrite(bulkOps);

        res.json({ message: "Tasks reordered" });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
export const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        await Task.findByIdAndDelete(task._id);

        res.json({ message: "Task deleted" });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};
