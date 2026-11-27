#!/usr/bin/env node
// Builds the lesson content bundle, the new CSS/JS courses inside curriculum.js and the SQL migration.
// Usage: node tools/build.js   (idempotent; safe to re-run after editing files in tools/src)
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const existing = require("./src/existing-content.js");
const fresh = require("./src/new-lessons.js");
const more = require("./src/new-lessons-2.js");
const tech = require("./src/tech-courses.js");

const PREFIX = { "mdn:": "https://developer.mozilla.org/en-US/docs/", "webdev:": "https://web.dev/learn/", "wai:": "https://www.w3.org/WAI/", "w3:": "https://www.w3schools.com/", "owasp:": "https://owasp.org/" };
const expand = (u) => { for (const [k, v] of Object.entries(PREFIX)) if (u.startsWith(k)) return v + u.slice(k.length); return u; };
const refs = (list) => list.map(([t, u]) => ({ t, u: expand(u) }));

// Deterministic shuffle so the correct option does not always sit first and the DB key matches the served order.
function seeded(seed) { let h = 2166136261; for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } let a = h >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function shuffleQuiz(slug, quiz) {
  return quiz.map((item, qi) => {
    const rnd = seeded(`${slug}:${qi}`);
    const opts = [item.a, ...item.w].map((text, i) => ({ text, ok: i === 0 }));
    for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    return { question: item.q, options: opts.map((o) => o.text), key: opts.findIndex((o) => o.ok) };
  });
}

