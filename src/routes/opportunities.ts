import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../types";
import { success } from "../utils/response";

const querySchema = z.object({
  type: z.enum(["gig", "internship", "job", "hackathon"]).optional(),
  location: z.string().trim().min(1).max(100).optional()
});

export const opportunityRoutes = new Hono<AppEnv>();

opportunityRoutes.get("/", zValidator("query", querySchema), async (c) => {
  const { type, location } = c.req.valid("query");
  const clauses = ["is_active = 1"];
  const bindings: string[] = [];
  if (type) {
    clauses.push("opp_type = ?");
    bindings.push(type);
  }
  if (location) {
    clauses.push("location LIKE ?");
    bindings.push(`%${location}%`);
  }
  const opportunities = await c.env.DB.prepare(
    `SELECT id, title, organization, location, opp_type, apply_url, created_at
     FROM opportunities WHERE ${clauses.join(" AND ")} ORDER BY created_at DESC, title`
  ).bind(...bindings).all();
  return success(c, { opportunities: opportunities.results });
});
