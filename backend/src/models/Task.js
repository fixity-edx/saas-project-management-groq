import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    keywords: { type: String, default: "" },

    description: { type: String, default: "" }, // AI generated description
    aiSummary: { type: String, default: "" },   // AI generated summary of updates

    status: { type: String, enum: ["pending","in_progress","completed"], default: "pending" },

    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Task", taskSchema);
