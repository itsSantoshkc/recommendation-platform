import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { config } from "dotenv";
import { cors } from "hono/cors";
import { resumeRoutes } from "./routes/resume.routes.js";
import "dotenv/config";

config();

const app = new Hono();

app.use(
  "/api/resumes/*",
  cors({
    origin: process.env.TRUSTED_ORIGIN!.split(","),
    credentials: true,
  }),
);

app.route("/api/resumes", resumeRoutes);

app.get("/api/health", (c) => {
  return c.json({ status: "ok", service: "resume-service" });
});

serve(
  {
    fetch: app.fetch,
    port: Number(process.env.PORT) || 3000,
  },
  (info) => {
    console.log(`Resume service is running on http://localhost:${info.port}`);
  },
);
