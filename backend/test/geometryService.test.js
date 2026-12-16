import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzeStructuralStress,
  thermalAnalysis,
  acousticAnalysis,
  accessibilityAudit,
  environmentalImpact,
} from "../src/services/geometryService.js";

const geometry = {
  surfaceAreaSqM: 420,
  volumeCuM: 310,
  boundingBox: { widthM: 12, heightM: 7, depthM: 10 },
  components: { floors: 2, walls: 14, doors: 5, windows: 10, beams: 12, columns: 8 },
};

test("analyzeStructuralStress returns load and stability metrics", async () => {
  const result = await analyzeStructuralStress(geometry);
  assert.ok(result.loadBearing.maxStressPoints > 0);
  assert.ok(result.loadBearing.criticalZones >= 3);
  assert.ok(result.loadBearing.recommendedReinforcement.length > 0);
  assert.ok(Number(result.stability.safetyFactor) > 0);
  assert.ok(["SAFE", "MODERATE", "HIGH"].includes(result.stability.riskLevel));
});

test("thermalAnalysis returns an energy rating", async () => {
  const result = await thermalAnalysis(geometry);
  assert.ok(parseFloat(result.heatLoss) > 0);
  assert.match(result.heatLoss, /W\/m²K/);
  assert.ok(["A+", "A", "B", "C", "D"].includes(result.energyRating));
  assert.ok(result.ventilationNeeded.length > 0);
});

test("acousticAnalysis returns noise metrics", async () => {
  const result = await acousticAnalysis(geometry);
  assert.match(result.reverbTime, /seconds/);
  assert.match(result.soundInsulation, /dB/);
  assert.ok(result.noiseLevels.exterior.length > 0);
  assert.ok(typeof result.reverbClass === "string");
});

test("accessibilityAudit returns compliance findings", async () => {
  const result = await accessibilityAudit(geometry);
  assert.ok(result.emergencyExits >= 1);
  assert.ok(["COMPLIANT", "NEEDS REVIEW"].includes(result.complianceStatus));
  assert.ok(Array.isArray(result.recommendations));
  assert.ok(result.stairCompliance.handrails === "REQUIRED");
});

test("environmentalImpact returns impact metrics", async () => {
  const result = await environmentalImpact(geometry);
  assert.match(result.carbonFootprint, /tons CO₂/);
  assert.match(result.sustainabilityScore, /^\d+(\.\d+)?\/100$/);
  assert.ok(["EXCELLENT", "GOOD", "FAIR", "NEEDS IMPROVEMENT"].includes(result.environmentalRating));
  assert.ok(Array.isArray(result.recommendations));
});
