import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../types";
import { optionalAuth } from "../middleware/auth";
import { failure, success } from "../utils/response";

const slugParams = z.object({ slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/) });
const trackQuery = z.object({ category: z.string().trim().min(1).max(60).optional() });

export const roadmapRoutes = new Hono<AppEnv>();

roadmapRoutes.get("/tracks", optionalAuth, zValidator("query", trackQuery), async (c) => {
  const { category } = c.req.valid("query");
  const userId = c.get("user")?.id ?? null;
  const statement = category
    ? `SELECT t.*,
         (SELECT COUNT(*) FROM lessons l WHERE l.track_id = t.id) AS lesson_count,
         (SELECT COUNT(*) FROM lessons l JOIN progress p ON p.lesson_id = l.id
          WHERE l.track_id = t.id AND p.user_id = ? AND p.completed = 1) AS completed_count
       FROM tracks t WHERE t.category = ? ORDER BY t.sort_order, t.title`
    : `SELECT t.*,
         (SELECT COUNT(*) FROM lessons l WHERE l.track_id = t.id) AS lesson_count,
         (SELECT COUNT(*) FROM lessons l JOIN progress p ON p.lesson_id = l.id
          WHERE l.track_id = t.id AND p.user_id = ? AND p.completed = 1) AS completed_count
       FROM tracks t ORDER BY t.sort_order, t.title`;
  const result = category
    ? await c.env.DB.prepare(statement).bind(userId, category).all()
    : await c.env.DB.prepare(statement).bind(userId).all();
  return success(c, { tracks: result.results });
});

roadmapRoutes.get("/tracks/:slug", optionalAuth, zValidator("param", slugParams), async (c) => {
  const { slug } = c.req.valid("param");
  const track = await c.env.DB.prepare("SELECT * FROM tracks WHERE slug = ?").bind(slug).first();
  if (!track) return failure(c, 404, "TRACK_NOT_FOUND", "Track not found.");
  const userId = c.get("user")?.id ?? null;
  const lessons = await c.env.DB.prepare(
    `SELECT l.id, l.slug, l.title, l.lesson_type, l.is_free,
            l.duration_mins, l.sort_order,
            CASE WHEN p.completed = 1 THEN 1 ELSE 0 END AS completed
     FROM lessons l LEFT JOIN progress p ON p.lesson_id = l.id AND p.user_id = ?
     WHERE l.track_id = ? ORDER BY l.sort_order, l.title`
  ).bind(userId, track.id).all();
  return success(c, { track, lessons: lessons.results });
});
