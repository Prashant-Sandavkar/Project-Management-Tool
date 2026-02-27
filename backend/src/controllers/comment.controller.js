import { validationResult } from "express-validator";
import Comment from "../models/Comment.js";

// @desc    Create comment
// @route   POST /api/comments
export const createComment = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ message: errors.array()[0].msg });
        }

        const { taskId, content } = req.body;

        const comment = await Comment.create({
            taskId,
            userId: req.user._id,
            content,
        });

        await comment.populate("userId", "name email");

        res.status(201).json(comment);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get comments for a task
// @route   GET /api/comments?taskId=xxx
export const getComments = async (req, res) => {
    try {
        const { taskId } = req.query;

        if (!taskId) {
            return res.status(400).json({ message: "taskId query param is required" });
        }

        const comments = await Comment.find({ taskId })
            .populate("userId", "name email")
            .sort("-createdAt");

        res.json(comments);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:id
export const deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({ message: "Comment not found" });
        }

        // Only the author can delete
        if (comment.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }

        await Comment.findByIdAndDelete(comment._id);

        res.json({ message: "Comment deleted" });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};
