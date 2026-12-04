import { Hono } from "hono";
import { cors } from "hono/cors";
import type { AppEnv } from "./types";
import { authRoutes } from "./routes/auth";
import { lessonRoutes } from "./routes/lessons";
import { libraryRoutes } from "./routes/library";
import { opportunityRoutes } from "./routes/opportunities";
import { paymentRoutes } from "./routes/payments";
import { roadmapRoutes } from "./routes/roadmaps";
import { failure, success } from "./utils/response";

const app = new Hono<AppEnv>().basePath("/api/v2");

app.use("*", cors({
  origin: (origin, c) => {
    const allowed = (c.env.LEARNING_API_ORIGIN ?? "")
      .split(",")
      .map((value: string) => value.trim())
      .filter(Boolean);
    if (allowed.includes(origin)) return origin;
    if (allowed.length === 0 && /^https?:\/\/localhost(?::\d+)?$/.test(origin)) return origin;
    return "";
  },
  allowMethods: ["GET", "POST", "OPTIONS"],
  allowHeaders: ["Content-Type", "Authorization"],
  credentials: true,
  maxAge: 600
}));

app.get("/", (c) => success(c, { name: "TechWebDev Learning API", version: "2" }));
app.route("/auth", authRoutes);
app.route("/", roadmapRoutes);
app.route("/lessons", lessonRoutes);
app.route("/", libraryRoutes);
app.route("/opportunities", opportunityRoutes);
app.route("/payments", paymentRoutes);

app.notFound((c) => failure(c, 404, "NOT_FOUND", "API route not found."));
app.onError((error, c) => {
  console.error("Learning API request failed", { error: error.message, path: c.req.path });
  return failure(c, 500, "INTERNAL_ERROR", "An unexpected server error occurred.");
});

export default app;
