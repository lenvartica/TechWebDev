// Admin UI. Authorisation is enforced by /api/admin on the server; this file only presents data.
// Nothing here contains credentials. Admin rights are granted only in the database (profiles.is_admin).
(() => {
  const cfg = window.SCHOOL_CONFIG || {};
  const app = document.getElementById("app");
  let db, token = null;
  const $ = (tag, props = {}, ...kids) => { const e = document.createElement(tag); Object.entries(props).forEach(([k, v]) => { if (k === "onclick" || k === "onsubmit" || k === "onchange") e[k] = v; else if (k === "class") e.className = v; else if (v !== undefined && v !== null) e.setAttribute(k, v); }); kids.flat().forEach((c) => e.append(c instanceof Node ? c : document.createTextNode(String(c ?? "")))); return e; };
  const call = async (action, body = {}) => {
    const r = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ action, ...body }) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || `Request failed (${r.status})`); return j;
  };
  const msg = $("p", { class: "msg", role: "status" });
  const say = (t, bad) => { msg.textContent = t; msg.style.color = bad ? "#a00" : "#146c2e"; };
  const run = async (fn) => { try { say("Working…"); await fn(); } catch (e) { say(e.message, true); } };

  const tabs = {};
  const shell = (view) => { app.replaceChildren($("h1", {}, "Control centre"), $("nav", {}, Object.keys(tabs).map((n) => $("button", { type: "button", "aria-current": String(n === view), onclick: () => show(n) }, n)), $("button", { type: "button", onclick: async () => { await db.auth.signOut(); location.reload(); } }, "Sign out")), msg, $("div", { id: "view" })); };
  const show = (n) => { shell(n); say(""); tabs[n](document.getElementById("view")); };
  const table = (heads, rows) => $("table", {}, $("thead", {}, $("tr", {}, heads.map((h) => $("th", {}, h)))), $("tbody", {}, rows.map((r) => $("tr", {}, r.map((c) => $("td", {}, c))))));
  const fmt = (d) => (d ? new Date(d).toLocaleString() : "");

  tabs.Overview = (v) => run(async () => { const o = await call("overview"); v.replaceChildren($("div", { class: "cards" }, Object.entries({ Students: o.users, "Lesson completions": o.lessonCompletions, "Valid certificates": o.validCertificates, "Published articles": o.publishedArticles, "Active announcements": o.activeAnnouncements }).map(([k, n]) => $("div", { class: "card" }, $("strong", {}, n), $("div", {}, k))))); say(""); });

  tabs.Videos = (v) => run(async () => {
    const { lessons } = await call("lessons.list");
    const rows = lessons.map((l) => {
      const input = $("input", { type: "text", maxlength: "11", placeholder: "11-char YouTube ID", "aria-label": `Video ID for ${l.title}`, value: l.override ? l.override.video_id : "" });
      return [l.course_title, l.title, l.override ? `${l.override.video_title} (${l.override.video_channel})` : "Default (not verified)", input,
        $("button", { type: "button", onclick: () => run(async () => { await call("video.set", { lesson_slug: l.slug, video_id: input.value.trim() }); say("Verified with YouTube and saved."); show("Videos"); }) }, "Verify & save"),
        l.override ? $("button", { type: "button", class: "danger", onclick: () => { if (confirm("Remove this assigned video?")) run(async () => { await call("video.clear", { lesson_slug: l.slug, confirm: true }); show("Videos"); }); } }, "Clear") : ""];
    });
    v.replaceChildren($("p", {}, "IDs are checked against YouTube before they are saved. Lessons showing “Default” still use the built-in video."), table(["Course", "Lesson", "Current", "Video ID", "", ""], rows)); say("");
  });

  tabs.Articles = (v) => run(async () => {
    const { articles } = await call("article.list");
    const form = (a = {}) => {
      const f = {}; const field = (name, label, el) => { f[name] = el; return [$("label", {}, label), el]; };
      const ta = $("textarea", {}); ta.value = a.content_md || "";
      const status = $("select", {}, ["draft", "published", "archived"].map((s) => $("option", { value: s }, s))); status.value = a.status || "draft";
      const box = $("div", {}, $("h2", {}, a.id ? "Edit article" : "New article"),
        field("title", "Title", $("input", { value: a.title || "" })), field("slug", "Slug (lowercase, hyphens)", $("input", { value: a.slug || "" })), field("description", "Description (≤300 chars)", $("input", { value: a.description || "" })),
        field("category", "Category", $("input", { value: a.category || "" })), field("tags", "Tags (comma separated)", $("input", { value: (a.tags || []).join(", ") })), field("author", "Author", $("input", { value: a.author || "" })),
        field("featured_image_url", "Featured image URL (https)", $("input", { value: a.featured_image_url || "" })), field("seo_title", "SEO title (≤70)", $("input", { value: a.seo_title || "" })), field("seo_description", "SEO description (≤170)", $("input", { value: a.seo_description || "" })),
        field("status", "Status", status), field("content_md", "Content (Markdown: ## headings, lists, ``` code, [text](https://…))", ta),
        $("p", {}, $("button", { type: "button", onclick: () => run(async () => { await call("article.save", { id: a.id, title: f.title.value, slug: f.slug.value, description: f.description.value, category: f.category.value, tags: f.tags.value.split(","), author: f.author.value, featured_image_url: f.featured_image_url.value, seo_title: f.seo_title.value, seo_description: f.seo_description.value, status: f.status.value, content_md: f.content_md.value }); say("Saved."); show("Articles"); }) }, "Save")));
      return box;
    };
    const editor = $("div", {}, form());
    const list = table(["Title", "Status", "Updated", "", ""], articles.map((a) => [a.title, a.status, fmt(a.updated_at),
      $("button", { type: "button", onclick: () => run(async () => { const r = await call("article.get", { id: a.id }); editor.replaceChildren(form(r.article)); editor.scrollIntoView(); say(""); }) }, "Edit"),
      $("button", { type: "button", class: "danger", onclick: () => { if (confirm(`Permanently delete “${a.title}”?`)) run(async () => { await call("article.delete", { id: a.id, confirm: true }); show("Articles"); }); } }, "Delete")]));
    v.replaceChildren(list, editor); say("");
  });

  tabs.Announcements = (v) => run(async () => {
    const { announcements } = await call("announcement.list"); const input = $("input", { maxlength: "300", "aria-label": "Announcement message" });
    v.replaceChildren($("label", {}, "New announcement (shown site-wide while active)"), input, $("button", { type: "button", onclick: () => run(async () => { await call("announcement.save", { message: input.value, active: true }); show("Announcements"); }) }, "Publish"),
      table(["Message", "Active", "Created", "", ""], announcements.map((a) => [a.message, a.active ? "yes" : "no", fmt(a.created_at),
        $("button", { type: "button", onclick: () => run(async () => { await call("announcement.save", { id: a.id, message: a.message, active: !a.active }); show("Announcements"); }) }, a.active ? "Deactivate" : "Activate"),
        $("button", { type: "button", class: "danger", onclick: () => { if (confirm("Delete this announcement?")) run(async () => { await call("announcement.delete", { id: a.id, confirm: true }); show("Announcements"); }); } }, "Delete")]))); say("");
  });

  tabs.Certificates = (v) => run(async () => {
    const { certificates } = await call("certificates.list");
    v.replaceChildren(table(["Number", "Course", "Issued", "Status", ""], certificates.map((c) => [c.certificate_number, c.course_title, fmt(c.issued_at), c.revoked_at ? `Revoked: ${c.revoked_reason || ""}` : "Valid",
      c.revoked_at ? $("button", { type: "button", onclick: () => { if (confirm("Restore this certificate?")) run(async () => { await call("certificate.restore", { certificate_number: c.certificate_number, confirm: true }); show("Certificates"); }); } }, "Restore")
        : $("button", { type: "button", class: "danger", onclick: () => { const reason = prompt("Reason for revoking (shown publicly):"); if (reason) run(async () => { await call("certificate.revoke", { certificate_number: c.certificate_number, reason, confirm: true }); show("Certificates"); }); } }, "Revoke")]))); say("");
  });

  tabs.Students = (v) => run(async () => { const { users } = await call("users.list", { page: 0 }); v.replaceChildren($("p", {}, "Emails and private data are intentionally not shown here."), table(["Name", "Pro", "Admin", "Invite points", "Joined"], users.map((u) => [u.display_name || "(no name)", u.is_pro ? "yes" : "", u.is_admin ? "yes" : "", u.invite_points, fmt(u.created_at)]))); say(""); });
  tabs.Audit = (v) => run(async () => { const { logs } = await call("audit.list"); v.replaceChildren(table(["When", "Action", "Target", "Actor", "Detail"], logs.map((l) => [fmt(l.created_at), l.action, l.target || "", l.actor_id || "", JSON.stringify(l.detail)]))); say(""); });

  const login = () => {
    const email = $("input", { type: "email", autocomplete: "username", "aria-label": "Email" }), pw = $("input", { type: "password", autocomplete: "current-password", "aria-label": "Password" });
    const go = () => run(async () => { const { data, error } = await db.auth.signInWithPassword({ email: email.value, password: pw.value }); if (error) throw new Error("Sign-in failed."); token = data.session.access_token; await call("overview"); show("Overview"); });
    app.replaceChildren($("h1", {}, "Control centre"), $("p", {}, "Authorised administrators only."), $("label", {}, "Email"), email, $("label", {}, "Password"), pw, $("p", {}, $("button", { type: "button", onclick: go }, "Sign in")), msg);
  };
  (async () => {
    if (!window.supabase || !cfg.supabaseUrl) { app.textContent = "Supabase is not configured."; return; }
    db = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
    const { data } = await db.auth.getSession();
    if (data.session) { token = data.session.access_token; try { await call("overview"); show("Overview"); return; } catch { await db.auth.signOut(); } }
    login();
  })();
})();
