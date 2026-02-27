import Label from "../models/Label.js";
import Activity from "../models/Activity.js";

// @desc    Get labels for a project
// @route   GET /api/labels?projectId=xxx
export const getLabels = async (req, res) => {
    try {
        const labels = await Label.find({ projectId: req.query.projectId }).sort("name");
        res.json(labels);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Create a label
// @route   POST /api/labels
export const createLabel = async (req, res) => {
    try {
        const { name, color, projectId } = req.body;
        const label = await Label.create({ name, color, projectId });
        await Activity.create({
            userId: req.user._id,
            projectId,
            action: "created",
            entityType: "label",
            entityId: label._id,
            details: `Created label "${name}"`,
        });
        res.status(201).json(label);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Delete a label
// @route   DELETE /api/labels/:id
export const deleteLabel = async (req, res) => {
    try {
        const label = await Label.findByIdAndDelete(req.params.id);
        if (!label) return res.status(404).json({ message: "Label not found" });
        res.json({ message: "Label deleted" });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};
