import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Project name is required"],
            trim: true,
            maxlength: 100,
        },
        description: {
            type: String,
            default: "",
            maxlength: 500,
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        members: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
        ],
        color: {
            type: String,
            default: "#f97316",
        },
    },
    { timestamps: true }
);

export default mongoose.model("Project", projectSchema);
