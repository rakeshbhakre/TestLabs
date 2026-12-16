#!/usr/bin/env node
/**
 * TestLab end-to-end smoke test.
 *
 * Exercises the complete product workflow against a RUNNING server with a
 * connected MongoDB (the same flow the UI drives):
 *
 *   health -> create project -> upload model -> analyze geometry ->
 *   advanced analysis -> estimate (BOQ/cost/timeline) ->
 *   stream sensor reading -> predict maintenance -> cleanup
 *
 * Usage:
 *   node scripts/e2e-smoke.mjs [baseUrl] [modelPath]
 *
 *   baseUrl   default: http://localhost:5000
 *   modelPath default: first *.glb in backend/uploads (or pass one explicitly)
 *
 * Prerequisites: server started with MONGO_URI set and rate cards seeded
 * (`npm run seed`). Exit code 0 = all steps passed.
 */

import fs from "node:fs";
import path from "node:path";

const BASE_URL = (process.argv[2] || "http://localhost:5000").replace(/\/$/, "");
const ROOT = path.resolve(import.meta.dirname, "..");

let passed = 0;
let failed = 0;

function report(ok, label, detail = "") {
  const mark = ok ? "✓" : "✗";
  if (ok) passed += 1;
  else failed += 1;
  console.log(`${mark} ${label}${detail ? ` — ${detail}` : ""}`);
}

async function step(label, fn) {
  try {
    const detail = await fn();
    report(true, label, detail);
  } catch (error) {
    report(false, label, error.message);
    throw error;
  }
}

async function api(method, route, body) {
  const res = await fetch(`${BASE_URL}${route}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    /* non-JSON body */
  }
  return { status: res.status, json };
}

function expect(condition, message) {
  if (!condition) throw new Error(message);
}

function findSampleModel() {
  const arg = process.argv[3];
  if (arg) {
    if (!fs.existsSync(arg)) throw new Error(`Model file not found: ${arg}`);
    return path.resolve(arg);
  }
  const dir = path.join(ROOT, "backend", "uploads");
  const candidates = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith(".glb"))
    : [];
  if (candidates.length === 0) {
    throw new Error("No .glb sample found in backend/uploads — pass a model path as argv[3]");
  }
  return path.join(dir, candidates[0]);
}

async function openBlob(filePath) {
  try {
    return await fs.openAsBlob(filePath);
  } catch {
    return new Blob([fs.readFileSync(filePath)]);
  }
}

async function main() {
  console.log(`\nTestLab E2E smoke test → ${BASE_URL}\n`);

  const modelPath = findSampleModel();
  console.log(`Using model: ${path.relative(ROOT, modelPath)}\n`);

  let projectId = null;

  try {
    // 1. Health
    await step("API health check", async () => {
      const { status, json } = await api("GET", "/api/health");
      expect(status === 200, `expected 200, got ${status} (is MongoDB up?)`);
      expect(json?.db?.connected === true, "database not connected");
      return `status=${json.status}`;
    });

    // 2. Create project
    await step("Create project", async () => {
      const { status, json } = await api("POST", "/api/projects", {
        title: `E2E Smoke ${new Date().toISOString()}`,
        description: "Automated end-to-end smoke test (safe to delete)",
        regionCode: "IN-PN",
        qualityTier: "standard",
      });
      expect(status === 201, `expected 201, got ${status}: ${json?.message}`);
      projectId = json.data._id;
      return `id=${projectId}`;
    });

    // 3. Upload model
    let assetModelId = null;
    await step("Upload 3D model", async () => {
      const form = new FormData();
      form.append("projectId", projectId);
      form.append("model", await openBlob(modelPath), path.basename(modelPath));
      const res = await fetch(`${BASE_URL}/api/upload-model`, { method: "POST", body: form });
      const json = await res.json();
      expect(res.status === 200, `expected 200, got ${res.status}: ${json?.message}`);
      assetModelId = json.data.assetModelId;
      return `assetModelId=${assetModelId}`;
    });

    // 4. Extract geometry
    await step("Extract geometry", async () => {
      const { status, json } = await api("POST", "/api/analyze-model", { assetModelId });
      expect(status === 200, `expected 200, got ${status}: ${json?.message}`);
      const g = json.data.geometry;
      expect(g.surfaceAreaSqM > 0, `surfaceAreaSqM=${g.surfaceAreaSqM}`);
      expect(g.volumeCuM > 0, `volumeCuM=${g.volumeCuM}`);
      return `surface=${g.surfaceAreaSqM} m², volume=${g.volumeCuM} m³`;
    });

    // 5. Advanced analysis
    await step("Advanced analysis (structural/thermal/…)", async () => {
      const { status, json } = await api("POST", "/api/advanced-analysis", { assetModelId });
      expect(status === 200, `expected 200, got ${status}: ${json?.message}`);
      const a = json.data.analysis;
      for (const key of ["structural", "thermal", "materials", "lighting", "acoustic", "accessibility"]) {
        expect(a[key], `missing '${key}' analysis`);
      }
      return `10 analyses complete`;
    });

    // 6. Estimate
    await step("Generate BOQ / cost / timeline estimate", async () => {
      const { status, json } = await api("POST", "/api/estimate", { projectId, assetModelId });
      if (status === 404) throw new Error(`${json?.message} — run 'npm run seed' first`);
      expect(status === 200, `expected 200, got ${status}: ${json?.message}`);
      const e = json.data;
      expect(e.costing.totalCost > 0, `totalCost=${e.costing.totalCost}`);
      expect(e.boq.cementBags > 0, "empty BOQ");
      expect(e.timeline.startDate && e.timeline.endDate, "timeline missing start/end date");
      return `total=${e.costing.totalCost} ${e.costing.currency}, ${e.timeline.durationDays} days`;
    });

    // 7. Sensor reading
    await step("Stream sensor reading", async () => {
      const { status, json } = await api("POST", "/api/maintenance/stream", {
        projectId,
        assetModelId,
        reading: { tempC: 28, humidity: 55, vibration: 0.35, crackScore: 0.15 },
      });
      expect(status === 200, `expected 200, got ${status}: ${json?.message}`);
      return `reading saved`;
    });

    // 8. Predict
    await step("Predict maintenance risk / health / RUL", async () => {
      const { status, json } = await api("POST", "/api/maintenance/predict", { projectId });
      expect(status === 200, `expected 200, got ${status}: ${json?.message}`);
      const p = json.data.prediction;
      expect(typeof p.healthScore === "number", "missing healthScore");
      expect(typeof p.failureRisk === "number", "missing failureRisk");
      expect(typeof p.remainingUsefulLifeDays === "number", "missing RUL");
      return `health=${p.healthScore}, risk=${p.failureRisk.toFixed(2)}, RUL=${p.remainingUsefulLifeDays}d`;
    });
  } catch {
    /* failure already reported */
  } finally {
    // 9. Cleanup
    if (projectId) {
      try {
        await step("Cleanup test project", async () => {
          const { status } = await api("DELETE", `/api/projects/${projectId}`);
          expect(status === 200, `expected 200, got ${status}`);
          return `deleted ${projectId}`;
        });
      } catch {
        /* already reported */
      }
    }
  }

  console.log(`\n${passed} passed, ${failed} failed\n`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((error) => {
  console.error(`\nFatal: ${error.message}\n`);
  process.exit(1);
});
