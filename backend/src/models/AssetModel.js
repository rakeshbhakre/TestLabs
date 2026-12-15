import mongoose from "mongoose";

const assetModelSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },

    file: {
      filename: { type: String, required: true },
      originalName: { type: String, required: true },
      mimeType: { type: String, default: "model/gltf-binary" },
      sizeBytes: { type: Number, default: 0 },
      storageProvider: { type: String, enum: ["local", "s3"], default: "local" },
      url: { type: String, required: true }, // local path or S3 URL
    },

    // Geometry extracted from model (your analysis output)
    geometry: {
      surfaceAreaSqM: { type: Number, default: 0 },
      volumeCuM: { type: Number, default: 0 },

      boundingBox: {
        widthM: { type: Number, default: 0 },
        heightM: { type: Number, default: 0 },
        depthM: { type: Number, default: 0 },
      },

      // optional: count extracted components
      components: {
        floors: { type: Number, default: 0 },
        walls: { type: Number, default: 0 },
        doors: { type: Number, default: 0 },
        windows: { type: Number, default: 0 },
        beams: { type: Number, default: 0 },
        columns: { type: Number, default: 0 },
      },

      extractedAt: { type: Date, default: null },
    },

    // Advanced analyses
    analysis: {
      structural: mongoose.Schema.Types.Mixed,
      thermal: mongoose.Schema.Types.Mixed,
      interior: mongoose.Schema.Types.Mixed,
      materials: mongoose.Schema.Types.Mixed,
      lighting: mongoose.Schema.Types.Mixed,
      acoustic: mongoose.Schema.Types.Mixed,
      accessibility: mongoose.Schema.Types.Mixed,
      growth: mongoose.Schema.Types.Mixed,
      environmental: mongoose.Schema.Types.Mixed,
      arMetrics: mongoose.Schema.Types.Mixed,
      analyzedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

export default mongoose.model("AssetModel", assetModelSchema);
