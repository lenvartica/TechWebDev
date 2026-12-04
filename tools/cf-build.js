// Cloudflare Pages build:  node tools/cf-build.js   ->  writes the static site to ./dist
// Cloudflare settings: Build command `node tools/cf-build.js`, Build output directory `dist`.
//
// What it does
//  1. Regenerates lib/generated.js (catalogue + templates) for the server functions.
//  2. Copies the static site into dist/. Pages become <name>/index.html so URLs keep their trailing slash (/courses/, /login/ ...), like on Vercel.
//  3. Writes dist/public-config.js from the SUPABASE_URL + SUPABASE_ANON_KEY build variables (if set); otherwise keeps your public-config.js.
//  4. Writes dist/_headers, dist/_redirects and dist/_routes.json.
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const dist = path.join(root, "dist");

require("./cf-generate.js");

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

// Never published: server code, source, docs, config and secrets.
const SKIP_DIRS = new Set(["api", "lib", "functions", "worker", "supabase", "docs", "tests", "tools", "src", "scripts", "content", "node_modules", "dist", ".git", ".github", ".wrangler", ".vercel"]);
const SKIP_FILES = new Set(["vercel.json", "README.md", "package.json", "package-lock.json", "public-config.example.js", "sitemap.xml", "lesson.html", "schema.sql", "sync.sql", "tsconfig.json", "wrangler.toml", "wrangler.jsonc", "worker", ".gitignore", ".env", ".env.example"]);
const FOLDER_PAGES = { "certificate.html": "certificates" }; // everything else: <name>.html -> <name>/index.html
const KEEP_AS_FILE = new Set(["index.html", "404.html"]); // plus google*.html verification files (see below)

const redirects = ["/index.html / 301", "/certificate /certificates/ 301"];
const pages = [];

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    if (entry.isDirectory()) { copyDir(src, path.join(to, entry.name)); continue; }
    fs.copyFileSync(src, path.join(to, entry.name));
  }
}

for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
  const src = path.join(root, entry.name);
  if (entry.isDirectory()) { if (!SKIP_DIRS.has(entry.name) && !entry.name.startsWith(".")) copyDir(src, path.join(dist, entry.name)); continue; }
  if (SKIP_FILES.has(entry.name) || entry.name.startsWith(".")) continue;
  if (entry.name.endsWith(".html") && !KEEP_AS_FILE.has(entry.name) && !/^google[0-9a-zA-Z]+\.html$/.test(entry.name)) {
    const folder = FOLDER_PAGES[entry.name] || entry.name.replace(/\.html$/, "");
    fs.mkdirSync(path.join(dist, folder), { recursive: true });
    fs.copyFileSync(src, path.join(dist, folder, "index.html"));
    pages.push(folder);
    redirects.push(`/${entry.name} /${folder}/ 301`);
    continue;
  }
  fs.copyFileSync(src, path.join(dist, entry.name));
}

// Supabase PUBLIC settings for the browser (safe to expose: the anon/publishable key is designed for browsers; Row Level Security protects the data).
const url = (process.env.SUPABASE_URL || "").trim();
const anon = (process.env.SUPABASE_ANON_KEY || "").trim();
if (url && anon) {
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url)) throw new Error("SUPABASE_URL must look like https://<project-ref>.supabase.co");
  fs.writeFileSync(path.join(dist, "public-config.js"), `window.SCHOOL_CONFIG = {\n  supabaseUrl: ${JSON.stringify(url.replace(/\/$/, ""))},\n  supabaseAnonKey: ${JSON.stringify(anon)}\n};\n`);
  console.log("public-config.js generated from SUPABASE_URL / SUPABASE_ANON_KEY");
} else {
  console.log("SUPABASE_URL / SUPABASE_ANON_KEY not set at build time: using the public-config.js from the repo");
}
if (/service_role|sb_secret_/i.test(fs.readFileSync(path.join(dist, "public-config.js"), "utf8"))) throw new Error("public-config.js must never contain a service-role / secret key.");

fs.writeFileSync(path.join(dist, "_redirects"), redirects.join("\n") + "\n");

fs.writeFileSync(path.join(dist, "_headers"), `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/admindecankonnect/*
  X-Robots-Tag: noindex, nofollow
  Cache-Control: no-store
`);

// Only these paths run Functions (the rest is served as free static files).
fs.writeFileSync(path.join(dist, "_routes.json"), JSON.stringify({
  version: 1,
  include: ["/api/*", "/lessons/*", "/courses/*", "/p/*", "/blog", "/blog/*", "/articles", "/articles/*", "/verify/*", "/i/*", "/invite=*", "/sitemap.xml", "/sitemap-*", "/robots.txt", "/lesson", "/lesson.html", "/google*"],
  exclude: []
}, null, 2) + "\n");

console.log(`dist ready: ${pages.length} pages (${pages.sort().join(", ")})`);
