import Activity from "../models/Activity.js";

// @desc    Get activity log (global or per project)
// @route   GET /api/activity?projectId=xxx&limit=30
export const getActivities = async (req, res) => {
    try {
        const { projectId, limit = 30 } = req.query;
        const query = projectId ? { projectId } : { userId: req.user._id };

        const activities = await Activity.find(query)
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .populate("userId", "name email")
            .populate("projectId", "name");

        res.json(activities);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};
