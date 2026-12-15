import { ApiError } from "../utils/ApiError.js";
import Maintenance from "../models/Maintenance.js";

import { pushSensorReading } from "../services/maintenanceService.js";
import { predictRisk } from "../services/mlService.js";

export async function streamSensorData(req, res) {
  const { projectId, assetModelId, reading } = req.body;

  if (!projectId || !assetModelId) {
    throw new ApiError(400, "projectId and assetModelId are required");
  }

  if (!reading) {
    throw new ApiError(400, "reading is required");
  }

  const doc = await pushSensorReading({ projectId, assetModelId, reading });

  return res.json({
    success: true,
    message: "Sensor reading saved",
    data: {
      maintenanceId: doc._id,
      lastReading: doc.readings?.[doc.readings.length - 1],
    },
  });
}

export async function predictMaintenance(req, res) {
  const { projectId } = req.body;
  if (!projectId) throw new ApiError(400, "projectId is required");

  const maintenance = await Maintenance.findOne({ project: projectId });
  if (!maintenance) throw new ApiError(404, "No maintenance doc found");

  const last = maintenance.readings?.[maintenance.readings.length - 1];
  if (!last) throw new ApiError(400, "No sensor readings found");

  const prediction = predictRisk(last);

  maintenance.prediction = {
    ...maintenance.prediction,
    ...prediction,
    predictedAt: new Date(),
  };

  // Generate alerts
  if (prediction.failureRisk > 0.7) {
    maintenance.alerts.unshift({
      severity: "high",
      message: "High failure risk detected. Inspection recommended.",
      component: "general",
    });
  } else if (prediction.failureRisk > 0.4) {
    maintenance.alerts.unshift({
      severity: "medium",
      message: "Moderate risk detected. Monitor vibrations/cracks closely.",
      component: "general",
    });
  }

  // limit alerts count
  maintenance.alerts = maintenance.alerts.slice(0, 50);
  await maintenance.save();

  return res.json({
    success: true,
    message: "Maintenance prediction generated",
    data: {
      prediction: maintenance.prediction,
      alerts: maintenance.alerts.slice(0, 10),
    },
  });
}
