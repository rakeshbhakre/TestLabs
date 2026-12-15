import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },

    location: {
      country: { type: String, default: "India" },
      state: { type: String, default: "" },
      city: { type: String, default: "" },
      pincode: { type: String, default: "" },
    },

    // used for rate-card selection
    regionCode: {
      type: String,
      default: "IN-PN", // example: Pune
      index: true,
    },

    // economy / standard / premium for what-if scenario
    qualityTier: {
      type: String,
      enum: ["economy", "standard", "premium"],
      default: "standard",
      index: true,
    },

    status: {
      type: String,
      enum: ["draft", "analyzing", "estimated", "maintenance_active"],
      default: "draft",
      index: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Project", projectSchema);
