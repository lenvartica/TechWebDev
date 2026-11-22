// Offline tests for admin API, CMS, markdown, articles pages, sitemap articles and migration seed integrity.
const assert = require("assert"); const fs = require("fs"); const path = require("path");
const { loadCatalog } = require("../lib/site");
process.env.SUPABASE_URL = "https://x.supabase.co"; process.env.SUPABASE_ANON_KEY = "anon"; process.env.SUPABASE_SERVICE_ROLE_KEY = "service"; process.env.PUBLIC_SITE_URL = "https://techswebdevs.decankonnect.co.ke";
let passed = 0, failed = 0; const test = async (n, f) => { try { await f(); passed++; console.log("PASS", n); } catch (e) { failed++; console.log("FAIL", n, "-", e.message); } };
const UID = "11111111-1111-4111-8111-111111111111";
const call = async (handler, req) => { const r = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(c) { this.code = c; return this; }, send(b) { this.body = b; return this; }, json(b) { this.body = b; return this; } }; await handler({ method: "POST", headers: {}, query: {}, ...req }, r); return r; };
const store = { calls: [] };
const mockFetch = ({ admin = true, oembedOk = true } = {}) => async (url, opts = {}) => {
  store.calls.push({ url: String(url), method: opts.method, body: opts.body, headers: opts.headers });
  const ok = (j, extra = {}) => ({ ok: true, status: 200, headers: { get: () => "0-0/7" }, text: async () => JSON.stringify(j), json: async () => j, ...extra });
  const u = String(url);
  if (u.includes("/auth/v1/user")) return String(opts.headers.Authorization).includes("good") ? ok({ id: UID }) : { ok: false, status: 401, text: async () => "" };
  if (u.includes("youtube.com/oembed")) return oembedOk ? ok({ title: "A video", author_name: "A channel" }) : { ok: false, status: 404, text: async () => "" };
  if (u.includes("rest/v1/profiles?id=eq.")) return ok([{ id: UID, is_admin: admin }]);
  if (u.includes("rest/v1/lesson_catalog?slug=eq.")) return ok([{ slug: "html-links" }]);
  if (u.includes("cms_articles?status=eq.published&select=slug,updated_at")) return ok([{ slug: "hello-web", updated_at: "2026-10-20T10:00:00Z" }]);
  if (u.includes("cms_articles?status=eq.published&category")) return ok([{ slug: "other", title: "Other" }]);
  if (u.includes("cms_articles?slug=eq.hello-web")) return ok([{ slug: "hello-web", title: "Hello <web>", description: "d", category: "web", tags: ["a"], author: "Team", published_at: "2026-10-01T00:00:00Z", updated_at: "2026-10-02T00:00:00Z", featured_image_url: null, content_md: "## Intro\nText **bold** <script>alert(1)</script> [x](javascript:alert(1)) [ok](https://mdn.dev)\n\n```\n<b>code</b>\n```" }]);
  if (u.includes("cms_articles?slug=eq.missing")) return ok([]);
  if (u.includes("cms_articles?status=eq.published&select=")) return ok([{ slug: "hello-web", title: "Hello", description: "d", category: "web", published_at: "2026-10-01T00:00:00Z" }]);
  return ok([{ id: UID, ok: true }]);
};
const adm = require("../api/admin");
const asAdmin = (action, body = {}, token = "good") => call(adm, { headers: token ? { authorization: `Bearer ${token}` } : {}, body: { action, ...body } });

