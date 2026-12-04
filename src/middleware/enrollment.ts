import type { AppMiddleware, LessonAccessRecord } from "../types";
import { failure } from "../utils/response";

export const checkLessonAccess: AppMiddleware = async (c, next) => {
  const lesson = await c.env.DB.prepare(
    `SELECT l.*, t.title AS track_title, t.slug AS track_slug, t.price_kes AS track_price_kes
     FROM lessons l JOIN tracks t ON t.id = l.track_id WHERE l.slug = ?`
  ).bind(c.req.param("slug")).first<LessonAccessRecord>();

  if (!lesson) return failure(c, 404, "LESSON_NOT_FOUND", "Lesson not found.");
  c.set("lesson", lesson);

  const user = c.get("user");
  let unlocked = lesson.is_free === 1;
  if (!unlocked && user) {
    const enrollment = await c.env.DB.prepare(
      `SELECT 1 FROM enrollments
       WHERE user_id = ? AND status = 'active'
         AND ((plan_type = 'one_time' AND track_id = ?)
           OR (plan_type = 'subscription' AND track_id IS NULL AND expires_at IS NOT NULL
               AND datetime(expires_at) > datetime('now')))
       LIMIT 1`
    ).bind(user.id, lesson.track_id).first();
    unlocked = Boolean(enrollment);
  }
  c.set("lessonUnlocked", unlocked);
  await next();
};
