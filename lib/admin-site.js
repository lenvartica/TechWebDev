// Admin actions for site controls: settings, notifications, CMS pages and certificate signatures.
// Merged into api/admin.js; every call has already passed requireAdmin().
module.exports = function ({ rest, HttpError, UUID, str, confirmed, httpsUrl, audit }) {
  const KINDS = ["info", "success", "warning", "promo"], AUDIENCES = ["all", "guests", "members", "pro"];
  const SIG_PATH = /^signature\/[0-9a-f-]{36}\.(png|webp)$/;
  const id = (v) => { if (!UUID.test(v || "")) throw new HttpError(400, "Invalid id."); return v; };
  const link = (v, name) => { if (!v) return null; if (typeof v === "string" && v.startsWith("/") && !v.startsWith("//") && v.length < 300) return v; return httpsUrl(v, name); };
  const list = (v, max, name) => { if (v === undefined || v === null) return []; if (!Array.isArray(v) || v.length > max) throw new HttpError(400, `${name} is invalid.`); return v; };
  const links = (v, max, name) => list(v, max, name).map((x) => ({ label: str(x && x.label, 40, `${name} label`), url: link(str(x && x.url, 300, `${name} url`), `${name} url`) }));

  // Each settings group is validated and rebuilt field by field; unknown fields are dropped.
  const SCHEMAS = {
    general: (v) => ({ site_name: str(v.site_name, 60, "site_name", { required: false }) || "", tagline: str(v.tagline, 140, "tagline", { required: false }) || "", contact_email: str(v.contact_email, 120, "contact_email", { required: false }) || "",
      maintenance: { on: v.maintenance && v.maintenance.on === true, message: str(v.maintenance && v.maintenance.message, 300, "maintenance message", { required: false }) || "" } }),
    footer: (v) => ({ text: str(v.text, 300, "footer text", { required: false }) || "", links: links(v.links, 8, "Footer link"), socials: links(v.socials, 8, "Social link") }),
    seo: (v) => ({ description: str(v.description, 200, "description", { required: false }) || "", og_image_url: httpsUrl(str(v.og_image_url, 400, "og_image_url", { required: false }), "Preview image") || "",
      twitter_handle: (() => { const h = str(v.twitter_handle, 40, "twitter_handle", { required: false }) || ""; if (h && !/^@?[A-Za-z0-9_]{1,15}$/.test(h)) throw new HttpError(400, "Twitter handle is invalid."); return h; })(), keywords: str(v.keywords, 300, "keywords", { required: false }) || "" }),
    certificate: (v) => ({ issuer: str(v.issuer, 80, "issuer", { required: false }) || "", note: str(v.note, 300, "note", { required: false }) || "", show_signatures: v.show_signatures !== false })
  };

  return {
    async "settings.get"() { const rows = await rest("GET", "site_settings?select=key,value,updated_at"); const out = {}; for (const r of rows || []) out[r.key] = r.value; return { settings: out }; },
    async "settings.save"(b, actor) {
      if (!Object.prototype.hasOwnProperty.call(SCHEMAS, b.key)) throw new HttpError(400, "Unknown settings group.");
      const value = SCHEMAS[b.key](b.value && typeof b.value === "object" ? b.value : {});
      await rest("POST", "site_settings?on_conflict=key", { body: { key: b.key, value, updated_at: new Date().toISOString() }, prefer: "resolution=merge-duplicates,return=minimal" });
      await audit(actor, "settings.save", b.key); return { saved: true };
    },
    async "notifications.list"() { return { notifications: await rest("GET", "notifications?select=*&order=created_at.desc&limit=200") }; },
    async "notifications.save"(b, actor) {
      const kind = KINDS.includes(b.kind) ? b.kind : "info", audience = AUDIENCES.includes(b.audience) ? b.audience : "all";
      const date = (v, n) => { if (!v) return null; const t = Date.parse(v); if (Number.isNaN(t)) throw new HttpError(400, `${n} is invalid.`); return new Date(t).toISOString(); };
      const row = { title: str(b.title, 120, "Title"), body: str(b.body, 600, "Message", { required: false }) || "", link_url: link(str(b.link_url, 300, "Link", { required: false }), "Link"), kind, audience, pinned: b.pinned === true, active: b.active !== false, starts_at: date(b.starts_at, "Start") || new Date().toISOString(), ends_at: date(b.ends_at, "End") };
      if (row.ends_at && row.ends_at <= row.starts_at) throw new HttpError(400, "End must be after start.");
      const saved = b.id ? await rest("PATCH", `notifications?id=eq.${id(b.id)}`, { body: row, prefer: "return=representation" }) : await rest("POST", "notifications", { body: row, prefer: "return=representation" });
      await audit(actor, b.id ? "notification.update" : "notification.create", saved && saved[0] && saved[0].id, { title: row.title }); return { notification: saved && saved[0] };
    },
    async "notifications.delete"(b, actor) { confirmed(b); await rest("DELETE", `notifications?id=eq.${id(b.id)}`, { prefer: "return=minimal" }); await audit(actor, "notification.delete", b.id); return { deleted: true }; },
    async "pages.list"() { return { pages: await rest("GET", "cms_pages?select=*&order=updated_at.desc&limit=200") }; },
    async "pages.save"(b, actor) {
      const slug = str(b.slug, 61, "Slug"); if (!/^[a-z0-9][a-z0-9-]{0,60}$/.test(slug) || ["admin", "api", "lessons", "courses", "blog"].includes(slug)) throw new HttpError(400, "Slug must be lowercase letters, numbers and hyphens.");
      const row = { slug, title: str(b.title, 120, "Title"), description: str(b.description, 300, "Description", { required: false }) || "", body_md: str(b.body_md, 60000, "Content", { required: false }) || "", image_url: httpsUrl(str(b.image_url, 400, "Image", { required: false }), "Image"), published: b.published === true, show_in_footer: b.show_in_footer === true, updated_at: new Date().toISOString() };
      await rest("POST", "cms_pages?on_conflict=slug", { body: row, prefer: "resolution=merge-duplicates,return=minimal" });
      await audit(actor, "page.save", slug, { published: row.published }); return { saved: true };
    },
    async "pages.delete"(b, actor) { confirmed(b); const slug = str(b.slug, 61, "Slug"); await rest("DELETE", `cms_pages?slug=eq.${encodeURIComponent(slug)}`, { prefer: "return=minimal" }); await audit(actor, "page.delete", slug); return { deleted: true }; },
    async "feedback.list"() { return { feedback: await rest("GET", "feedback?select=id,user_id,kind,rating,message,status,created_at&order=created_at.desc&limit=200") }; },
    async "feedback.status"(b, actor) { if (!["new", "read", "done"].includes(b.status)) throw new HttpError(400, "Invalid status."); await rest("PATCH", `feedback?id=eq.${id(b.id)}`, { body: { status: b.status }, prefer: "return=minimal" }); await audit(actor, "feedback.status", b.id, { status: b.status }); return { updated: true }; },
    async "signatures.list"() { return { signatures: await rest("GET", "signatures?select=*&order=sort_order.asc,created_at.asc&limit=50") }; },
    async "signatures.save"(b, actor) {
      const path = str(b.image_path, 100, "Signature image"); if (!SIG_PATH.test(path)) throw new HttpError(400, "Signature image path is invalid.");
      const saved = await rest("POST", "signatures", { body: { signer_name: str(b.signer_name, 80, "Signer name"), signer_title: str(b.signer_title, 80, "Signer title", { required: false }) || "", image_path: path, active: b.active !== false, sort_order: Math.max(0, Math.min(99, Number(b.sort_order) || 0)) }, prefer: "return=representation" });
      await audit(actor, "signature.create", saved && saved[0] && saved[0].id); return { signature: saved && saved[0] };
    },
    async "signatures.toggle"(b, actor) { await rest("PATCH", `signatures?id=eq.${id(b.id)}`, { body: { active: b.active === true }, prefer: "return=minimal" }); await audit(actor, "signature.toggle", b.id, { active: b.active === true }); return { updated: true }; },
    async "signatures.delete"(b, actor) {
      confirmed(b); const rows = await rest("GET", `signatures?id=eq.${id(b.id)}&select=image_path`);
      await rest("DELETE", `signatures?id=eq.${b.id}`, { prefer: "return=minimal" });
      const path = rows && rows[0] && rows[0].image_path;
      if (path && SIG_PATH.test(path)) { try { await fetch(`${process.env.SUPABASE_URL}/storage/v1/object/site-assets`, { method: "DELETE", headers: { apikey: process.env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: [path] }) }); } catch (e) { console.error("Signature file delete failed:", e.message); } }
      await audit(actor, "signature.delete", b.id); return { deleted: true };
    }
  };
};
