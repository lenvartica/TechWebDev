import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../types";
import { requireAuth, optionalAuth } from "../middleware/auth";
import { checkLessonAccess } from "../middleware/enrollment";
import { failure, success } from "../utils/response";

const slugParams = z.object({ slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/) });
const progressSchema = z.object({
  saved_html: z.string().max(100_000).default(""),
  saved_css: z.string().max(100_000).default(""),
  saved_js: z.string().max(100_000).default(""),
  completed: z.boolean().default(false)
});

export const lessonRoutes = new Hono<AppEnv>();

lessonRoutes.get("/:slug", optionalAuth, zValidator("param", slugParams), checkLessonAccess, async (c) => {
  const lesson = c.get("lesson");
  if (!c.get("lessonUnlocked")) {
    return success(c, {
      locked: true,
      lesson: { id: lesson.id, slug: lesson.slug, title: lesson.title, lesson_type: lesson.lesson_type },
      challenge_summary: lesson.challenge_prompt.slice(0, 180),
      track: { slug: lesson.track_slug, title: lesson.track_title, price_kes: lesson.track_price_kes },
      video_id: null,
      reading_html: null
    });
  }

  const user = c.get("user");
  const progress = user
    ? await c.env.DB.prepare(
        "SELECT saved_html, saved_css, saved_js, completed, updated_at FROM progress WHERE user_id = ? AND lesson_id = ?"
      ).bind(user.id, lesson.id).first()
    : null;
  return success(c, {
    locked: false,
    lesson: {
      id: lesson.id,
      track_id: lesson.track_id,
      slug: lesson.slug,
      title: lesson.title,
      lesson_type: lesson.lesson_type,
      video_id: lesson.video_id,
      reading_html: lesson.reading_html,
      starter_html: lesson.starter_html,
      starter_css: lesson.starter_css,
      starter_js: lesson.starter_js,
      challenge_prompt: lesson.challenge_prompt,
      is_free: lesson.is_free === 1,
      duration_mins: lesson.duration_mins
    },
    progress: progress ?? null
  });
});

lessonRoutes.post(
  "/:slug/progress",
  requireAuth,
  zValidator("param", slugParams),
  zValidator("json", progressSchema),
  checkLessonAccess,
  async (c) => {
    if (!c.get("lessonUnlocked")) return failure(c, 403, "LESSON_LOCKED", "Unlock this track before saving lesson progress.");
    const lesson = c.get("lesson");
    const user = c.get("user");
    const input = c.req.valid("json");
    await c.env.DB.prepare(
      `INSERT INTO progress (user_id, lesson_id, saved_html, saved_css, saved_js, completed, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
       ON CONFLICT(user_id, lesson_id) DO UPDATE SET
         saved_html = excluded.saved_html, saved_css = excluded.saved_css,
         saved_js = excluded.saved_js, completed = excluded.completed, updated_at = excluded.updated_at`
    ).bind(user.id, lesson.id, input.saved_html, input.saved_css, input.saved_js, input.completed ? 1 : 0).run();
    const saved = await c.env.DB.prepare(
      "SELECT saved_html, saved_css, saved_js, completed, updated_at FROM progress WHERE user_id = ? AND lesson_id = ?"
    ).bind(user.id, lesson.id).first();
    return success(c, { progress: saved });
  }
);
