import express from "express";
import cors from "cors";

import projectRoutes from "./routes/projectRoutes.js";
import modelRoutes from "./routes/modelRoutes.js";
import estimateRoutes from "./routes/estimateRoutes.js";
import maintenanceRoutes from "./routes/maintenanceRoutes.js";

import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.get("/", (req, res) => res.json({ ok: true, name: "InfraAI Backend" }));

app.use("/", projectRoutes);
app.use("/", modelRoutes);
app.use("/", estimateRoutes);
app.use("/", maintenanceRoutes);

app.use(errorHandler);

export default app;
