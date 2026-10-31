// Single administrative API. EVERY request re-verifies the session and profiles.is_admin on the server.
// Admin rights can only be granted in the database (SQL); there is no endpoint that grants them.
const { rest, requireAdmin, HttpError, UUID } = require("../lib/supa");

const SLUG = /^[a-z0-9][a-z0-9-]{0,80}$/;
const VIDEO = /^[A-Za-z0-9_-]{11}$/;
const CERT = /^DKS-\d{4}-\d{6}$/;
const hits = new Map(); // best-effort per-instance rate limit (serverless instances are not shared)

const str = (v, max, name, { required = true } = {}) => {
  if (v === undefined || v === null || v === "") { if (required) throw new HttpError(400, `${name} is required.`); return null; }
  if (typeof v !== "string" || v.length > max) throw new HttpError(400, `${name} is invalid or too long.`);
  return v.trim();
};
const confirmed = (b) => { if (b.confirm !== true) throw new HttpError(400, "Confirmation required for this action."); };
const httpsUrl = (v, name) => { if (!v) return null; try { const u = new URL(v); if (u.protocol !== "https:") throw 0; return u.href; } catch { throw new HttpError(400, `${name} must be an https URL.`); } };

async function audit(actor, action, target, detail) {
  try { await rest("POST", "audit_logs", { body: { actor_id: actor.id, action, target: target || null, detail: detail || {} }, prefer: "return=minimal" }); }
  catch (e) { console.error("Audit log write failed:", e.message); }
}

