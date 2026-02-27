import { validationResult } from "express-validator";
import User from "../models/User.js";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import Comment from "../models/Comment.js";

// @desc    Get current user profile
// @route   GET /api/users/me
export const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Update current user profile
// @route   PUT /api/users/me
export const updateProfile = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ message: errors.array()[0].msg });
        }

        const { name, email } = req.body;

        // Check email uniqueness if changed
        if (email && email !== req.user.email) {
            const existing = await User.findOne({ email });
            if (existing) {
                return res.status(400).json({ message: "Email already in use" });
            }
        }

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (name) user.name = name;
        if (email) user.email = email;

        await user.save();

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            avatar: user.avatar,
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Change password
// @route   PUT /api/users/change-password
export const changePassword = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ message: errors.array()[0].msg });
        }

        const { currentPassword, newPassword } = req.body;

        const user = await User.findById(req.user._id).select("+password");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Verify current password
        const isMatch = await user.comparePassword(currentPassword);
        if (!isMatch) {
            return res.status(401).json({ message: "Current password is incorrect" });
        }

        // Set new password — will be hashed by pre-save hook
        user.password = newPassword;
        await user.save();

        res.json({ message: "Password changed successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Delete own account
// @route   DELETE /api/users/me
export const deleteAccount = async (req, res) => {
    try {
        const userId = req.user._id;

        // Remove user from all project member lists
        await Project.updateMany(
            { members: userId },
            { $pull: { members: userId } }
        );

        // Delete projects owned by this user
        const ownedProjects = await Project.find({ owner: userId });
        const ownedProjectIds = ownedProjects.map((p) => p._id);

        // Delete all tasks in owned projects
        await Task.deleteMany({ projectId: { $in: ownedProjectIds } });

        // Delete all comments by this user
        await Comment.deleteMany({ userId: userId });

        // Delete owned projects
        await Project.deleteMany({ owner: userId });

        // Delete the user
        await User.findByIdAndDelete(userId);

        res.json({ message: "Account deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};
