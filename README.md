# TestLab 🏗️

Full-stack infrastructure/construction planning platform: create projects, upload GLB/GLTF 3D models, extract real geometry, run advanced engineering analyses, generate BOQ/cost/timeline estimates from region-based rate cards, and monitor structural health with a simulated IoT + AI maintenance pipeline.

## Tech Stack

| Layer     | Technologies                                                              |
| --------- | ------------------------------------------------------------------------- |
| Frontend  | React 18, Vite, Material UI, Zustand, React Router, Recharts, React Three Fiber |
| Backend   | Node.js, Express, MongoDB/Mongoose, Multer, Three.js (server-side model parsing) |
| Tooling   | Node test runner, Docker/Compose, ESLint-ready structure                  |

## Features

- **Projects** — create/manage planning projects with region (`IN-PN`, …) and quality tier (`economy`/`standard`/`premium`).
- **3D Model Pipeline** — upload `.glb`/`.gltf` models, stream them back to an interactive Three.js viewer, and extract real geometry (surface area, volume, bounding box, component counts) server-side.
- **Advanced Analysis** — structural stress, thermal, interior layout, materials, lighting, acoustic, accessibility, growth planning, environmental impact and AR/VR metrics.
- **Estimation** — BOQ quantities, cost breakdown and a task timeline computed from versioned, region+tier rate cards (seed script included).
- **Maintenance AI** — stream sensor readings (temperature, humidity, vibration, crack score), predict failure risk/health score/remaining useful life, generate alerts and maintenance plans.
- **Reports** — export client-side PDF project reports (jsPDF).

## Repository Layout

```
backend/
  src/
    app.js              Express app (security, rate limiting, routing, static serving)
    server.js           Entry point (DB lifecycle, graceful shutdown)
    config/db.js        Mongo connection with retries
    controllers/        Route handlers
    models/             Mongoose schemas (Project, AssetModel, Estimate, RateCard, Maintenance, User)
    services/           Geometry parsing, analysis, BOQ/estimation, ML heuristics
    middleware/         Uploads, async wrapper, error handler
    utils/              ApiError, password hashing
  test/                 Unit tests (node:test)
  seed-rate-cards.js    Rate card seeder
frontend/
  src/
    pages/              Landing, Dashboard, Project details (tabbed workflow)
    components/         Layout, charts, 3D viewer, analysis panels
    store/              Zustand stores
    api/                Axios client + endpoint wrappers
```

## Quick Start (local)

### Prerequisites

- Node.js ≥ 18
- MongoDB ≥ 6 (local or [Atlas](https://www.mongodb.com/atlas))

### 1. Install dependencies

```bash
npm run install:all
# or: cd backend && npm install && cd ../frontend && npm install
```

### 2. Configure environment

```bash
cp backend/env.example backend/.env
# edit MONGO_URI (and anything else you need)
cp frontend/.env.example frontend/.env   # optional – same-origin works out of the box
```

### 3. Seed rate cards (required for estimation)

```bash
npm run seed
```

### 4. Run in development (two terminals)

```bash
npm run dev:backend    # Express API on http://localhost:5000
npm run dev:frontend   # Vite dev server on http://localhost:3000 (proxies /api to :5000)
```

Open http://localhost:3000.

## Production

### Single-server deploy (recommended)

```bash
npm run build                # builds frontend/dist
cd backend
NODE_ENV=production npm start
```

The Express server serves the API **and** the built frontend from the same origin
(`STATIC_DIR` defaults to `../frontend/dist`), so no CORS configuration is needed.

### Docker

```bash
docker compose up --build
# API + UI on http://localhost:5000, MongoDB with a persistent volume
```

Seed rate cards once the stack is up:

```bash
docker compose exec api node seed-rate-cards.js
```

### Environment variables

See [`backend/env.example`](backend/env.example) for the full list. Key ones:

| Variable       | Default                  | Purpose                                          |
| -------------- | ------------------------ | ------------------------------------------------ |
| `MONGO_URI`    | `mongodb://localhost:27017/testlabs` | MongoDB connection string              |
| `PORT`         | `5000`                   | HTTP port                                        |
| `CORS_ORIGIN`  | `*`                      | Allowed origins (comma-separated)                |
| `DB_REQUIRED`  | `true`                   | Exit on startup if DB unreachable (`false` = degraded mode with background reconnects) |
| `STATIC_DIR`   | `../frontend/dist`       | Built frontend directory served in production    |
| `MAX_FILE_SIZE`| `52428800` (50 MB)       | Upload size limit                                |
| `RATE_LIMIT_MAX` | `1000`                 | Requests per IP per 15 min (API)                 |

## API Overview

All API routes are served under `/api`.

| Method | Route                      | Description                                   |
| ------ | -------------------------- | --------------------------------------------- |
| GET    | `/api/health`              | Health probe (200 ok / 503 degraded)          |
| GET    | `/api/projects`            | List projects                                 |
| POST   | `/api/projects`            | Create project `{ title, description, regionCode, qualityTier }` |
| GET    | `/api/projects/:id`        | Project detail                                |
| PUT    | `/api/projects/:id`        | Update project                                |
| DELETE | `/api/projects/:id`        | Delete project                                |
| POST   | `/api/upload-model`        | Upload model (multipart `model` + `projectId`) |
| GET    | `/api/model-file/:assetModelId` | Stream the 3D model file                   |
| POST   | `/api/analyze-model`       | Extract geometry `{ assetModelId }`           |
| POST   | `/api/advanced-analysis`   | Run all engineering analyses `{ assetModelId }` |
| POST   | `/api/estimate`            | Generate BOQ + costing + timeline `{ projectId, assetModelId }` |
| POST   | `/api/maintenance/stream`  | Push sensor reading `{ projectId, assetModelId, reading }` |
| POST   | `/api/maintenance/predict` | Predict risk/health/RUL + alerts `{ projectId }` |

## Testing

```bash
npm test          # backend unit tests (node:test – no DB required)
```

Covers BOQ computation, estimation math (incl. timeline dates), ML risk prediction bounds, password hashing and the advanced analysis services.

### End-to-end smoke test

Against a **running server with MongoDB** (and rate cards seeded), the full product
workflow can be verified in one command:

```bash
npm start &                # server must be up with MONGO_URI set
npm run smoke              # optional args: <baseUrl> <modelPath>
```

It walks the exact flow the UI drives — health → create project → upload model →
geometry extraction → advanced analysis → BOQ/cost/timeline estimate → sensor
stream → maintenance prediction — and cleans up the test project afterwards.

## Security & Reliability

- `helmet` security headers, configurable CORS allow-list, rate limiting (global + upload-specific)
- Upload validation by extension + MIME type, size limits, sanitized filenames
- Scrypt-hashed credentials (never stored in plaintext)
- Central error handler: structured JSON errors, no stack traces in production, Mongo/Multer error mapping (CastError → 400, DB down → 503, file too large → 413)
- Graceful shutdown on SIGTERM/SIGINT (HTTP + DB), background DB reconnection with health-probe visibility
- Health endpoint for load balancers/orchestrators (`/api/health`, `/healthz`)

## License

ISC
