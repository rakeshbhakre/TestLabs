import test from "node:test";
import assert from "node:assert/strict";
import { computeEstimate } from "../src/services/estimateService.js";

const rateCard = {
  currency: "INR",
  materials: {
    cement_bag: 390,
    steel_kg: 71,
    brick_piece: 9.5,
    paint_litre: 335,
    glass_sqft: 660,
    wood_sqft: 285,
  },
  labor: {
    mason_per_day: 920,
    painter_per_day: 770,
    helper_per_day: 460,
    electrician_per_day: 1020,
    plumber_per_day: 1020,
  },
  equipment: { mixer_per_day: 1850, crane_per_day: 3700 },
};

const boq = {
  cementBags: 720,
  steelKg: 9000,
  bricks: 33000,
  paintLitres: 190,
  glassSqFt: 120,
  woodSqFt: 100,
};

test("computeEstimate produces consistent costing totals", () => {
  const { costing, timeline } = computeEstimate(boq, rateCard);

  const expectedMaterial =
    720 * 390 + 9000 * 71 + 33000 * 9.5 + 190 * 335 + 120 * 660 + 100 * 285;

  assert.equal(costing.materialCost, expectedMaterial);
  assert.equal(costing.currency, "INR");
  assert.ok(costing.totalCost > costing.materialCost, "total includes markups");
  assert.equal(
    costing.totalCost,
    costing.materialCost + costing.laborCost + costing.equipmentCost + costing.overheadCost
  );
  assert.ok(timeline.durationDays > 0);
  assert.ok(timeline.workersRecommended > 0);
  assert.ok(Array.isArray(timeline.breakdown) && timeline.breakdown.length > 0);
});

test("computeEstimate timeline includes start and end dates", () => {
  const { timeline } = computeEstimate(boq, rateCard);

  assert.ok(timeline.startDate instanceof Date);
  assert.ok(timeline.endDate instanceof Date);
  assert.ok(timeline.endDate > timeline.startDate);
  const dayMs = 24 * 60 * 60 * 1000;
  const spanDays = Math.round((timeline.endDate - timeline.startDate) / dayMs);
  assert.equal(spanDays, timeline.durationDays);
});
