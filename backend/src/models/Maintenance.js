import mongoose from "mongoose";

const sensorReadingSchema = new mongoose.Schema(
  {
    at: { type: Date, default: Date.now, index: true },
    tempC: { type: Number, default: 0 },
    humidity: { type: Number, default: 0 },
    vibration: { type: Number, default: 0 },  // normalized
    crackScore: { type: Number, default: 0 }, // 0-1
  },
  { _id: false }
);

const alertSchema = new mongoose.Schema(
  {
    at: { type: Date, default: Date.now },
    severity: { type: String, enum: ["low", "medium", "high"], default: "low" },
    message: { type: String, required: true },
    component: { type: String, default: "" }, // roof, HVAC, column etc.
    acknowledged: { type: Boolean, default: false },
  },
  { _id: false }
);

const maintenanceSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    assetModel: { type: mongoose.Schema.Types.ObjectId, ref: "AssetModel", required: true },

    // latest predictions
    prediction: {
      healthScore: { type: Number, default: 100 }, // 0-100
      failureRisk: { type: Number, default: 0 },   // 0-1
      remainingUsefulLifeDays: { type: Number, default: 0 },
      predictedAt: { type: Date, default: null },
      description: { type: String, default: "" },
    },

    // store last N readings to plot graph
    readings: {
      type: [sensorReadingSchema],
      default: [],
    },

    alerts: {
      type: [alertSchema],
      default: [],
    },

    mode: { type: String, enum: ["simulated", "real"], default: "simulated" },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

// helpful indexes
maintenanceSchema.index({ project: 1, "readings.at": -1 });
maintenanceSchema.index({ project: 1, "prediction.predictedAt": -1 });

export default mongoose.model("Maintenance", maintenanceSchema);
