# ---------------------------------------------------------------------------
# TestLab - multi-stage production image
# Builds the React frontend, then serves it from the Express server alongside
# the API (single-origin deploy).
# ---------------------------------------------------------------------------

# --- Stage 1: build the frontend -------------------------------------------
FROM node:22-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# --- Stage 2: backend runtime ---------------------------------------------
FROM node:22-alpine
WORKDIR /app/backend

ENV NODE_ENV=production \
    PORT=5000 \
    HOST=0.0.0.0 \
    STATIC_DIR=/app/frontend/dist \
    UPLOAD_DIR=/app/backend/uploads

COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY backend/src ./src
COPY backend/seed-rate-cards.js ./
COPY --from=frontend-build /app/frontend/dist /app/frontend/dist

RUN mkdir -p /app/backend/uploads

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://127.0.0.1:5000/api/health | grep -q '"status"' || exit 1

CMD ["node", "src/server.js"]
