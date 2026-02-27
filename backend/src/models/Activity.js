import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project" },
        action: { type: String, required: true },
        entityType: { type: String, enum: ["project", "task", "comment", "label", "member"], required: true },
        entityId: { type: mongoose.Schema.Types.ObjectId },
        details: { type: String },
    },
    { timestamps: true }
);

activitySchema.index({ projectId: 1, createdAt: -1 });

export default mongoose.model("Activity", activitySchema);
