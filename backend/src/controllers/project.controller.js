import { validationResult } from "express-validator";
import Project from "../models/Project.js";
import Task from "../models/Task.js";

// @desc    Create project
// @route   POST /api/projects
export const createProject = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ message: errors.array()[0].msg });
        }

        const { name, description, color } = req.body;

        const project = await Project.create({
            name,
            description,
            color,
            owner: req.user._id,
            members: [req.user._id],
        });

        await project.populate("members", "name email");

        res.status(201).json(project);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get all projects for user
// @route   GET /api/projects
export const getProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            members: req.user._id,
        })
            .populate("owner", "name email")
            .populate("members", "name email")
            .sort("-createdAt");

        res.json(projects);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get single project
// @route   GET /api/projects/:id
export const getProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate("owner", "name email")
            .populate("members", "name email");

        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }

        // Check membership
        const isMember = project.members.some(
            (m) => m._id.toString() === req.user._id.toString()
        );
        if (!isMember) {
            return res.status(403).json({ message: "Not a member of this project" });
        }

        res.json(project);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Update project
// @route   PUT /api/projects/:id
export const updateProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }

        if (project.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Only owner can update project" });
        }

        const { name, description, color, members } = req.body;
        if (name) project.name = name;
        if (description !== undefined) project.description = description;
        if (color) project.color = color;
        if (members) project.members = members;

        await project.save();
        await project.populate("members", "name email");
        await project.populate("owner", "name email");

        res.json(project);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
export const deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }

        if (project.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Only owner can delete project" });
        }

        // Delete all tasks in this project
        await Task.deleteMany({ projectId: project._id });
        await Project.findByIdAndDelete(project._id);

        res.json({ message: "Project deleted" });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Add member to project
// @route   POST /api/projects/:id/members
export const addMember = async (req, res) => {
    try {
        const { userId } = req.body;
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }

        if (project.members.includes(userId)) {
            return res.status(400).json({ message: "User is already a member" });
        }

        project.members.push(userId);
        await project.save();
        await project.populate("members", "name email");

        res.json(project);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get project analytics
// @route   GET /api/projects/:id/analytics
export const getProjectAnalytics = async (req, res) => {
    try {
        const projectId = req.params.id;

        const tasks = await Task.find({ projectId }).populate("assignee", "name email");

        const totalTasks = tasks.length;
        const todoCount = tasks.filter((t) => t.status === "todo").length;
        const inProgressCount = tasks.filter((t) => t.status === "inprogress").length;
        const doneCount = tasks.filter((t) => t.status === "done").length;

        const completionRate = totalTasks > 0 ? Math.round((doneCount / totalTasks) * 100) : 0;

        // Tasks by priority
        const highPriority = tasks.filter((t) => t.priority === "high").length;
        const mediumPriority = tasks.filter((t) => t.priority === "medium").length;
        const lowPriority = tasks.filter((t) => t.priority === "low").length;

        // Overdue tasks
        const now = new Date();
        const overdueTasks = tasks.filter(
            (t) => t.dueDate && new Date(t.dueDate) < now && t.status !== "done"
        ).length;

        // Tasks by assignee
        const tasksByAssignee = {};
        tasks.forEach((t) => {
            const key = t.assignee ? t.assignee.name : "Unassigned";
            if (!tasksByAssignee[key]) {
                tasksByAssignee[key] = { todo: 0, inprogress: 0, done: 0 };
            }
            tasksByAssignee[key][t.status]++;
        });

        // Tasks created over time (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const recentTasks = tasks.filter((t) => new Date(t.createdAt) >= thirtyDaysAgo);

        const tasksByDate = {};
        recentTasks.forEach((t) => {
            const date = new Date(t.createdAt).toISOString().split("T")[0];
            tasksByDate[date] = (tasksByDate[date] || 0) + 1;
        });

        res.json({
            totalTasks,
            statusBreakdown: { todo: todoCount, inprogress: inProgressCount, done: doneCount },
            completionRate,
            priorityBreakdown: { high: highPriority, medium: mediumPriority, low: lowPriority },
            overdueTasks,
            tasksByAssignee,
            tasksByDate,
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};
