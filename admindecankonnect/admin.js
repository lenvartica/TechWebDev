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
  const toast = (t, bad) => { const box = document.getElementById("toasts"); if (!box) return false; if (!t) return true; const el = $("div", { class: "toast" + (bad ? " bad" : ""), role: bad ? "alert" : "status" }, t); box.append(el); setTimeout(() => el.classList.add("out"), bad ? 6000 : 3200); setTimeout(() => el.remove(), bad ? 6400 : 3600); return true; };
  const say = (t, bad) => { if (t === "Working…") { document.body.classList.add("is-busy"); return; } document.body.classList.remove("is-busy"); if (!toast(t, bad)) { msg.textContent = t; msg.style.color = bad ? "#a00" : "#146c2e"; } };
  const run = async (fn) => { try { say("Working…"); await fn(); document.body.classList.remove("is-busy"); } catch (e) { say(e.message, true); } };

  const tabs = {};
  const ICON = { Overview: "◎", Videos: "▶", Library: "▤", Articles: "✎", Announcements: "✦", Notifications: "🔔", Pages: "▭", "Site settings": "⚙", Signatures: "✍", Certificates: "✔", Students: "☺", Audit: "☰" };
  const theme = (() => { try { return localStorage.getItem("adm-theme") || "light"; } catch { return "light"; } })();
  document.documentElement.dataset.theme = theme;
  let me = "Admin";
  const shell = (view) => {
    const nav = $("nav", { class: "side-nav", "aria-label": "Admin sections" }, Object.keys(tabs).map((n) => $("button", { type: "button", "aria-current": String(n === view), onclick: () => { document.body.classList.remove("nav-open"); show(n); } }, $("span", { class: "ico", "aria-hidden": "true" }, ICON[n] || "•"), n)));
    const side = $("aside", { class: "side" }, $("div", { class: "side-brand" }, $("span", { class: "brand-mark", "aria-hidden": "true" }, "T"), $("span", {}, $("strong", {}, "Control centre"), $("small", {}, "TechsWebDev admin"))), nav,
      $("div", { class: "side-foot" }, $("a", { href: "/", target: "_blank", rel: "noopener" }, "View site ↗"), $("a", { href: "/library/", target: "_blank", rel: "noopener" }, "Open library ↗"), $("button", { type: "button", onclick: async () => { await db.auth.signOut(); location.reload(); } }, "Sign out")));
    const top = $("header", { class: "topbar" }, $("button", { type: "button", class: "menu-btn", "aria-label": "Open menu", onclick: () => document.body.classList.toggle("nav-open") }, "☰"), $("h1", {}, view),
      $("span", { class: "grow" }), $("span", { class: "hello" }, `Hi, ${me}`),
      $("button", { type: "button", class: "ghost", "aria-label": "Toggle dark mode", title: "Light / dark", onclick: () => { const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = t; try { localStorage.setItem("adm-theme", t); } catch {} } }, "☾ / ☀"));
    app.className = "app-full";
    app.replaceChildren($("div", { class: "adm-shell" }, side, $("div", { class: "adm-main" }, top, $("main", { id: "view", class: "view" })), $("div", { class: "scrim", onclick: () => document.body.classList.remove("nav-open") })), $("div", { id: "toasts", "aria-live": "polite" }));
  };
  const show = (n) => { shell(n); tabs[n](document.getElementById("view")); };
  // Tables get a live filter box, and rows are clickable to highlight. Pass { csv: "name.csv" } to add an export button.
  const table = (heads, rows, opts = {}) => {
    const tbody = $("tbody", {}, rows.map((r) => $("tr", {}, r.map((c) => $("td", {}, c)))));
    const t = $("table", {}, $("thead", {}, $("tr", {}, heads.map((h) => $("th", {}, h)))), tbody);
    const count = $("span", { class: "count" }, `${rows.length} row${rows.length === 1 ? "" : "s"}`);
    const q = $("input", { type: "search", placeholder: "Filter…", "aria-label": "Filter rows", class: "filter" });
    q.oninput = () => { const k = q.value.toLowerCase(); let n = 0; [...tbody.rows].forEach((tr) => { const hit = !k || tr.textContent.toLowerCase().includes(k); tr.hidden = !hit; if (hit) n++; }); count.textContent = `${n} row${n === 1 ? "" : "s"}`; };
    const bar = $("div", { class: "tbl-bar" }, q, count);
    if (opts.csv) bar.append($("button", { type: "button", class: "ghost", onclick: () => { const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`; const body = [heads, ...rows.map((r) => r.map((c) => (c instanceof Node ? c.textContent : c)))].map((r) => r.map(esc).join(",")).join("\n"); const a = $("a", { href: URL.createObjectURL(new Blob([body], { type: "text/csv" })), download: opts.csv }); a.click(); say("Exported " + opts.csv); } }, "Export CSV"));
    return $("div", { class: "tbl" }, rows.length > 5 || opts.csv ? bar : "", $("div", { class: "tbl-scroll" }, t));
  };
  const fmt = (d) => (d ? new Date(d).toLocaleString() : "");

  const countUp = (el, n) => { const to = Number(n) || 0; if (matchMedia("(prefers-reduced-motion: reduce)").matches || to < 2) { el.textContent = to; return; } const t0 = performance.now(); const step = (t) => { const k = Math.min(1, (t - t0) / 900); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  // ---- Growth charts: weekly signups, completions, certificates and uploads (pure SVG, no libraries) ----
  const SERIES = [["signups", "New students", "#425de5"], ["completions", "Lessons completed", "#6d9a12"], ["certificates", "Certificates", "#b88a0b"], ["uploads", "Library uploads", "#c4506f"]];
  const svg = (tag, attrs = {}, ...kids) => { const e = document.createElementNS("http://www.w3.org/2000/svg", tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); kids.forEach((c) => e.append(c)); return e; };
  const growthPanel = () => {
    const panel = $("section", { class: "panel growth" }); let weeks = 12; const on = new Set(["signups", "completions"]); let data = null;
    const range = $("select", { "aria-label": "Time range" }, [[8, "Last 8 weeks"], [12, "Last 12 weeks"], [26, "Last 26 weeks"]].map(([v, l]) => $("option", { value: v }, l))); range.value = "12";
    const chips = $("div", { class: "chips" }), plot = $("div", { class: "plot" }), tip = $("div", { class: "tip", hidden: "" }), summary = $("div", { class: "summary" }), tops = $("div", { class: "tops" });
    const draw = () => {
      if (!data) return; const W = 760, H = 260, m = { l: 36, r: 12, t: 14, b: 26 }, n = data.labels.length;
      const act = SERIES.filter(([k]) => on.has(k)); const max = Math.max(1, ...act.flatMap(([k]) => data.series[k])); const nice = Math.max(4, Math.ceil(max / 4) * 4);
      const x = (i) => m.l + (i * (W - m.l - m.r)) / Math.max(1, n - 1), y = (v) => H - m.b - (v / nice) * (H - m.t - m.b);
      const g = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Weekly activity chart", class: "chart" });
      for (let t = 0; t <= 4; t++) { const v = (nice / 4) * t; g.append(svg("line", { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), class: "grid" })); const tx = svg("text", { x: m.l - 6, y: y(v) + 4, class: "ax", "text-anchor": "end" }); tx.textContent = Math.round(v); g.append(tx); }
      data.labels.forEach((l, i) => { if (n <= 12 || i % 2 === 0) { const tx = svg("text", { x: x(i), y: H - 8, class: "ax", "text-anchor": i === n - 1 ? "end" : i === 0 ? "start" : "middle" }); tx.textContent = new Date(l).toLocaleDateString(undefined, { day: "numeric", month: "short" }); g.append(tx); } });
      act.forEach(([k, , c]) => { const pts = data.series[k].map((v, i) => `${x(i)},${y(v)}`); g.append(svg("path", { d: `M${x(0)},${y(0)} L${pts.join(" L")} L${x(n - 1)},${y(0)} Z`, fill: c, opacity: ".12" }), svg("polyline", { points: pts.join(" "), fill: "none", stroke: c, "stroke-width": "2.5", "stroke-linejoin": "round", "stroke-linecap": "round", class: "line" })); data.series[k].forEach((v, i) => g.append(svg("circle", { cx: x(i), cy: y(v), r: 3.2, fill: c }))); });
      const hover = svg("line", { y1: m.t, y2: H - m.b, class: "hover", visibility: "hidden" }); g.append(hover);
      g.onpointermove = (e) => { const r = g.getBoundingClientRect(); const px = ((e.clientX - r.left) / r.width) * W; const i = Math.max(0, Math.min(n - 1, Math.round(((px - m.l) / (W - m.l - m.r)) * (n - 1)))); hover.setAttribute("x1", x(i)); hover.setAttribute("x2", x(i)); hover.setAttribute("visibility", "visible"); tip.hidden = false; tip.replaceChildren($("strong", {}, "Week of " + new Date(data.labels[i]).toLocaleDateString(undefined, { day: "numeric", month: "short" })), ...act.map(([k, l, c]) => $("div", {}, $("i", { style: `background:${c}` }), `${l}: ${data.series[k][i]}`))); tip.style.left = Math.min(Math.max(8, (x(i) / W) * r.width - 70), r.width - 160) + "px"; };
      g.onpointerleave = () => { tip.hidden = true; hover.setAttribute("visibility", "hidden"); };
      plot.replaceChildren(g, tip);
      const sum = (a) => a.reduce((p, c) => p + c, 0), last = (a) => a[a.length - 1], prev = (a) => a[a.length - 2] || 0;
      summary.replaceChildren(...SERIES.map(([k, l, c]) => { const a = data.series[k], d = last(a) - prev(a); return $("div", { class: "sum" }, $("span", { style: `color:${c}` }, l), $("strong", {}, sum(a)), $("small", {}, `${last(a)} this week `, $("em", { class: d >= 0 ? "up" : "down" }, `${d >= 0 ? "▲" : "▼"} ${Math.abs(d)} vs last`))); }));
      tops.replaceChildren($("h4", {}, "Most completed lessons"), data.topLessons.length ? $("ol", {}, data.topLessons.map((t) => $("li", {}, $("span", {}, t.slug), $("b", {}, t.count)))) : $("p", { class: "muted" }, "No completions in this period yet."));
    };
    const chipsDraw = () => chips.replaceChildren(...SERIES.map(([k, l, c]) => $("button", { type: "button", class: "chipbtn", "aria-pressed": String(on.has(k)), style: `--c:${c}`, onclick: () => { on.has(k) ? (on.size > 1 && on.delete(k)) : on.add(k); chipsDraw(); draw(); } }, $("i", { style: `background:${c}` }), l)));
    const load = () => run(async () => { data = await call("analytics", { weeks }); draw(); say(""); });
    range.onchange = () => { weeks = Number(range.value); load(); };
    panel.append($("div", { class: "growth-head" }, $("h3", {}, "Growth over time"), range), chips, plot, summary, tops); chipsDraw(); load();
    return panel;
  };
  tabs.Overview = (v) => run(async () => {
    const o = await call("overview");
    const stats = [["Students", o.users, "☺", "blue", "Students"], ["Lesson completions", o.lessonCompletions, "✔", "lime", "Students"], ["Certificates", o.validCertificates, "★", "amber", "Certificates"], ["Library PDFs", o.libraryCourses, "▤", "rose", "Library"], ["Published articles", o.publishedArticles, "✎", "violet", "Articles"], ["Announcements", o.activeAnnouncements, "✦", "sky", "Announcements"]];
    const max = Math.max(1, ...stats.map((x) => Number(x[1]) || 0));
    const cards = $("div", { class: "stat-grid" }, stats.map(([k, n, ic, tone, go]) => { const num = $("strong", {}, "0"); setTimeout(() => countUp(num, n), 60); return $("button", { type: "button", class: `stat tone-${tone}`, onclick: () => show(go) }, $("span", { class: "stat-ico", "aria-hidden": "true" }, ic), num, $("span", {}, k), $("i", { class: "bar" }, $("b", { style: `width:${Math.max(4, ((Number(n) || 0) / max) * 100)}%` }))); }));
    const hour = new Date().getHours(); const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
    const actions = $("div", { class: "quick" }, [["▤ Upload a PDF course", "Library"], ["✎ Write an article", "Articles"], ["✦ Post an announcement", "Announcements"], ["▶ Assign a lesson video", "Videos"]].map(([l, t]) => $("button", { type: "button", onclick: () => show(t) }, l)));
    const feed = $("ul", { class: "feed" }, (o.recent || []).length ? o.recent.map((l) => $("li", {}, $("span", { class: "dot" }), $("span", {}, $("strong", {}, l.action), l.target ? ` · ${String(l.target).slice(0, 40)}` : ""), $("time", {}, fmt(l.created_at)))) : [$("li", {}, "No activity yet. Your first upload will show here.")]);
    v.replaceChildren($("section", { class: "welcome" }, $("div", {}, $("p", { class: "eyebrow" }, new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })), $("h2", {}, `${greet}, ${me}.`), $("p", {}, "Here is how the school is doing right now. Click any card to jump in.")), actions), cards,
      growthPanel(), $("section", { class: "panel" }, $("h3", {}, "Recent activity"), feed)); say("");
  });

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
    const fileIn = (accept) => { const i = $("input", { type: "file", accept }); const pv = $("img", { alt: "Preview of the chosen image", class: "pv", hidden: "" }); i.onchange = () => { const file = i.files[0]; if (file && file.type.startsWith("image/")) { pv.src = URL.createObjectURL(file); pv.hidden = false; } else pv.hidden = true; }; i.pv = pv; return i; };
    const form = $("div", {}, $("h2", {}, "Upload a new PDF course"),
      $("p", {}, "Free for every visitor. Only upload material you wrote or have permission to share. Security content is for authorised, legal learning."),
      field("title", "Course title", $("input", { maxlength: "160" })), field("desc", "Short description (10–400 characters)", desc),
      field("category", "Category", category), field("level", "Level", level),
      $("label", {}, "Reuse a previous uploader"), reuse,
      field("uploader", "Uploaded by (name shown publicly)", $("input", { maxlength: "80" })),
      field("photo", "Uploader profile photo (JPG/PNG/WebP, max 3 MB)", fileIn("image/jpeg,image/png,image/webp")), (() => f.photo.pv)(), photoNote,
      field("cover", "Cover photo (JPG/PNG/WebP, max 5 MB, landscape works best)", fileIn("image/jpeg,image/png,image/webp")), (() => f.cover.pv)(),
      field("pdf", "Course PDF (max 100 MB)", fileIn("application/pdf")), field("status", "Visibility", status),
      $("p", {}, $("button", { type: "button", onclick: () => run(async () => {
        const pdf = f.pdf.files[0], cover = f.cover.files[0], photo = f.photo.files[0];
        if (!f.title.value.trim() || !desc.value.trim() || !f.uploader.value.trim()) throw new Error("Title, description and uploaded-by name are required.");
        if (!pdf || !cover) throw new Error("Choose both a PDF and a cover photo.");
        await checkPdf(pdf); checkImage(cover, "The cover photo", 5); if (photo) checkImage(photo, "The profile photo", 3);
        toast("Uploading files… keep this tab open.");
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

  // ---- Site controls: notifications, pages, settings (footer, social, link previews, certificates) and signatures ----
  const lines = (arr) => (arr || []).map((l) => `${l.label} | ${l.url}`).join("\n");
  const parseLines = (t) => t.split("\n").map((x) => x.trim()).filter(Boolean).map((x) => { const [label, ...u] = x.split("|"); return { label: (label || "").trim(), url: u.join("|").trim() }; });
  const toLocal = (d) => { if (!d) return ""; const x = new Date(d); return new Date(x.getTime() - x.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
  const field = (f, name, label, el) => { f[name] = el; return [$("label", {}, label), el]; };
  const sel = (opts, val) => { const s = $("select", {}, opts.map((o) => $("option", { value: o }, o))); s.value = val; return s; };
  const check = (checked) => { const c = $("input", { type: "checkbox" }); c.checked = !!checked; return c; };

  let prefillRecipient = null;
  tabs.Notifications = (v) => run(async () => {
    const [{ notifications }, { users }] = await Promise.all([call("notifications.list"), call("users.list", { page: 0 }).catch(() => ({ users: [] }))]);
    const userMap = new Map((users || []).map((u) => [u.id, u.display_name || u.id.slice(0, 8)]));
    const form = (n = {}) => {
      const f = {}; const body = $("textarea", { maxlength: "600", rows: "3" }); body.value = n.body || "";
      f.pinned = check(n.pinned); f.active = check(n.active !== false);
      const initAudience = n.audience || (prefillRecipient ? "user" : "all");
      const initRecipient = n.recipient_id || prefillRecipient || "";
      prefillRecipient = null;
      const audSel = $("select", {}, [
        ["all", "All visitors (broadcast)"],
        ["guests", "Guests only"],
        ["members", "Signed-in learners"],
        ["pro", "Pro members"],
        ["user", "Specific student (Inbox)"]
      ].map(([val, lbl]) => $("option", { value: val }, lbl)));
      audSel.value = initAudience;
      const recSel = $("select", {}, [$("option", { value: "" }, "— choose student —"), ...(users || []).map((u) => $("option", { value: u.id }, `${u.display_name || "(no name)"} (${u.id.slice(0, 8)})`))]);
      recSel.value = initRecipient;
      const recWrap = $("div", {}, $("label", {}, "Recipient student (Inbox)"), recSel);
      recWrap.hidden = audSel.value !== "user";
      audSel.onchange = () => { recWrap.hidden = audSel.value !== "user"; };
      f.audience = audSel; f.recipient_id = recSel;
      return $("div", { class: "panel" }, $("h2", {}, n.id ? "Edit notification" : "New notification"),
        field(f, "title", "Title", $("input", { maxlength: "120", value: n.title || "" })), field(f, "body", "Message (optional, ≤600 chars)", body), field(f, "link_url", "Link (optional: /courses/ or https://…)", $("input", { value: n.link_url || "" })),
        field(f, "kind", "Style", sel(["info", "success", "warning", "promo"], n.kind || "info")), $("label", {}, "Who sees it"), audSel, recWrap,
        field(f, "starts_at", "Show from", $("input", { type: "datetime-local", value: toLocal(n.starts_at || new Date()) })), field(f, "ends_at", "Hide after (optional)", $("input", { type: "datetime-local", value: toLocal(n.ends_at) })),
        $("label", {}, f.pinned, " Pin as a top banner until dismissed"), $("label", {}, f.active, " Active"),
        $("p", {}, $("button", { type: "button", onclick: () => run(async () => {
          if (f.audience.value === "user" && !f.recipient_id.value) throw new Error("Choose a student to receive this inbox notification.");
          await call("notifications.save", { id: n.id, title: f.title.value, body: f.body.value, link_url: f.link_url.value, kind: f.kind.value, audience: f.audience.value, recipient_id: f.audience.value === "user" ? f.recipient_id.value : null, pinned: f.pinned.checked, active: f.active.checked, starts_at: f.starts_at.value ? new Date(f.starts_at.value).toISOString() : null, ends_at: f.ends_at.value ? new Date(f.ends_at.value).toISOString() : null });
          say(f.audience.value === "user" ? "Sent to student's inbox." : "Notification saved."); show("Notifications");
        }) }, n.id ? "Save changes" : "Send notification")));
    };
    const editor = $("div", {}, form());
    const state = (n) => (!n.active ? "off" : n.ends_at && Date.parse(n.ends_at) < Date.now() ? "expired" : Date.parse(n.starts_at) > Date.now() ? "scheduled" : "live");
    const audLabel = (n) => (n.audience === "user" ? `Inbox: ${userMap.get(n.recipient_id) || (n.recipient_id || "").slice(0, 8)}` : n.audience);
    const list = table(["Title", "Style", "Audience", "Status", "Window", "", "", ""], notifications.map((n) => [n.title, n.kind, audLabel(n), state(n), `${fmt(n.starts_at)}${n.ends_at ? " → " + fmt(n.ends_at) : ""}`,
      $("button", { type: "button", onclick: () => { editor.replaceChildren(form(n)); editor.scrollIntoView(); } }, "Edit"),
      $("button", { type: "button", onclick: () => run(async () => { await call("notifications.save", { ...n, active: !n.active }); show("Notifications"); }) }, n.active ? "Turn off" : "Turn on"),
      $("button", { type: "button", class: "danger", onclick: () => { if (confirm(`Delete “${n.title}”?`)) run(async () => { await call("notifications.delete", { id: n.id, confirm: true }); show("Notifications"); }); } }, "Delete")]));
    v.replaceChildren($("p", {}, "Broadcast notifications appear in the bell on every page. Personal notifications go directly to a student's dashboard Inbox."), list, editor); say("");
  });

  tabs.Pages = (v) => run(async () => {
    const { pages } = await call("pages.list");
    const form = (p = {}) => {
      const f = {}; const ta = $("textarea", { rows: "14" }); ta.value = p.body_md || ""; f.published = check(p.published); f.show_in_footer = check(p.show_in_footer);
      return $("div", { class: "panel" }, $("h2", {}, p.slug ? `Edit page /p/${p.slug}/` : "New page"),
        field(f, "title", "Title", $("input", { maxlength: "120", value: p.title || "" })), field(f, "slug", "Slug (address: /p/your-slug/)", $("input", { value: p.slug || "", readonly: p.slug ? "readonly" : undefined })),
        field(f, "description", "Description (used in search and link previews, ≤300)", $("input", { maxlength: "300", value: p.description || "" })), field(f, "image_url", "Preview image URL (https, optional)", $("input", { value: p.image_url || "" })),
        field(f, "body_md", "Content (Markdown: ## headings, lists, ``` code, [text](https://…))", ta),
        $("label", {}, f.published, " Published"), $("label", {}, f.show_in_footer, " Show link in the footer"),
        $("p", {}, $("button", { type: "button", onclick: () => run(async () => { await call("pages.save", { slug: f.slug.value, title: f.title.value, description: f.description.value, image_url: f.image_url.value, body_md: f.body_md.value, published: f.published.checked, show_in_footer: f.show_in_footer.checked }); say("Page saved."); show("Pages"); }) }, "Save page")));
    };
    const editor = $("div", {}, form());
    const list = table(["Title", "Address", "Published", "Footer", "Updated", "", "", ""], pages.map((p) => [p.title, `/p/${p.slug}/`, p.published ? "yes" : "draft", p.show_in_footer ? "yes" : "no", fmt(p.updated_at),
      $("button", { type: "button", onclick: () => { editor.replaceChildren(form(p)); editor.scrollIntoView(); } }, "Edit"),
      $("a", { href: `/p/${p.slug}/`, target: "_blank", rel: "noopener" }, "View ↗"),
      $("button", { type: "button", class: "danger", onclick: () => { if (confirm(`Delete page “${p.title}”?`)) run(async () => { await call("pages.delete", { slug: p.slug, confirm: true }); show("Pages"); }); } }, "Delete")]));
    v.replaceChildren($("p", {}, "Create pages such as FAQ, Contact, Scholarships or Community Rules. Published pages get their own link preview automatically."), list, editor); say("");
  });

  // ---- Social links editor: platform dropdown + URL per row, with live SVG preview ----
  const SOCIAL_PLATFORMS = [
    ["whatsapp", "WhatsApp"],
    ["youtube", "YouTube"],
    ["x", "X (Twitter)"],
    ["facebook", "Facebook"],
    ["instagram", "Instagram"],
    ["linkedin", "LinkedIn"],
    ["github", "GitHub"],
    ["telegram", "Telegram"],
    ["tiktok", "TikTok"],
    ["discord", "Discord"],
    ["email", "Email"],
    ["phone", "Phone"],
    ["website", "Website"]
  ];
  const socialIcon = (platform) => {
    const icons = window.TWD_ICONS && window.TWD_ICONS.SOCIAL;
    if (!icons || !icons[platform]) return "";
    return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[platform]}</svg>`;
  };

  const socialEditor = (existingSocials) => {
    const rows = [];
    const container = $("div", { class: "social-rows" });

    const addRow = (platform = "", label = "", url = "") => {
      const platSel = $("select", { "aria-label": "Platform" }, SOCIAL_PLATFORMS.map(([val, lbl]) => $("option", { value: val }, lbl)));
      platSel.value = platform || "whatsapp";
      const preview = $("span", { class: "social-preview" });
      const updatePreview = () => { preview.innerHTML = socialIcon(platSel.value); };
      platSel.onchange = updatePreview;
      updatePreview();
      const labelIn = $("input", { type: "text", maxlength: "60", placeholder: "Display label", value: label || "" });
      const urlIn = $("input", { type: "text", maxlength: "500", placeholder: "https://… or mailto: or tel:", value: url || "" });
      const removeBtn = $("button", { type: "button", class: "danger", style: "padding:.35rem .6rem;font-size:.8rem", onclick: () => { const idx = rows.indexOf(row); if (idx > -1) rows.splice(idx, 1); row.remove(); } }, "✕");
      const row = $("div", { class: "social-row", style: "display:grid;grid-template-columns:28px 130px 1fr 1fr auto;gap:.5rem;align-items:center;margin-bottom:.5rem" }, preview, platSel, labelIn, urlIn, removeBtn);
      row._data = () => ({ platform: platSel.value, label: labelIn.value.trim(), url: urlIn.value.trim() });
      rows.push(row);
      container.append(row);
    };

    // Seed from existing socials
    (existingSocials || []).forEach(s => {
      const plat = s.platform || guessPlat(s.label, s.url);
      addRow(plat, s.label, s.url);
    });

    const addBtn = $("button", { type: "button", class: "ghost", style: "margin-top:.4rem", onclick: () => addRow() }, "+ Add social link");
    const wrap = $("div", {}, $("label", {}, "Social & contact links"), $("small", {}, "Pick a platform, enter a label and URL. These show with SVG icons in the footer."), container, addBtn);
    wrap.getData = () => rows.map(r => r._data()).filter(d => d.url);
    return wrap;
  };

  // Best-effort guess of platform from label/url for migrating old data
  const guessPlat = (label, url) => {
    const t = ((label || "") + " " + (url || "")).toLowerCase();
    if (/whatsapp|wa\.me|chat\.whatsapp/.test(t)) return "whatsapp";
    if (/youtube|youtu\.be/.test(t)) return "youtube";
    if (/twitter|x\.com/.test(t)) return "x";
    if (/facebook|fb\.com/.test(t)) return "facebook";
    if (/instagram/.test(t)) return "instagram";
    if (/linkedin/.test(t)) return "linkedin";
    if (/github/.test(t)) return "github";
    if (/telegram|t\.me/.test(t)) return "telegram";
    if (/tiktok/.test(t)) return "tiktok";
    if (/discord/.test(t)) return "discord";
    if (/mailto:/.test(t)) return "email";
    if (/tel:/.test(t)) return "phone";
    return "website";
  };

  tabs["Site settings"] = (v) => run(async () => {
    const { settings } = await call("settings.get"); const g = settings.general || {}, ft = settings.footer || {}, se = settings.seo || {}, ce = settings.certificate || {};
    const save = (key, value) => run(async () => { await call("settings.save", { key, value }); say("Saved. Visitors see changes within about a minute."); });
    const A = {}, B = {}, C = {}, D = {};
    A.maint = check(g.maintenance && g.maintenance.on); const ftLinks = $("textarea", { rows: "4", placeholder: "Label | https://… (one per line)" }); ftLinks.value = lines(ft.links);
    const ftText = $("textarea", { rows: "2", maxlength: "300" }); ftText.value = ft.text || ""; const kw = $("textarea", { rows: "2" }); kw.value = se.keywords || "";
    D.show = check(ce.show_signatures !== false);

    const socEdit = socialEditor(ft.socials);

    const prev = $("div", { class: "og-preview" }); const paint = () => { prev.replaceChildren($("img", { src: C.img.value || "/og/default.png", alt: "Link preview image", onerror: function () { this.src = "/og/default.png"; } }), $("div", {}, $("small", {}, location.host), $("strong", {}, (g.site_name || "TECHS WEB DEV SCHOOL")), $("span", {}, C.desc.value || "Your description appears here when the link is shared."))); };
    C.img = $("input", { value: se.og_image_url || "", placeholder: "https://… 1200×630 image" }); C.desc = $("input", { maxlength: "200", value: se.description || "" }); C.tw = $("input", { value: se.twitter_handle || "", placeholder: "@yourhandle" }); C.img.oninput = C.desc.oninput = paint; paint();
    v.replaceChildren(
      $("div", { class: "panel" }, $("h2", {}, "General & maintenance"), ...field(A, "site_name", "Site name", $("input", { maxlength: "60", value: g.site_name || "" })), ...field(A, "tagline", "Tagline", $("input", { maxlength: "140", value: g.tagline || "" })), ...field(A, "contact_email", "Contact email", $("input", { value: g.contact_email || "" })),
        $("label", {}, A.maint, " Show a maintenance banner on every page"), ...field(A, "mm", "Banner message", $("input", { maxlength: "300", value: (g.maintenance && g.maintenance.message) || "" })),
        $("p", {}, $("button", { type: "button", onclick: () => save("general", { site_name: A.site_name.value, tagline: A.tagline.value, contact_email: A.contact_email.value, maintenance: { on: A.maint.checked, message: A.mm.value } }) }, "Save general"))),
      $("div", { class: "panel" }, $("h2", {}, "Footer & social links"), $("label", {}, "Footer message"), ftText, $("label", {}, "Footer links (extra pages)"), ftLinks, socEdit,
        $("p", {}, $("button", { type: "button", onclick: () => save("footer", { text: ftText.value, links: parseLines(ftLinks.value), socials: socEdit.getData() }) }, "Save footer"))),
      $("div", { class: "panel" }, $("h2", {}, "Link previews (WhatsApp, Facebook, X, LinkedIn, Telegram)"), $("p", {}, "Every page already ships preview tags with a generated 1200×630 image. Course and lesson links use their course image. Set a default description and optional image URL here, and a handle for X/Twitter cards."),
        $("label", {}, "Default description"), C.desc, $("label", {}, "Custom preview image URL (optional)"), C.img, $("label", {}, "X / Twitter handle"), C.tw, $("label", {}, "Keywords"), kw, $("label", {}, "Preview"), prev,
        $("p", {}, $("button", { type: "button", onclick: () => save("seo", { description: C.desc.value, og_image_url: C.img.value, twitter_handle: C.tw.value, keywords: kw.value }) }, "Save previews"), " ", $("a", { href: "https://developers.facebook.com/tools/debug/", target: "_blank", rel: "noopener" }, "Refresh a link on Facebook ↗"))),
      $("div", { class: "panel" }, $("h2", {}, "Certificates"), ...field(D, "issuer", "Issuer line", $("input", { maxlength: "80", value: ce.issuer || "" })), ...field(D, "note", "Extra note printed under the verification line", $("input", { maxlength: "300", value: ce.note || "" })), $("label", {}, D.show, " Print uploaded signatures on certificates (manage them in the Signatures tab)"),
        $("p", {}, $("button", { type: "button", onclick: () => save("certificate", { issuer: D.issuer.value, note: D.note.value, show_signatures: D.show.checked }) }, "Save certificate settings"))));
    say("");
  });

  tabs.Signatures = (v) => run(async () => {
    const { signatures } = await call("signatures.list"); const base = (p) => db.storage.from("site-assets").getPublicUrl(p).data.publicUrl; const f = {};
    const file = $("input", { type: "file", accept: "image/png,image/webp" });
    const form = $("div", { class: "panel" }, $("h2", {}, "Upload a signature"), $("p", {}, "Use a PNG or WebP with a transparent background, under 2 MB. The first two active signatures are printed on certificates. Only upload a signature you have permission to use."),
      ...field(f, "name", "Signer name", $("input", { maxlength: "80" })), ...field(f, "title", "Role (e.g. Director)", $("input", { maxlength: "80" })), $("label", {}, "Signature image"), file,
      $("p", {}, $("button", { type: "button", onclick: () => run(async () => {
        const x = file.files[0]; if (!f.name.value.trim()) throw new Error("Enter the signer's name."); if (!x) throw new Error("Choose an image."); if (!/^image\/(png|webp)$/.test(x.type)) throw new Error("Use a PNG or WebP image."); if (x.size > 2097152) throw new Error("Image must be under 2 MB.");
        const path = `signature/${crypto.randomUUID()}.${x.type === "image/png" ? "png" : "webp"}`; const up = await db.storage.from("site-assets").upload(path, x, { contentType: x.type, cacheControl: "31536000" }); if (up.error) throw new Error(up.error.message);
        await call("signatures.save", { signer_name: f.name.value, signer_title: f.title.value, image_path: path, sort_order: signatures.length }); say("Signature saved."); show("Signatures"); }) }, "Upload signature")));
    const list = table(["Signature", "Name", "Role", "Active", "", ""], signatures.map((s) => [$("img", { src: base(s.image_path), alt: `Signature of ${s.signer_name}`, style: "height:38px;background:#fff;border-radius:6px;padding:2px" }), s.signer_name, s.signer_title, s.active ? "yes" : "no",
      $("button", { type: "button", onclick: () => run(async () => { await call("signatures.toggle", { id: s.id, active: !s.active }); show("Signatures"); }) }, s.active ? "Hide" : "Show"),
      $("button", { type: "button", class: "danger", onclick: () => { if (confirm(`Delete the signature of ${s.signer_name}?`)) run(async () => { await call("signatures.delete", { id: s.id, confirm: true }); show("Signatures"); }); } }, "Delete")]));
    v.replaceChildren(list, form); say("");
  });

  tabs.Certificates = (v) => run(async () => {
    const { certificates } = await call("certificates.list");
    v.replaceChildren(table(["Number", "Course", "Issued", "Status", ""], certificates.map((c) => [c.certificate_number, c.course_title, fmt(c.issued_at), c.revoked_at ? `Revoked: ${c.revoked_reason || ""}` : "Valid",
      c.revoked_at ? $("button", { type: "button", onclick: () => { if (confirm("Restore this certificate?")) run(async () => { await call("certificate.restore", { certificate_number: c.certificate_number, confirm: true }); show("Certificates"); }); } }, "Restore")
        : $("button", { type: "button", class: "danger", onclick: () => { const reason = prompt("Reason for revoking (shown publicly):"); if (reason) run(async () => { await call("certificate.revoke", { certificate_number: c.certificate_number, reason, confirm: true }); show("Certificates"); }); } }, "Revoke")]))); say("");
  });

  tabs.Students = (v) => run(async () => { const { users } = await call("users.list", { page: 0 }); const pro = users.filter((u) => u.is_pro).length; v.replaceChildren($("div", { class: "chips" }, $("span", { class: "chip" }, `${users.length} shown`), $("span", { class: "chip" }, `${pro} Pro`), $("span", { class: "chip" }, "Emails are never shown")), table(["Name", "Pro", "Admin", "Invite points", "Joined", "Inbox"], users.map((u) => [u.display_name || "(no name)", u.is_pro ? "✔ Pro" : "", u.is_admin ? "Admin" : "", u.invite_points, fmt(u.created_at), $("button", { type: "button", class: "ghost", onclick: () => { prefillRecipient = u.id; show("Notifications"); } }, "Send message ✉")]), { csv: "students.csv" })); say(""); });
  tabs.Audit = (v) => run(async () => { const { logs } = await call("audit.list"); v.replaceChildren(table(["When", "Action", "Target", "Actor", "Detail"], logs.map((l) => [fmt(l.created_at), l.action, l.target || "", l.actor_id || "", JSON.stringify(l.detail)]), { csv: "audit-log.csv" })); say(""); });

  const login = () => {
    const email = $("input", { type: "email", autocomplete: "username", "aria-label": "Email", placeholder: "you@example.com", required: "" }), pw = $("input", { type: "password", autocomplete: "current-password", "aria-label": "Password", placeholder: "Your password", required: "" });
    const enter = async (session) => { token = session.access_token; me = (session.user && (session.user.user_metadata?.full_name || session.user.user_metadata?.name || (session.user.email || "").split("@")[0])) || "Admin"; try { await call("overview"); } catch (e) { await db.auth.signOut(); token = null; throw e; } show("Overview"); };
    const go = () => run(async () => { const { data, error } = await db.auth.signInWithPassword({ email: email.value.trim(), password: pw.value }); if (error) throw new Error("Sign-in failed. Check your email and password."); await enter(data.session); });
    const google = () => run(async () => { const { error } = await db.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname } }); if (error) throw new Error("Google sign-in is not available yet. Ask the site owner to enable the Google provider in Supabase."); });
    const gbtn = $("button", { type: "button", class: "adm-google", onclick: google }, $("span", { "aria-hidden": "true", class: "adm-g" }, "G"), "Continue with Google");
    const form = $("form", { class: "adm-card", onsubmit: (e) => { e.preventDefault(); go(); } },
      $("p", { class: "adm-eyebrow" }, "TECHS WEB DEV SCHOOL"), $("h1", {}, "Control centre"), $("p", { class: "adm-sub" }, "Authorised administrators only."),
      gbtn, $("div", { class: "adm-or" }, $("span", {}, "or use your email")),
      $("label", {}, "Email"), email, $("label", {}, "Password"), pw, $("button", { type: "submit", class: "adm-primary" }, "Sign in"), msg,
      $("p", { class: "adm-fine" }, "Google works only for accounts already marked as administrators."));
    app.className = "adm"; app.replaceChildren($("div", { class: "adm-login" }, form));
  };
  (async () => {
    if (!window.supabase || !cfg.supabaseUrl) { app.textContent = "Supabase is not configured."; return; }
    db = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
    const { data } = await db.auth.getSession();
    if (data.session) { token = data.session.access_token; me = data.session.user?.user_metadata?.full_name || data.session.user?.user_metadata?.name || (data.session.user?.email || "").split("@")[0] || "Admin"; try { await call("overview"); show("Overview"); return; } catch (e) { await db.auth.signOut(); login(); say(e.message === "Not authorised." ? "That account is not an administrator." : e.message, true); return; } }
    login();
  })();
})();
