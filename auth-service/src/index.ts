import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { config } from "dotenv";
import { cors } from "hono/cors";
import { authRoutes } from "./routes/auth.routes.js";
import "dotenv/config";
import { auth } from "./auth.js";

config();

const app = new Hono();

app.use(
  "/api/auth/*",
  cors({
    origin: process.env.TRUSTED_ORIGIN!.split(','),
    credentials: true,
  }),
);


console.log("TRUSTED_ORIGIN:", process.env.TRUSTED_ORIGIN);
app.route("/api/auth", authRoutes);


app.on(["GET", "POST"], "/api/auth/*", (c) => {
  return auth.handler(c.req.raw);
});

serve(
  {
    fetch: app.fetch,
    port: Number(process.env.PORT) || 3000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  },
);
