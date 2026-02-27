import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
    {
        taskId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Task",
            required: true,
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        content: {
            type: String,
            required: [true, "Comment content is required"],
            maxlength: 2000,
        },
    },
    { timestamps: true }
);

commentSchema.index({ taskId: 1 });

export default mongoose.model("Comment", commentSchema);
