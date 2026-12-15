import mongoose from "mongoose";

const rateCardSchema = new mongoose.Schema(
  {
    regionCode: { type: String, required: true, index: true }, // e.g. IN-MH-MUM
    regionName: { type: String, required: true }, // Mumbai
    currency: { type: String, default: "INR" },

    qualityTier: {
      type: String,
      enum: ["economy", "standard", "premium"],
      required: true,
      index: true,
    },

    version: { type: Number, default: 1 },

    materials: {
      cement_bag: { type: Number, required: true },  // INR
      steel_kg: { type: Number, required: true },
      brick_piece: { type: Number, required: true },
      sand_cuft: { type: Number, default: 0 },
      aggregate_cuft: { type: Number, default: 0 },
      paint_litre: { type: Number, required: true },
      glass_sqft: { type: Number, default: 0 },
      wood_sqft: { type: Number, default: 0 },
    },

    labor: {
      mason_per_day: { type: Number, default: 900 },
      painter_per_day: { type: Number, default: 800 },
      helper_per_day: { type: Number, default: 600 },
      electrician_per_day: { type: Number, default: 1000 },
      plumber_per_day: { type: Number, default: 1000 },
    },

    equipment: {
      mixer_per_day: { type: Number, default: 0 },
      crane_per_day: { type: Number, default: 0 },
    },

    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

// to prevent duplicates for same region+tier+version
rateCardSchema.index({ regionCode: 1, qualityTier: 1, version: 1 }, { unique: true });

export default mongoose.model("RateCard", rateCardSchema);