const COURSES = [
  { slug: "css-essentials", title: "CSS Essentials", description: "Style the web: selectors, the box model, flexbox, grid, responsive design, theming and animation, finishing with a styled landing page.", category: "css", color: "sky", label: "CSS", lessons: fresh.css,
    lessonNotes: "CSS turns structure into design. Start with a clean box model, build layouts with flexbox and grid, make everything responsive with a mobile-first mindset and keep colours in variables so a theme can change in one place.",
    example: ".card {\n  display: grid;\n  gap: 1rem;\n  padding: 1.25rem;\n  border-radius: 12px;\n  background: var(--paper, #f3f3ed);\n}\n@media (min-width: 700px) {\n  .card { grid-template-columns: 1fr 2fr; }\n}" },
  { slug: "javascript-essentials", title: "JavaScript Essentials", description: "Bring pages to life: variables, functions, arrays, the DOM, events, fetch and storage, finishing with a working interactive app.", category: "javascript", color: "violet", label: "JAVASCRIPT", lessons: fresh.js,
    lessonNotes: "JavaScript adds behaviour. Learn to store data in variables, shape it with arrays and objects, react to events, update the DOM from a single state and fetch information from the network, always handling errors gracefully.",
    example: "const todos = [];\nconst add = (text) => todos.push({ text, done: false });\nadd('Learn JavaScript');\nconsole.log(todos.filter((t) => !t.done).length, 'open');" },
  { slug: "cybersecurity-fundamentals", title: "Cybersecurity and Ethical Hacking Fundamentals", description: "Defender-first security: the CIA triad, passwords, networks, XSS, injection, encryption, phishing, ethical hacking law and a personal defence plan.", category: "cybersecurity", color: "red", label: "CYBERSECURITY", level: "Beginner to intermediate", lessons: more.sec,
    lessonNotes: "Security is learned from the defender's side first. Understand what you protect, how attacks happen in principle, and the habits that stop them. Only ever test systems you own or have written permission to test.",
    example: "const hasMfa = true, uniquePw = true, updates = false;\nconst score = [hasMfa, uniquePw, updates].filter(Boolean).length;\nconsole.log(`Security score: ${score}/3`);" },
  { slug: "advanced-javascript", title: "Advanced JavaScript", description: "Closures, prototypes and classes, promises and the event loop, modules, error handling, APIs and performance patterns.", category: "advanced", color: "amber", label: "ADVANCED JS", level: "Advanced", lessons: more.advjs,
    lessonNotes: "Advanced JavaScript is about understanding how the language really works: scope, this, the event loop and modules, so you can write reliable, fast code.",
    example: "const counter = (() => { let n = 0; return () => ++n; })();\ncounter(); console.log(counter());" },
  { slug: "sql-essentials", title: "SQL Essentials", description: "Query and design relational databases: SELECT, changing data, aggregates, joins, constraints and database security.", category: "sql", color: "teal", label: "SQL", level: "Beginner to intermediate", lessons: more.sql,
    lessonNotes: "SQL is the language of data. Learn to read with SELECT, change data carefully, summarise with GROUP BY and connect tables with JOIN. SQL examples here are read-only code blocks.",
    example: "SELECT course, COUNT(*) AS students\nFROM students\nGROUP BY course\nORDER BY students DESC;" },
  { slug: "python-essentials", title: "Python Essentials", description: "Learn Python from scratch: syntax, variables, loops, functions, lists, dictionaries, OOP and file handling.", category: "backend", color: "sky", label: "PYTHON", level: "Beginner to intermediate", lessons: tech.py,
    lessonNotes: "Python is readable, versatile, and powers web backends, automation, data science, and AI. Master indentation, functions, lists, dictionaries, and classes.",
    example: "def greet(name):\n    return f'Hello, {name}!'\nprint(greet('Developer'))" },
  { slug: "react-typescript", title: "React.js & TypeScript", description: "Build modern, type-safe frontend applications with TypeScript interfaces, React components, props, hooks and state.", category: "frontend", color: "violet", label: "REACT + TS", level: "Intermediate", lessons: tech.reactTs,
    lessonNotes: "Combine TypeScript's static type safety with React's component model to build maintainable user interfaces.",
    example: "interface Props { title: string; }\nfunction Badge({ title }: Props) { return title.toUpperCase(); }" },
  { slug: "nodejs-apis", title: "Node.js & REST APIs", description: "Build secure backend servers, Express routes, middleware, input validation and JWT authentication.", category: "backend", color: "lime", label: "NODE & APIS", level: "Intermediate to advanced", lessons: tech.nodeApis,
    lessonNotes: "Design RESTful endpoints with proper HTTP status codes, server-side validation, authentication, and rate limiting.",
    example: "app.get('/api/health', (req, res) => res.json({ ok: true }));" },
  { slug: "flutter-mobile", title: "Mobile App Development (Flutter & Dart)", description: "Create cross-platform iOS and Android apps with Dart, Flutter widgets, async state and mobile security.", category: "mobile", color: "sky", label: "MOBILE", level: "Beginner to intermediate", lessons: tech.mobile,
    lessonNotes: "Flutter lets you build native mobile apps from one Dart codebase. Always handle loading, data, and error states cleanly.",
    example: "void main() => print('Hello Flutter & Dart!');" },
  { slug: "ai-engineering", title: "AI, LLMs & Prompt Engineering", description: "Master AI fundamentals, structured prompt engineering, RAG systems, vector databases and AI agents.", category: "ai", color: "amber", label: "AI & ML", level: "Beginner to advanced", lessons: tech.aiEng,
    lessonNotes: "Write structured prompts, ground AI answers with RAG, and always verify outputs before shipping to users.",
    example: "const prompt = { role: 'Tutor', task: 'Explain RAG simply' };" },
  { slug: "cloud-devops", title: "Git, Cloudflare & DevOps", description: "Version control with Git & GitHub, deploy globally on Cloudflare Pages, configure DNS/SSL and CI/CD.", category: "cloud", color: "teal", label: "CLOUD & GIT", level: "Beginner to intermediate", lessons: tech.cloudDevops,
    lessonNotes: "Use feature branches in Git, configure security headers and clean redirects on Cloudflare Pages, and automate tests with CI/CD.",
    example: "git checkout -b feat/cloudflare-deploy" },
  { slug: "data-science", title: "Data Science & Analytics", description: "Analyze data with Python, NumPy, Pandas DataFrames, visualization and statistical thinking.", category: "data", color: "violet", label: "DATA SCIENCE", level: "Beginner to intermediate", lessons: tech.dataSci,
    lessonNotes: "Clean your dataset first, compute summary statistics, and never confuse correlation with causation.",
    example: "scores = [80, 90, 85]\nprint('Mean:', sum(scores) / len(scores))" },
  { slug: "php-backend", title: "PHP & Server-Side Web", description: "Build server-rendered web backends with PHP syntax, form sanitization, sessions and PDO prepared statements.", category: "backend", color: "sky", label: "PHP", level: "Beginner to intermediate", lessons: tech.phpBackend,
    lessonNotes: "PHP powers millions of websites. Escape HTML output with htmlspecialchars() and always use PDO prepared statements for SQL.",
    example: "<?php echo htmlspecialchars('Hello TechsWebDev', ENT_QUOTES, 'UTF-8'); ?>" },
  { slug: "nextjs-fullstack", title: "Next.js Full-Stack", description: "Build full-stack React apps with the Next.js App Router, Server Components, Route Handlers and SEO metadata.", category: "frontend", color: "lime", label: "NEXT.JS", level: "Intermediate", lessons: tech.nextjsFullstack,
    lessonNotes: "Keep components on the server by default, export metadata on every route, and validate Route Handler inputs.",
    example: "export const metadata = { title: 'TechsWebDev' };" },
  { slug: "tailwind-ui", title: "Tailwind CSS & UI Systems", description: "Design fast, responsive interfaces using Tailwind CSS utility classes, mobile-first grids and accessible states.", category: "css", color: "teal", label: "TAILWIND", level: "Beginner to intermediate", lessons: tech.tailwindUi,
    lessonNotes: "Use mobile-first breakpoints (md:, lg:) and extract reusable components when patterns repeat.",
    example: "<div class=\"grid grid-cols-1 md:grid-cols-3 gap-6\"></div>" }
];

