import Project from "../models/Project.js";

/**
 * isProjectMember middleware
 * Ensures the requesting user is a member (or owner) of the project.
 * Checks project from :id param or ?projectId query.
 */
const isProjectMember = async (req, res, next) => {
    try {
        const projectId = req.params.id || req.query.projectId || req.body.projectId;

        if (!projectId) {
            return res.status(400).json({ message: "Project ID is required" });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }

        const userId = req.user._id.toString();
        const isOwner = project.owner.toString() === userId;
        const isMember = project.members.some(
            (m) => m.toString() === userId
        );

        // Admins always have access
        if (!isOwner && !isMember && req.user.role !== "admin") {
            return res.status(403).json({
                message: "Forbidden: You are not a member of this project",
            });
        }

        req.project = project;
        next();
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

export default isProjectMember;
