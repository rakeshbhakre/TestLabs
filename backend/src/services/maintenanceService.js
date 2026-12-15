import Maintenance from "../models/Maintenance.js";

export async function pushSensorReading({ projectId, assetModelId, reading }) {
  const doc =
    (await Maintenance.findOne({ project: projectId })) ||
    (await Maintenance.create({
      project: projectId,
      assetModel: assetModelId,
      mode: "simulated",
      readings: [],
      alerts: [],
    }));

  doc.readings.push({
    at: new Date(),
    tempC: reading.tempC ?? 0,
    humidity: reading.humidity ?? 0,
    vibration: reading.vibration ?? 0,
    crackScore: reading.crackScore ?? 0,
  });

  // keep last 500
  if (doc.readings.length > 500) {
    doc.readings = doc.readings.slice(doc.readings.length - 500);
  }

  await doc.save();
  return doc;
}