(async () => {
  await test("admin API rejects missing token (401) and bad token (401)", async () => { global.fetch = mockFetch(); assert.strictEqual((await asAdmin("overview", {}, null)).code, 401); assert.strictEqual((await asAdmin("overview", {}, "bad")).code, 401); });
  await test("admin API rejects authenticated non-admin (403) and never runs the action", async () => { global.fetch = mockFetch({ admin: false }); store.calls = []; const r = await asAdmin("users.list"); assert.strictEqual(r.code, 403); assert(!store.calls.some((c) => c.url.includes("profiles?select=id,display_name"))); });
  await test("admin API rejects GET and unknown actions", async () => { global.fetch = mockFetch(); assert.strictEqual((await call(adm, { method: "GET", headers: { authorization: "Bearer good" } })).code, 405); assert.strictEqual((await asAdmin("constructor")).code, 400); assert.strictEqual((await asAdmin("nope")).code, 400); });
  await test("admin overview works for admin", async () => { global.fetch = mockFetch(); const r = await asAdmin("overview"); assert.strictEqual(r.code, 200); assert.strictEqual(r.body.users, 7); });
  await test("destructive actions require confirm:true", async () => { global.fetch = mockFetch(); for (const [a, b] of [["article.delete", { id: UID }], ["video.clear", { lesson_slug: "html-links" }], ["certificate.revoke", { certificate_number: "DKS-2026-000001", reason: "x" }], ["announcement.delete", { id: UID }]]) assert.strictEqual((await asAdmin(a, b)).code, 400, a); });
  await test("video.set rejects bad ID format and unverifiable videos; stores nothing", async () => {
    global.fetch = mockFetch(); assert.strictEqual((await asAdmin("video.set", { lesson_slug: "html-links", video_id: "short" })).code, 400);
    global.fetch = mockFetch({ oembedOk: false }); store.calls = []; const r = await asAdmin("video.set", { lesson_slug: "html-links", video_id: "dQw4w9WgXcQ" }); assert.strictEqual(r.code, 422); assert(!store.calls.some((c) => c.url.includes("lesson_video_overrides")));
  });
  await test("video.set stores verified video metadata and writes an audit log", async () => { global.fetch = mockFetch(); store.calls = []; const r = await asAdmin("video.set", { lesson_slug: "html-links", video_id: "dQw4w9WgXcQ" }); assert.strictEqual(r.code, 200); assert(store.calls.some((c) => c.url.includes("lesson_video_overrides") && c.method === "POST")); assert(store.calls.some((c) => c.url.includes("audit_logs"))); });
  await test("article.save validates slug, https image, and minimum content for publishing", async () => {
    global.fetch = mockFetch(); const base = { title: "T", description: "D", content_md: "x".repeat(500) };
    assert.strictEqual((await asAdmin("article.save", { ...base, slug: "Bad Slug" })).code, 400);
    assert.strictEqual((await asAdmin("article.save", { ...base, slug: "ok-slug", featured_image_url: "http://insecure.example/x.png" })).code, 400);
    assert.strictEqual((await asAdmin("article.save", { ...base, slug: "ok-slug", status: "published", content_md: "too short" })).code, 400);
    assert.strictEqual((await asAdmin("article.save", { ...base, slug: "ok-slug", status: "published" })).code, 200);
  });
  await test("users.list returns no email field request", async () => { global.fetch = mockFetch(); store.calls = []; await asAdmin("users.list"); const c = store.calls.find((x) => x.url.includes("profiles?select=id,display_name")); assert(c && !/email/.test(c.url)); });
  await test("markdown renderer escapes HTML and blocks javascript: links", () => {
    const { html, toc } = require("../lib/markdown").render("## Hi\n<script>alert(1)</script> [x](javascript:alert(1)) [ok](https://mdn.dev)\n\n```\n<b>\n```");
    assert(!html.includes("<script>")); assert(!html.includes('href="javascript:')); assert(html.includes('href="https://mdn.dev"')); assert(html.includes("&lt;b&gt;")); assert.strictEqual(toc[0].id, "hi");
  });
  await test("article page renders SEO metadata, Article JSON-LD, TOC and escapes content; unknown slug 404", async () => {
    global.fetch = mockFetch(); const h = require("../api/articles");
    let r = await call(h, { method: "GET", query: { kind: "article", slug: "hello-web" } }); assert.strictEqual(r.code, 200);
    assert(r.body.includes('rel="canonical" href="https://techswebdevs.decankonnect.co.ke/articles/hello-web/"')); assert(r.body.includes('"@type":"Article"')); assert(!r.body.includes("<script>alert(1)")); assert(r.body.includes("Table of contents")); assert(r.body.includes("Hello &lt;web&gt;"));
    r = await call(h, { method: "GET", query: { kind: "article", slug: "missing" } }); assert.strictEqual(r.code, 404);
    r = await call(h, { method: "GET", query: { kind: "list" } }); assert.strictEqual(r.code, 200); assert(r.body.includes("/articles/hello-web/"));
  });
  await test("articles sitemap lists published articles with real lastmod", async () => { global.fetch = mockFetch(); const r = await call(require("../api/sitemap"), { method: "GET", query: { type: "articles" } }); assert(r.body.includes("/articles/hello-web/</loc><lastmod>2026-10-20</lastmod>")); });
  await test("migration seeds every served lesson with in-range answer keys and has RLS on new tables", () => {
    const sql = fs.readFileSync(path.join(__dirname, "../supabase/migrations/20261101_catalog_cms_dashboard.sql"), "utf8") + fs.readFileSync(path.join(__dirname, "../supabase/migrations/20261121_css_js_courses.sql"), "utf8"); const { lessons } = loadCatalog();
    for (const l of lessons) { const m = sql.match(new RegExp("\\(\\$q\\$" + l.slug + "\\$q\\$,array\\[([0-9,]+)\\]\\)")); assert(m, "no key for " + l.slug); const keys = m[1].split(",").map(Number); assert.strictEqual(keys.length, l.quiz.length, l.slug); keys.forEach((k, i) => assert(k >= 0 && k < l.quiz[i].options.length)); }
    ["cms_articles", "announcements", "lesson_video_overrides", "activity_log"].forEach((t) => assert(sql.includes(`alter table public.${t} enable row level security`), t));
    assert(!/\bdrop table\b|\bdelete from\b|\btruncate\b/i.test(sql), "destructive SQL found");
  });
  await test("quiz options no longer lead with the correct answer in every question", () => { const { lessons } = loadCatalog(); const sql = fs.readFileSync(path.join(__dirname, "../supabase/migrations/20261101_catalog_cms_dashboard.sql"), "utf8"); const zeros = [...sql.matchAll(/array\[([0-9,]+)\]\)/g)].flatMap((m) => m[1].split(",")).filter((k) => k === "0").length; assert(zeros < 50, "keys too biased: " + zeros); });
  await test("admin page is noindex, unlinked from public pages, and has no hardcoded credentials", () => {
    const root = path.join(__dirname, ".."); const page = fs.readFileSync(path.join(root, "admindecankonnect/index.html"), "utf8"); assert(page.includes("noindex"));
    for (const f of fs.readdirSync(root).filter((f) => f.endsWith(".html") && !f.startsWith("google")).concat(["app.js", "curriculum.js"])) assert(!fs.readFileSync(path.join(root, f), "utf8").includes("admindecankonnect"), "linked from " + f);
    assert(!/password\s*[:=]\s*["'][^"']+["']/i.test(fs.readFileSync(path.join(root, "admindecankonnect/admin.js"), "utf8")));
  });
  await test("library.save validates category, file paths and metadata, then writes row + audit log", async () => {
    const good = { title: "Intro to Ethical Hacking", description: "Legal, hands-on basics of penetration testing.", category: "ethical-hacking", level: "beginner", uploader_name: "Amina Otieno", cover_path: `cover/${UID}.jpg`, pdf_path: `pdf/${UID}.pdf`, uploader_photo_path: `avatar/${UID}.png`, pdf_bytes: 2048 };
    global.fetch = mockFetch();
    for (const bad of [{ category: "hax" }, { pdf_path: "pdf/../../x.pdf" }, { cover_path: `cover/${UID}.gif` }, { uploader_photo_path: "http://evil/x.png" }, { uploader_name: "" }, { description: "short" }, { pdf_bytes: -5 }, { level: "god" }])
      assert.strictEqual((await asAdmin("library.save", { ...good, ...bad })).code, 400, JSON.stringify(bad));
    store.calls = []; const r = await asAdmin("library.save", good); assert.strictEqual(r.code, 200);
    assert(store.calls.some((c) => c.url.includes("rest/v1/library_courses") && c.method === "POST")); assert(store.calls.some((c) => c.url.includes("audit_logs")));
  });
  await test("library.delete needs confirm and library endpoints reject non-admins", async () => {
    global.fetch = mockFetch(); assert.strictEqual((await asAdmin("library.delete", { id: UID })).code, 400);
    global.fetch = mockFetch({ admin: false }); assert.strictEqual((await asAdmin("library.list")).code, 403);
  });
  await test("library migration: public read of published only, admin-only storage writes, size and mime limits", () => {
    const sql = fs.readFileSync(path.join(__dirname, "../supabase/migrations/20261122_library.sql"), "utf8");
    assert(sql.includes("enable row level security") && sql.includes("using (status = 'published')"));
    assert(/Admins can upload library files[\s\S]*is_admin/.test(sql) && /Admins can delete library files[\s\S]*is_admin/.test(sql));
    assert(sql.includes("application/pdf") && sql.includes("104857600")); assert(!/for insert to anon|grant insert|grant update|grant delete|\bdrop table\b|\btruncate\b/i.test(sql));
  });
  await test("library page, script and admin tab exist; admin tab validates PDF magic bytes", () => {
    ["library.html", "library.js"].forEach((f) => assert(fs.existsSync(path.join(__dirname, "..", f)), f));
    const a = fs.readFileSync(path.join(__dirname, "../admindecankonnect/admin.js"), "utf8"); assert(a.includes("tabs.Library") && a.includes("%PDF"));
    const l = fs.readFileSync(path.join(__dirname, "../library.js"), "utf8"); assert(!/innerHTML = [^;]*\$\{c\.(title|description|uploader_name)\}/.test(l), "unescaped interpolation"); assert(!/service_role/i.test(l));
  });
  await test("analytics returns weekly buckets for every series and requires admin", async () => {
    global.fetch = async (url, opts = {}) => { const u = String(url); const ok = (j) => ({ ok: true, status: 200, headers: { get: () => "0-0/1" }, text: async () => JSON.stringify(j) }); if (u.includes("/auth/v1/user")) return { ok: true, status: 200, json: async () => ({ id: UID }) }; if (u.includes("profiles?id=eq.")) return ok([{ id: UID, is_admin: true }]); const now = new Date().toISOString(); if (u.includes("lesson_progress")) return ok([{ completed_at: now, lesson_slug: "html-links" }, { completed_at: now, lesson_slug: "html-links" }]); if (u.includes("library_courses")) return { ok: false, status: 404, text: async () => "no table" }; return ok([{ created_at: now, issued_at: now }]); };
    const r = await asAdmin("analytics", { weeks: 8 }); assert.strictEqual(r.code, 200); assert.strictEqual(r.body.labels.length, 8);
    Object.values(r.body.series).forEach((a) => assert.strictEqual(a.length, 8)); assert.strictEqual(r.body.series.completions[7], 2); assert.strictEqual(r.body.series.signups[7], 1); assert.strictEqual(r.body.series.uploads.reduce((p, c) => p + c, 0), 0); assert.strictEqual(r.body.topLessons[0].slug, "html-links");
    global.fetch = mockFetch({ admin: false }); assert.strictEqual((await asAdmin("analytics")).code, 403);
  });
  await test("site controls: non-admin blocked, inputs validated, settings and notifications saved", async () => {
    global.fetch = mockFetch({ admin: false }); assert.strictEqual((await asAdmin("settings.save", { key: "footer", value: {} })).code, 403);
    global.fetch = mockFetch(); store.calls = [];
    assert.strictEqual((await asAdmin("settings.save", { key: "nope", value: {} })).code, 400);
    assert.strictEqual((await asAdmin("settings.save", { key: "footer", value: { links: [{ label: "x", url: "javascript:alert(1)" }] } })).code, 400);
    assert.strictEqual((await asAdmin("settings.save", { key: "seo", value: { og_image_url: "http://insecure.example/x.png" } })).code, 400);
    const ok = await asAdmin("settings.save", { key: "footer", value: { text: "Hi", links: [{ label: "FAQ", url: "/p/faq/" }], socials: [{ label: "YT", url: "https://youtube.com/@x" }], evil: "dropped" } });
    assert.strictEqual(ok.code, 200); assert(!store.calls.some((c) => c.body && String(c.body).includes("evil")));
    assert.strictEqual((await asAdmin("notifications.save", { title: "Hello", kind: "promo", audience: "members", starts_at: "2026-11-22T10:00:00Z", ends_at: "2026-11-21T10:00:00Z" })).code, 400);
    assert.strictEqual((await asAdmin("notifications.save", { title: "Hello", link_url: "//evil.example" })).code, 400);
    assert.strictEqual((await asAdmin("notifications.save", { title: "Hello", link_url: "/courses/" })).code, 200);
    assert.strictEqual((await asAdmin("notifications.delete", { id: UID })).code, 400);
    assert.strictEqual((await asAdmin("pages.save", { slug: "admin", title: "x" })).code, 400);
    assert.strictEqual((await asAdmin("pages.save", { slug: "faq", title: "FAQ", body_md: "## Hi", published: true })).code, 200);
    assert.strictEqual((await asAdmin("signatures.save", { signer_name: "A", image_path: "signature/../../x.png" })).code, 400);
    assert.strictEqual((await asAdmin("signatures.save", { signer_name: "A", image_path: `signature/${UID}.png` })).code, 200);
  });
  await test("public /api/site returns settings and fails soft", async () => {
    const site = require("../api/site");
    global.fetch = async (u) => { u = String(u); const ok = (j) => ({ ok: true, status: 200, headers: { get: () => "0-0/1" }, text: async () => JSON.stringify(j) });
      if (u.includes("site_settings")) return ok([{ key: "footer", value: { text: "Hi" } }, { key: "secret", value: { x: 1 } }]); if (u.includes("signatures")) return ok([{ signer_name: "A", signer_title: "Dir", image_path: `signature/${UID}.png` }]); return ok([]); };
    let r = await call(site, { query: {} }); const j = JSON.parse(r.body); assert.strictEqual(j.settings.footer.text, "Hi"); assert(!j.settings.secret); assert(j.signatures[0].url.includes("/site-assets/signature/"));
    global.fetch = async () => { throw new Error("down"); }; r = await call(site, { query: {} }); assert.strictEqual(r.code, 200);
  });
  await test("social preview: pages carry og/twitter tags and image files exist", async () => {
    const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"); assert(html.includes('og:image') && html.includes('twitter:card'));
    ["default", "css-essentials", "cybersecurity-fundamentals", "sql-essentials"].forEach((n) => assert(fs.existsSync(path.join(__dirname, "..", "og", n + ".png")), n));
    global.fetch = mockFetch(); const r = await call(require("../api/page"), { query: { kind: "course", slug: "sql-essentials" } });
    assert(r.body.includes('og:image" content="https://techswebdevs.decankonnect.co.ke/og/sql-essentials.png"') && r.body.includes("twitter:image"));
    const l = await call(require("../api/page"), { query: { kind: "lesson", slug: "sql-intro-select" } }); assert(l.body.includes("/og/sql-essentials.png"));
  });
  await test("CMS page renders escaped markdown and 404s when missing", async () => {
    global.fetch = async (u) => ({ ok: true, status: 200, headers: { get: () => "0-0/1" }, text: async () => JSON.stringify(String(u).includes("slug=eq.faq") ? [{ slug: "faq", title: "FAQ <b>", description: "d", body_md: "## Q\n<script>x</script>" }] : []) });
    const r = await call(require("../api/page"), { query: { kind: "cms", slug: "faq" } }); assert.strictEqual(r.code, 200); assert(!r.body.includes("<script>x</script>")); assert(r.body.includes("/p/faq/"));
    assert.strictEqual((await call(require("../api/page"), { query: { kind: "cms", slug: "nope" } })).code, 404);
  });
  await test("account/invite migration: short codes, rate-limited feedback, rename RPC, RLS", () => {
    const sql = fs.readFileSync(path.join(__dirname, "../supabase/migrations/20261125_account_invites_feedback.sql"), "utf8");
    ["gen_invite_code", "claim_referral_code", "update_my_profile", "submit_feedback", "profiles_invite_code_key"].forEach((k) => assert(sql.includes(k), k));
    assert(/ABCDEFGHJKLMNPQRSTUVWXYZ23456789/.test(sql) && /for i in 1\.\.6/.test(sql));
    ["user_settings", "feedback"].forEach((t) => assert(sql.includes(`alter table public.${t} enable row level security`), t));
    assert(!/drop table|delete from/i.test(sql));
    const app = fs.readFileSync(path.join(__dirname, "../app.js"), "utf8"); assert(app.includes("claim_referral_code") && app.includes("(?:invite=|i\\/)"));
    assert(JSON.parse(fs.readFileSync(path.join(__dirname, "../vercel.json"), "utf8")).rewrites.some((r) => r.source === "/i/:id"));
  });
  await test("admin feedback actions validate status", async () => {
    global.fetch = mockFetch(); assert.strictEqual((await asAdmin("feedback.status", { id: UID, status: "bogus" })).code, 400);
    assert.strictEqual((await asAdmin("feedback.status", { id: UID, status: "done" })).code, 200);
  });
  console.log(`\n${passed} passed, ${failed} failed`); process.exit(failed ? 1 : 0);
})();
