import Project from "../models/Project.js";
import Task from "../models/Task.js";

// @desc    Global search across projects and tasks
// @route   GET /api/search?q=keyword
export const globalSearch = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q || q.trim().length < 2) {
            return res.json({ projects: [], tasks: [] });
        }

        const regex = new RegExp(q.trim(), "i");
        const userId = req.user._id;

        // Search projects user owns or is member of
        const projects = await Project.find({
            $and: [
                { $or: [{ owner: userId }, { members: userId }] },
                { $or: [{ name: regex }, { description: regex }] },
            ],
        })
            .select("name description color")
            .limit(5);

        // Get user's project IDs
        const userProjects = await Project.find({
            $or: [{ owner: userId }, { members: userId }],
        }).select("_id");
        const projectIds = userProjects.map((p) => p._id);

        // Search tasks within user's projects
        const tasks = await Task.find({
            projectId: { $in: projectIds },
            $or: [{ title: regex }, { description: regex }],
        })
            .select("title status priority projectId")
            .populate("projectId", "name")
            .limit(8);

        res.json({ projects, tasks });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};