const actions = {
  async overview() {
    const [users, completions, certs, published, announcements] = await Promise.all([
      rest("GET", "profiles?select=id", { count: true }), rest("GET", "lesson_progress?completed=eq.true&select=user_id", { count: true }),
      rest("GET", "certificates?revoked_at=is.null&select=id", { count: true }), rest("GET", "cms_articles?status=eq.published&select=id", { count: true }),
      rest("GET", "announcements?active=eq.true&select=id", { count: true })]);
    return { users, lessonCompletions: completions, validCertificates: certs, publishedArticles: published, activeAnnouncements: announcements };
  },
  async "lessons.list"() {
    const [lessons, overrides] = await Promise.all([rest("GET", "lesson_catalog?select=slug,course_title,title,sort_order,video_id&order=course_slug.asc,sort_order.asc"), rest("GET", "lesson_video_overrides?select=lesson_slug,video_id,video_title,video_channel,updated_at")]);
    const map = new Map((overrides || []).map((o) => [o.lesson_slug, o]));
    return { lessons: (lessons || []).map((l) => ({ ...l, override: map.get(l.slug) || null })) };
  },
  async "video.set"(b, actor) {
    const slug = str(b.lesson_slug, 100, "lesson_slug"); const id = str(b.video_id, 11, "video_id");
    if (!SLUG.test(slug) || !VIDEO.test(id)) throw new HttpError(400, "Invalid lesson or video ID format.");
    const lesson = await rest("GET", `lesson_catalog?slug=eq.${slug}&select=slug`);
    if (!lesson || !lesson[0]) throw new HttpError(404, "Lesson not found.");
    // Verify with YouTube oEmbed that the video exists and is embeddable; never store unverified IDs.
    const probe = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent("https://www.youtube.com/watch?v=" + id)}`);
    if (!probe.ok) throw new HttpError(422, "YouTube could not confirm this video is public and embeddable.");
    const meta = await probe.json();
    const row = { lesson_slug: slug, video_id: id, video_title: String(meta.title || "").slice(0, 200), video_channel: String(meta.author_name || "").slice(0, 120), updated_at: new Date().toISOString() };
    await rest("POST", "lesson_video_overrides?on_conflict=lesson_slug", { body: row, prefer: "resolution=merge-duplicates,return=minimal" });
    await audit(actor, "video.set", slug, { video_id: id });
    return { saved: row };
  },
  async "video.clear"(b, actor) {
    confirmed(b); const slug = str(b.lesson_slug, 100, "lesson_slug"); if (!SLUG.test(slug)) throw new HttpError(400, "Invalid lesson.");
    await rest("DELETE", `lesson_video_overrides?lesson_slug=eq.${slug}`, { prefer: "return=minimal" }); await audit(actor, "video.clear", slug); return { cleared: true };
  },
  async "article.list"() { return { articles: await rest("GET", "cms_articles?select=id,slug,title,category,status,published_at,updated_at&order=updated_at.desc&limit=200") }; },
  async "article.get"(b) { if (!UUID.test(b.id || "")) throw new HttpError(400, "Invalid id."); const r = await rest("GET", `cms_articles?id=eq.${b.id}&select=*`); if (!r || !r[0]) throw new HttpError(404, "Not found."); return { article: r[0] }; },
  async "article.save"(b, actor) {
    const slug = str(b.slug, 80, "slug"); if (!SLUG.test(slug)) throw new HttpError(400, "Slug may use lowercase letters, numbers and hyphens only.");
    const status = b.status || "draft"; if (!["draft", "published", "archived"].includes(status)) throw new HttpError(400, "Invalid status.");
    const tags = Array.isArray(b.tags) ? b.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean).slice(0, 12) : [];
    if (tags.some((t) => t.length > 40)) throw new HttpError(400, "Tag too long.");
    const content = str(b.content_md, 100000, "content");
    if (status === "published" && content.length < 400) throw new HttpError(400, "Published articles need real content (at least 400 characters).");
    const row = { slug, title: str(b.title, 160, "title"), description: str(b.description, 300, "description"), content_md: content, author: str(b.author, 120, "author", { required: false }) || "TECHS WEB DEV SCHOOL", category: str(b.category, 60, "category", { required: false }) || "general", tags, featured_image_url: httpsUrl(b.featured_image_url, "featured_image_url"), seo_title: str(b.seo_title, 70, "seo_title", { required: false }), seo_description: str(b.seo_description, 170, "seo_description", { required: false }), status, updated_at: new Date().toISOString() };
    if (status === "published") row.published_at = b.published_at && !Number.isNaN(Date.parse(b.published_at)) ? new Date(b.published_at).toISOString() : undefined;
    let saved;
    if (b.id) {
      if (!UUID.test(b.id)) throw new HttpError(400, "Invalid id.");
      if (status === "published" && !row.published_at) { const cur = await rest("GET", `cms_articles?id=eq.${b.id}&select=published_at`); if (!cur?.[0]?.published_at) row.published_at = new Date().toISOString(); }
      saved = await rest("PATCH", `cms_articles?id=eq.${b.id}`, { body: row, prefer: "return=representation" });
    } else {
      if (status === "published" && !row.published_at) row.published_at = new Date().toISOString();
      saved = await rest("POST", "cms_articles", { body: row, prefer: "return=representation" });
    }
    await audit(actor, b.id ? "article.update" : "article.create", slug, { status }); return { article: saved && saved[0] };
  },
  async "article.delete"(b, actor) { confirmed(b); if (!UUID.test(b.id || "")) throw new HttpError(400, "Invalid id."); await rest("DELETE", `cms_articles?id=eq.${b.id}`, { prefer: "return=minimal" }); await audit(actor, "article.delete", b.id); return { deleted: true }; },
  async "announcement.list"() { return { announcements: await rest("GET", "announcements?select=*&order=created_at.desc&limit=50") }; },
  async "announcement.save"(b, actor) {
    const row = { message: str(b.message, 300, "message"), active: b.active !== false };
    const saved = b.id ? (UUID.test(b.id) ? await rest("PATCH", `announcements?id=eq.${b.id}`, { body: row }) : (() => { throw new HttpError(400, "Invalid id."); })()) : await rest("POST", "announcements", { body: row });
    await audit(actor, "announcement.save", saved?.[0]?.id); return { announcement: saved && saved[0] };
  },
  async "announcement.delete"(b, actor) { confirmed(b); if (!UUID.test(b.id || "")) throw new HttpError(400, "Invalid id."); await rest("DELETE", `announcements?id=eq.${b.id}`, { prefer: "return=minimal" }); await audit(actor, "announcement.delete", b.id); return { deleted: true }; },
  async "users.list"(b) {
    const page = Math.max(0, Math.min(10000, Number(b.page) || 0));
    return { users: await rest("GET", `profiles?select=id,display_name,is_pro,is_admin,invite_points,created_at&order=created_at.desc&limit=50&offset=${page * 50}`) }; // no emails or private data
  },
  async "certificates.list"() { return { certificates: await rest("GET", "certificates?select=certificate_number,course_title,issued_at,revoked_at,revoked_reason,public_verification&order=issued_at.desc&limit=200") }; },
  async "certificate.revoke"(b, actor) {
    confirmed(b); const n = str(b.certificate_number, 20, "certificate_number"); if (!CERT.test(n)) throw new HttpError(400, "Invalid certificate number.");
    const reason = str(b.reason, 300, "reason");
    const r = await rest("PATCH", `certificates?certificate_number=eq.${n}`, { body: { revoked_at: new Date().toISOString(), revoked_reason: reason } });
    if (!r || !r[0]) throw new HttpError(404, "Certificate not found."); await audit(actor, "certificate.revoke", n, { reason }); return { revoked: n };
  },
  async "certificate.restore"(b, actor) {
    confirmed(b); const n = str(b.certificate_number, 20, "certificate_number"); if (!CERT.test(n)) throw new HttpError(400, "Invalid certificate number.");
    const r = await rest("PATCH", `certificates?certificate_number=eq.${n}`, { body: { revoked_at: null, revoked_reason: null } });
    if (!r || !r[0]) throw new HttpError(404, "Certificate not found."); await audit(actor, "certificate.restore", n); return { restored: n };
  },
  async "audit.list"() { return { logs: await rest("GET", "audit_logs?select=id,actor_id,action,target,detail,created_at&order=created_at.desc&limit=200") }; }
};

module.exports = async function adminHandler(request, response) {
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("X-Robots-Tag", "noindex, nofollow");
  try {
    if (request.method !== "POST") throw new HttpError(405, "Use POST.");
    const actor = await requireAdmin(request);
    const now = Date.now(); const recent = (hits.get(actor.id) || []).filter((t) => now - t < 60000);
    if (recent.length >= 120) throw new HttpError(429, "Too many requests. Slow down.");
    recent.push(now); hits.set(actor.id, recent);
    const body = typeof request.body === "string" ? JSON.parse(request.body || "{}") : request.body || {};
    const handler = Object.prototype.hasOwnProperty.call(actions, body.action) ? actions[body.action] : null;
    if (!handler) throw new HttpError(400, "Unknown action.");
    return response.status(200).json(await handler(body, actor));
  } catch (error) {
    if (error instanceof HttpError) return response.status(error.status).json({ error: error.message });
    if (error instanceof SyntaxError) return response.status(400).json({ error: "Invalid JSON." });
    console.error("Admin API error:", error.message);
    return response.status(500).json({ error: "Unexpected server error." });
  }
};
module.exports.actions = actions;