const content = {};
for (const [slug, c] of Object.entries(existing)) content[slug] = { ...c, refs: refs(c.refs), lang: "html" };

let sql = `-- Migration 3: CSS Essentials and JavaScript Essentials courses (${COURSES.reduce((n, c) => n + c.lessons.length, 0)} lessons).
-- ADDITIVE ONLY. Run after schema.sql and the earlier migrations. Safe to re-run.
-- Answer keys are the position of the correct option in the order served by curriculum.js (generated by tools/build.js).\n\n`;
const catalogRows = [], keyRows = [];
const q = (s) => `$q$${s}$q$`;
let curriculum = "// <generated:new-courses> (edit tools/src/new-lessons.js then run: node tools/build.js)\n";
for (const course of COURSES) {
  const lessons = course.lessons.map((l, idx) => {
    const quiz = shuffleQuiz(l.slug, l.quiz);
    content[l.slug] = { concept: l.concept, code: l.code, takeaways: l.takeaways, mistakes: l.mistakes, refs: refs(l.refs), lang: l.lang || (/^\s*</.test(l.code) ? "html" : "js") };
    catalogRows.push(`(${[l.slug, course.slug, course.title, l.title].map(q).join(",")},${idx + 1},${q(l.description)},${q(l.task)},${q("qz0aGYrrlhU")})`);
    keyRows.push(`(${q(l.slug)},array[${quiz.map((x) => x.key).join(",")}])`);
    return { slug: l.slug, title: l.title, duration: l.duration, level: l.level, description: l.description, task: l.task, quiz: quiz.map(({ question, options }) => ({ question, options })) };
  });
  const { lessons: _omit, ...meta } = course;
  curriculum += `schoolCourses.push(${JSON.stringify({ ...meta, lessons }, null, 2)});\n`;
}
curriculum += "// </generated:new-courses>\n";
sql += `insert into public.lesson_catalog (slug, course_slug, course_title, title, sort_order, description, task, video_id) values\n${catalogRows.join(",\n")}\non conflict (slug) do update set course_slug=excluded.course_slug, course_title=excluded.course_title, title=excluded.title, sort_order=excluded.sort_order, description=excluded.description, task=excluded.task;\n\n`;
sql += `insert into public.lesson_answer_keys (lesson_slug, answer_keys) values\n${keyRows.join(",\n")}\non conflict (lesson_slug) do update set answer_keys=excluded.answer_keys;\n`;

// Splice into curriculum.js
const cpath = path.join(root, "curriculum.js");
let src = fs.readFileSync(cpath, "utf8");
src = src.replace(/\/\/ <generated:new-courses>[\s\S]*?\/\/ <\/generated:new-courses>\n/, "");
src = src.replace("const courseCatalog =", curriculum + "\nconst courseCatalog =");
fs.writeFileSync(cpath, src);

fs.writeFileSync(path.join(root, "lesson-content.js"), `// Generated by tools/build.js: rich lesson content (concept, example, takeaways, mistakes, references).\n// Do not edit by hand; edit tools/src/*.js and re-run: node tools/build.js\nwindow.TWD_CONTENT = ${JSON.stringify(content, null, 1)};\n`);
fs.writeFileSync(path.join(root, "supabase/migrations/20261121_css_js_courses.sql"), sql);
console.log(`built: ${Object.keys(content).length} lesson content entries, ${catalogRows.length} new catalog rows`);
