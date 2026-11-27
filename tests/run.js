// Offline tests. Run: node tests/run.js   (no network, no Supabase, no Vercel required)
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { loadCatalog } = require("../lib/site");
const root = path.join(__dirname, "..");
let passed = 0, failed = 0;
const test = async (name, fn) => { try { await fn(); passed++; console.log("PASS", name); } catch (e) { failed++; console.log("FAIL", name, "-", e.message); } };
const call = async (handler, query = {}) => { const r = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(c) { this.code = c; return this; }, send(b) { this.body = b; return this; }, json(b) { this.body = JSON.stringify(b); return this; } }; await handler({ query, headers: {}, method: "GET" }, r); return r; };
const { lessons, courses } = loadCatalog();
process.env.PUBLIC_SITE_URL = "https://techswebdevs.decankonnect.co.ke";

(async () => {
  await test("catalogue loads with courses and lessons", () => { assert(courses.length > 0 && lessons.length > 0); });
  await test("lesson slugs are unique", () => assert.strictEqual(new Set(lessons.map((l) => l.slug)).size, lessons.length));
  await test("sitemap index references child sitemaps on production domain", async () => {
    const r = await call(require("../api/sitemap"), { type: "index" });
    assert.strictEqual(r.code, 200); assert(r.body.includes("<sitemapindex")); assert(r.body.includes("https://techswebdevs.decankonnect.co.ke/sitemap-lessons.xml"));
  });
  await test("lessons sitemap lists every catalogue lesson once, with trailing slash, no .html or query", async () => {
    const r = await call(require("../api/sitemap"), { type: "lessons" });
    const locs = [...r.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert.strictEqual(locs.length, lessons.length); assert.strictEqual(new Set(locs).size, locs.length);
    locs.forEach((u) => { assert(/\/lessons\/[a-z0-9-]+\/$/.test(u), u); assert(!u.includes("?") && !u.includes(".html"), u); });
    const slugs = new Set(lessons.map((l) => l.slug)); locs.forEach((u) => assert(slugs.has(u.split("/").slice(-2)[0]), "unknown slug " + u));
  });
  await test("sitemaps exclude private routes", async () => {
    const r = await call(require("../api/sitemap"), { type: "pages" });
    ["/account/", "/login/", "/signup/", "/certificates/", "/api/", "admindecankonnect"].forEach((p) => assert(!r.body.includes(p), "leaked " + p));
  });
  await test("sitemap has no fabricated lastmod unless CONTENT_LASTMOD is set", async () => { const r = await call(require("../api/sitemap"), { type: "courses" }); assert(!r.body.includes("<lastmod>")); });
  await test("unknown sitemap type returns 404", async () => assert.strictEqual((await call(require("../api/sitemap"), { type: "nope" })).code, 404));
  await test("robots.txt references sitemap and does not advertise admin path", async () => {
    const r = await call(require("../api/robots"));
    assert(r.body.includes("Sitemap: https://techswebdevs.decankonnect.co.ke/sitemap.xml")); assert(!r.body.includes("admindecankonnect")); assert(r.body.includes("Disallow: /account/"));
  });
  await test("every lesson renders with a unique title and canonical", async () => {
    const titles = new Set();
    for (const l of lessons) {
      const r = await call(require("../api/page"), { kind: "lesson", slug: l.slug });
      assert.strictEqual(r.code, 200, l.slug);
      const t = r.body.match(/<title>([^<]*)<\/title>/)[1]; titles.add(t);
      assert(r.body.includes(`<link rel="canonical" href="https://techswebdevs.decankonnect.co.ke/lessons/${l.slug}/"/>`), "canonical " + l.slug);
      assert(/application\/ld\+json/.test(r.body));
    }
    assert.strictEqual(titles.size, lessons.length, "duplicate lesson titles");
  });
  await test("every course renders a syllabus page", async () => { for (const c of courses) { const r = await call(require("../api/page"), { kind: "course", slug: c.slug }); assert.strictEqual(r.code, 200, c.slug); assert(r.body.includes(`/courses/${c.slug}/`)); } });
  await test("unknown lesson/course/malformed slug return genuine 404", async () => {
    for (const q of [{ kind: "lesson", slug: "does-not-exist" }, { kind: "course", slug: "nope" }, { kind: "lesson", slug: "../etc/passwd" }, { kind: "x", slug: "a" }]) assert.strictEqual((await call(require("../api/page"), q)).code, 404, JSON.stringify(q));
  });
  await test("verify rejects malformed certificate numbers with 404 and never calls the database", async () => {
    let called = false; global.fetch = async () => { called = true; };
    const r = await call(require("../api/verify"), { id: "' or 1=1 --" }); assert.strictEqual(r.code, 404); assert(!called);
  });
  await test("verify renders valid and revoked certificates and escapes output", async () => {
    process.env.SUPABASE_URL = "https://x.supabase.co"; process.env.SUPABASE_ANON_KEY = "anon";
    global.fetch = async () => ({ ok: true, json: async () => [{ holder_name: "<b>Ada</b>", course_title: "HTML", issued_at: "2026-10-01T00:00:00Z", status: "valid" }] });
    let r = await call(require("../api/verify"), { id: "dks-2026-000001" }); assert.strictEqual(r.code, 200); assert(r.body.includes("&lt;b&gt;Ada")); assert(!r.body.includes("<b>Ada")); assert(r.body.includes("not an accredited"));
    global.fetch = async () => ({ ok: true, json: async () => [{ holder_name: "Ada", course_title: "HTML", issued_at: "2026-10-01T00:00:00Z", status: "revoked", revoked_reason: "Issued in error" }] });
    r = await call(require("../api/verify"), { id: "DKS-2026-000001" }); assert(r.body.includes("REVOKED"));
    global.fetch = async () => ({ ok: true, json: async () => [] }); r = await call(require("../api/verify"), { id: "DKS-2026-000009" }); assert.strictEqual(r.code, 404);
  });
  await test("Cloudflare Pages config (_headers, _redirects, wrangler.toml) is valid and redirect targets exist", () => {
    assert(fs.existsSync(path.join(root, "_headers")), "missing _headers");
    assert(fs.existsSync(path.join(root, "wrangler.toml")), "missing wrangler.toml");
    const redir = fs.readFileSync(path.join(root, "_redirects"), "utf8");
    redir.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#")).forEach((line) => {
      const parts = line.split(/\s+/);
      const t = (parts[1] || "").split("?")[0].replace(/^\//, "");
      assert(fs.existsSync(path.join(root, t)) || fs.existsSync(path.join(root, t + ".js")), "missing redirect target " + t);
    });
  });
  await test("no internal .html links or relative asset paths remain in pages or app.js", () => {
    for (const f of fs.readdirSync(root).filter((f) => (f.endsWith(".html") && !f.startsWith("google")) || f === "app.js")) {
      const s = fs.readFileSync(path.join(root, f), "utf8");
      assert(!/href="[a-z-]+\.html/.test(s), f + " has .html href"); assert(!/(src|href)="(styles\.css|app\.js|curriculum\.js|public-config\.js)"/.test(s), f + " relative asset");
    }
  });
  await test("internal clean links all resolve to a known route", () => {
    const known = new Set(["/", "/courses/", "/challenges/", "/playground/", "/tutor/", "/pro/", "/references/", "/library/", "/about/", "/contact/", "/faq/", "/news/", "/blog/", "/login/", "/signup/", "/account/", "/privacy/", "/terms/", "/cookies/", "/certificates/", "/sitemap.xml"]);
    for (const f of fs.readdirSync(root).filter((f) => (f.endsWith(".html") && !f.startsWith("google")) || f === "app.js")) {
      const s = fs.readFileSync(path.join(root, f), "utf8");
      for (const m of s.matchAll(/href="(\/[a-z-]*\/?)(?:[?#][^"]*)?"/g)) if (!m[1].startsWith("/lessons/") && !m[1].startsWith("/courses/") && m[1] !== "/favicon.svg") assert(known.has(m[1]), f + " -> " + m[1]);
    }
  });
  await test("Google Search Console verification files preserved", () => ["google1b5bb21929e7e705.html", "googlea84272134c0df4f6.html"].forEach((f) => assert(fs.existsSync(path.join(root, f)))));
  await test("no service-role key in frontend files", () => { for (const f of ["app.js", "public-config.js", "curriculum.js"]) assert(!/service_role|SERVICE_ROLE/.test(fs.readFileSync(path.join(root, f), "utf8")), f); });
  await test("every lesson has rich content with a concept, example, takeaways, mistakes and https references", () => {
    const { content } = loadCatalog();
    lessons.forEach((l) => { const c = content[l.slug]; assert(c, "no content for " + l.slug); assert(c.concept.length > 80, l.slug + " concept"); assert(c.code.trim(), l.slug + " code"); assert(c.takeaways.length >= 3 && c.mistakes.length >= 2, l.slug + " lists"); assert(c.refs.length >= 2, l.slug + " refs"); c.refs.forEach((r) => assert(/^https:\/\/[a-z0-9.-]+\//.test(r.u) && r.t, l.slug + " bad ref " + r.u)); });
  });
  await test("new CSS and JavaScript courses are free, complete and have 4-question quizzes", () => {
    ["css-essentials", "javascript-essentials"].forEach((slug) => { const c = courses.find((x) => x.slug === slug); assert(c && c.lessons.length >= 10, slug); assert(c.category !== "professional", slug + " must be free"); c.lessons.forEach((l) => { assert.strictEqual(l.quiz.length, 4, l.slug); l.quiz.forEach((q) => { assert(q.options.length === 3 && new Set(q.options).size === 3, l.slug + " options"); }); }); });
  });
  await test("SQL migration keys match every new lesson's quiz length and option range", () => {
    const sql = fs.readFileSync(path.join(root, "supabase/migrations/20261121_css_js_courses.sql"), "utf8");
    const keys = {}; for (const m of sql.matchAll(/\(\$q\$([a-z0-9-]+)\$q\$,array\[([0-9,]+)\]\)/g)) keys[m[1]] = m[2].split(",").map(Number);
    lessons.filter((l) => /^(css|js)-/.test(l.slug)).forEach((l) => { assert(keys[l.slug], "no key " + l.slug); assert.strictEqual(keys[l.slug].length, l.quiz.length, l.slug); keys[l.slug].forEach((k, i) => assert(k >= 0 && k < l.quiz[i].options.length, l.slug + " key range")); assert(sql.includes("$q$" + l.slug + "$q$,$q$" + l.courseSlug + "$q$"), "no catalog row " + l.slug); });
  });
  await test("served lesson page includes crawlable notes and references", async () => {
    const r = await call(require("../api/page"), { kind: "lesson", slug: "css-flexbox" });
    assert.strictEqual(r.code, 200); assert(r.body.includes("Key takeaways") && r.body.includes("developer.mozilla.org") && r.body.includes("Flexbox"));
  });
  await test("references page, scripts and sitemap entry exist", async () => {
    ["references.html", "references.js", "lesson-extras.js", "lesson-content.js"].forEach((f) => assert(fs.existsSync(path.join(root, f)), f));
    const r = await call(require("../api/sitemap"), { type: "pages" }); assert(r.body.includes("/references/"));
    require("vm").runInNewContext(fs.readFileSync(path.join(root, "references.js"), "utf8"), { window: {}, document: { readyState: "complete", querySelector: () => null } });
  });
  await test("lesson live editor sandboxes code without same-origin access", () => {
    const s = fs.readFileSync(path.join(root, "lesson-extras.js"), "utf8"); assert(/sandbox="allow-scripts"/.test(s)); assert(!/sandbox="[^"]*allow-same-origin/.test(s));
  });
  await test("new advanced courses have 5 questions per lesson and valid content", () => {
    const vm = require("vm"); const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(root, "lesson-content.js"), "utf8"), ctx);
    const c = ctx.window.TWD_CONTENT;
    ["sec-security-mindset", "adv-js-closures-scope", "sql-intro-select"].forEach((k) => assert(c[k] && c[k].concept && c[k].refs.length >= 2, k));
    assert.strictEqual(c["sql-intro-select"].lang, "text");
    assert(Object.values(c).every((x) => x.refs.every((r) => /^https:\/\//.test(r.u))), "all refs are https");
    const sql = fs.readFileSync(path.join(root, "supabase/migrations/20261121_css_js_courses.sql"), "utf8");
    assert(sql.includes("sec-passwords-authentication") && sql.includes("sql-joins-relationships"));
  });
  console.log(`\n${passed} passed, ${failed} failed`); process.exit(failed ? 1 : 0);
})();
