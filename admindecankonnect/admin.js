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

  // ---- Library: free PDF courses (cybersecurity, ethical hacking, ...). Files go straight to Supabase Storage (admins only). ----
  const LIB_CATS = [["cybersecurity", "Cybersecurity"], ["ethical-hacking", "Ethical hacking"], ["networking", "Networking"], ["linux", "Linux & servers"], ["web-development", "Web development"], ["programming", "Programming"], ["digital-forensics", "Digital forensics"], ["cloud-devops", "Cloud & DevOps"], ["ai-data", "AI & data"], ["other", "Other"]];
  const IMG_EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx".replace(/x/g, () => ((Math.random() * 16) | 0).toString(16)));
  const pub = (path) => (path ? db.storage.from("library").getPublicUrl(path).data.publicUrl : "");
  const upload = async (file, prefix, ext) => { const path = `${prefix}/${uuid()}.${ext}`; const { error } = await db.storage.from("library").upload(path, file, { contentType: file.type, upsert: false, cacheControl: "31536000" }); if (error) throw new Error(`Upload failed: ${error.message}`); return path; };
  const checkImage = (file, label, maxMb) => { if (!IMG_EXT[file.type]) throw new Error(`${label} must be a JPG, PNG or WebP image.`); if (file.size > maxMb * 1048576) throw new Error(`${label} must be under ${maxMb} MB.`); };
  const checkPdf = async (file) => { if (file.type !== "application/pdf") throw new Error("The course file must be a PDF."); if (file.size > 100 * 1048576) throw new Error("The PDF must be under 100 MB."); const head = new TextDecoder().decode(await file.slice(0, 5).arrayBuffer()); if (!head.startsWith("%PDF")) throw new Error("That file is not a real PDF."); };

  tabs.Library = (v) => run(async () => {
    const { courses } = await call("library.list");
    const known = new Map(); courses.forEach((c) => { if (!known.has(c.uploader_name)) known.set(c.uploader_name, c.uploader_photo_path); });
    const f = {}; const field = (name, label, el, hint) => { f[name] = el; return [$("label", {}, label), el, hint ? $("small", {}, hint) : ""]; };
    const category = $("select", {}, LIB_CATS.map(([k, l]) => $("option", { value: k }, l)));
    const level = $("select", {}, ["beginner", "intermediate", "advanced"].map((l) => $("option", { value: l }, l)));
    const status = $("select", {}, [["published", "Published (free for everyone)"], ["draft", "Draft (hidden)"]].map(([k, l]) => $("option", { value: k }, l)));
    const desc = $("textarea", { maxlength: "400", placeholder: "Two or three sentences on what learners will gain." }); desc.style.minHeight = "6rem";
    const reuse = $("select", {}, [$("option", { value: "" }, "— new uploader —"), ...[...known.keys()].map((n) => $("option", { value: n }, n))]);
    const photoNote = $("small", {}, "");
    let reusedPhoto = null;
    reuse.onchange = () => { reusedPhoto = reuse.value ? known.get(reuse.value) || null : null; f.uploader.value = reuse.value; photoNote.textContent = reusedPhoto ? "Using this uploader's saved profile photo (choose a file below to replace it)." : ""; };
    const fileIn = (accept) => $("input", { type: "file", accept });
    const form = $("div", {}, $("h2", {}, "Upload a new PDF course"),
      $("p", {}, "Free for every visitor. Only upload material you wrote or have permission to share. Security content is for authorised, legal learning."),
      field("title", "Course title", $("input", { maxlength: "160" })), field("desc", "Short description (10–400 characters)", desc),
      field("category", "Category", category), field("level", "Level", level),
      $("label", {}, "Reuse a previous uploader"), reuse,
      field("uploader", "Uploaded by (name shown publicly)", $("input", { maxlength: "80" })),
      field("photo", "Uploader profile photo (JPG/PNG/WebP, max 3 MB)", fileIn("image/jpeg,image/png,image/webp")), photoNote,
      field("cover", "Cover photo (JPG/PNG/WebP, max 5 MB, landscape works best)", fileIn("image/jpeg,image/png,image/webp")),
      field("pdf", "Course PDF (max 100 MB)", fileIn("application/pdf")), field("status", "Visibility", status),
      $("p", {}, $("button", { type: "button", onclick: () => run(async () => {
        const pdf = f.pdf.files[0], cover = f.cover.files[0], photo = f.photo.files[0];
        if (!f.title.value.trim() || !desc.value.trim() || !f.uploader.value.trim()) throw new Error("Title, description and uploaded-by name are required.");
        if (!pdf || !cover) throw new Error("Choose both a PDF and a cover photo.");
        await checkPdf(pdf); checkImage(cover, "The cover photo", 5); if (photo) checkImage(photo, "The profile photo", 3);
        say("Uploading files… keep this tab open.");
        const uploaded = [];
        try {
          const pdfPath = await upload(pdf, "pdf", "pdf"); uploaded.push(pdfPath);
          const coverPath = await upload(cover, "cover", IMG_EXT[cover.type]); uploaded.push(coverPath);
          const photoPath = photo ? await upload(photo, "avatar", IMG_EXT[photo.type]) : reusedPhoto;
          await call("library.save", { title: f.title.value, description: desc.value, category: category.value, level: level.value, status: status.value, uploader_name: f.uploader.value, uploader_photo_path: photoPath, cover_path: coverPath, pdf_path: pdfPath, pdf_bytes: pdf.size });
        } catch (e) { if (uploaded.length) await db.storage.from("library").remove(uploaded).catch(() => {}); throw e; }
        show("Library"); say("Course published. It is free for everyone on the Library page.");
      }) }, "Upload course")));
    const list = table(["Cover", "Course", "Uploaded by", "Status", "", ""], courses.map((c) => [
      $("img", { src: pub(c.cover_path), alt: "", width: "72", height: "48", style: "object-fit:cover;border-radius:4px" }),
      $("span", {}, $("strong", {}, c.title), $("br"), `${c.category} · ${c.level} · ${c.pdf_bytes ? (c.pdf_bytes / 1048576).toFixed(1) + " MB" : ""}`),
      $("span", { style: "display:flex;align-items:center;gap:.4rem" }, c.uploader_photo_path ? $("img", { src: pub(c.uploader_photo_path), alt: "", width: "28", height: "28", style: "border-radius:50%;object-fit:cover" }) : "", c.uploader_name),
      c.status,
      $("button", { type: "button", onclick: () => run(async () => { await call("library.status", { id: c.id, status: c.status === "published" ? "draft" : "published" }); show("Library"); }) }, c.status === "published" ? "Unpublish" : "Publish"),
      $("button", { type: "button", class: "danger", onclick: () => { if (confirm(`Permanently delete “${c.title}” and its files?`)) run(async () => { await call("library.delete", { id: c.id, confirm: true }); show("Library"); }); } }, "Delete")]));
    v.replaceChildren(form, $("h2", {}, `Library (${courses.length})`), list); say("");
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
    const email = $("input", { type: "email", autocomplete: "username", "aria-label": "Email", placeholder: "you@example.com", required: "" }), pw = $("input", { type: "password", autocomplete: "current-password", "aria-label": "Password", placeholder: "Your password", required: "" });
    const enter = async (session) => { token = session.access_token; try { await call("overview"); } catch (e) { await db.auth.signOut(); token = null; throw e; } show("Overview"); };
    const go = () => run(async () => { const { data, error } = await db.auth.signInWithPassword({ email: email.value.trim(), password: pw.value }); if (error) throw new Error("Sign-in failed. Check your email and password."); await enter(data.session); });
    const google = () => run(async () => { const { error } = await db.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname } }); if (error) throw new Error("Google sign-in is not available yet. Ask the site owner to enable the Google provider in Supabase."); });
    const gbtn = $("button", { type: "button", class: "adm-google", onclick: google }, $("span", { "aria-hidden": "true", class: "adm-g" }, "G"), "Continue with Google");
    const form = $("form", { class: "adm-card", onsubmit: (e) => { e.preventDefault(); go(); } },
      $("p", { class: "adm-eyebrow" }, "TECHS WEB DEV SCHOOL"), $("h1", {}, "Control centre"), $("p", { class: "adm-sub" }, "Authorised administrators only."),
      gbtn, $("div", { class: "adm-or" }, $("span", {}, "or use your email")),
      $("label", {}, "Email"), email, $("label", {}, "Password"), pw, $("button", { type: "submit", class: "adm-primary" }, "Sign in"), msg,
      $("p", { class: "adm-fine" }, "Google works only for accounts already marked as administrators."));
    app.replaceChildren($("div", { class: "adm-login" }, form));
  };
  (async () => {
    if (!window.supabase || !cfg.supabaseUrl) { app.textContent = "Supabase is not configured."; return; }
    db = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
    const { data } = await db.auth.getSession();
    if (data.session) { token = data.session.access_token; try { await call("overview"); show("Overview"); return; } catch (e) { await db.auth.signOut(); login(); say(e.message === "Not authorised." ? "That account is not an administrator." : e.message, true); return; } }
    login();
  })();
})();
