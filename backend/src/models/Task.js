import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
    {
        projectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            required: true,
        },
        title: {
            type: String,
            required: [true, "Task title is required"],
            trim: true,
            maxlength: 200,
        },
        description: {
            type: String,
            default: "",
            maxlength: 1000,
        },
        assignee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
        status: {
            type: String,
            enum: ["todo", "inprogress", "done"],
            default: "todo",
        },
        priority: {
            type: String,
            enum: ["low", "medium", "high"],
            default: "medium",
        },
        startDate: {
            type: Date,
            default: null,
        },
        dueDate: {
            type: Date,
            default: null,
        },
        order: {
            type: Number,
            default: 0,
        },
        labels: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Label",
            },
        ],
    },
    { timestamps: true }
);

// Index for efficient queries
taskSchema.index({ projectId: 1, status: 1 });

export default mongoose.model("Task", taskSchema);
