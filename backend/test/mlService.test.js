import test from "node:test";
import assert from "node:assert/strict";
import { predictRisk } from "../src/services/mlService.js";

test("predictRisk stays within [0, 1] bounds", () => {
  const calm = predictRisk({ tempC: 20, humidity: 40, vibration: 0.05, crackScore: 0.02 });
  assert.ok(calm.failureRisk >= 0 && calm.failureRisk <= 1);
  assert.ok(calm.healthScore >= 0 && calm.healthScore <= 100);

  const extreme = predictRisk({ tempC: 95, humidity: 120, vibration: 5, crackScore: 3 });
  assert.ok(extreme.failureRisk <= 1, "clamped at 1");
  assert.ok(extreme.healthScore >= 0, "clamped at 0");
});

test("predictRisk: risk increases with sensor severity", () => {
  const low = predictRisk({ tempC: 20, humidity: 30, vibration: 0.1, crackScore: 0.05 });
  const high = predictRisk({ tempC: 45, humidity: 90, vibration: 1.0, crackScore: 0.9 });
  assert.ok(high.failureRisk > low.failureRisk);
  assert.ok(high.healthScore < low.healthScore);
  assert.ok(high.remainingUsefulLifeDays < low.remainingUsefulLifeDays);
});

test("predictRisk returns an explanatory description", () => {
  const result = predictRisk({ tempC: 25, humidity: 50, vibration: 0.3, crackScore: 0.2 });
  assert.equal(typeof result.description, "string");
  assert.ok(result.description.length > 20);
  assert.ok(result.description.includes(String(result.healthScore)));
});
