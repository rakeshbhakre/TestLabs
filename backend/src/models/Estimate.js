import mongoose from "mongoose";

const estimateSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },

    assetModel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AssetModel",
      required: true,
      index: true,
    },

    rateCard: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RateCard",
      required: true,
    },

    assumptions: {
      wallThicknessM: { type: Number, default: 0.23 },
      concreteRatio: { type: Number, default: 0.3 }, // portion of volume considered RCC
      steelKgPerCuM: { type: Number, default: 100 },
      paintCoverageSqFtPerLitre: { type: Number, default: 100 },
      brickPerCuM: { type: Number, default: 500 },
    },

    boq: {
      cementBags: { type: Number, default: 0 },
      steelKg: { type: Number, default: 0 },
      bricks: { type: Number, default: 0 },
      paintLitres: { type: Number, default: 0 },
      glassSqFt: { type: Number, default: 0 },
      woodSqFt: { type: Number, default: 0 },
    },

    costing: {
      materialCost: { type: Number, default: 0 },
      laborCost: { type: Number, default: 0 },
      equipmentCost: { type: Number, default: 0 },
      overheadCost: { type: Number, default: 0 },
      totalCost: { type: Number, default: 0 },

      currency: { type: String, default: "INR" },
    },

    timeline: {
      durationDays: { type: Number, default: 0 },
      workersRecommended: { type: Number, default: 0 },
      breakdown: [
        {
          task: { type: String }, // e.g. Brickwork
          days: { type: Number, default: 0 },
          workers: { type: Number, default: 0 },
        },
      ],
    },

    report: {
      pdfUrl: { type: String, default: "" },
      generatedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

export default mongoose.model("Estimate", estimateSchema);
