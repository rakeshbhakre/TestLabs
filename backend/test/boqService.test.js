import test from "node:test";
import assert from "node:assert/strict";
import { computeBOQ } from "../src/services/boqService.js";

const sampleGeometry = {
  surfaceAreaSqM: 400,
  volumeCuM: 300,
  boundingBox: { widthM: 12, heightM: 6, depthM: 10 },
  components: { floors: 2, walls: 12, doors: 4, windows: 8, beams: 10, columns: 6 },
};

test("computeBOQ returns all BOQ line items", () => {
  const boq = computeBOQ(sampleGeometry);

  assert.ok(boq.cementBags > 0, "cementBags should be positive");
  assert.ok(boq.steelKg > 0, "steelKg should be positive");
  assert.ok(boq.bricks > 0, "bricks should be positive");
  assert.ok(boq.paintLitres > 0, "paintLitres should be positive");
  assert.equal(boq.glassSqFt, 8 * 15, "glass derived from windows");
  assert.equal(boq.woodSqFt, 4 * 25, "wood derived from doors");
});

test("computeBOQ scales with volume", () => {
  const small = computeBOQ({ ...sampleGeometry, volumeCuM: 100 });
  const large = computeBOQ({ ...sampleGeometry, volumeCuM: 600 });
  assert.ok(large.cementBags > small.cementBags);
  assert.ok(large.steelKg > small.steelKg);
});

test("computeBOQ handles missing components gracefully", () => {
  const boq = computeBOQ({ surfaceAreaSqM: 100, volumeCuM: 50 });
  assert.equal(boq.glassSqFt, 0);
  assert.equal(boq.woodSqFt, 0);
  assert.ok(boq.cementBags > 0);
});
