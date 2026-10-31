// Server-rendered lesson and course pages so each URL has its own title, description,
// canonical link, structured data and crawlable text before any JavaScript runs.
const fs = require("fs");
const path = require("path");
const { siteOrigin, loadCatalog, escapeHtml, isSlug } = require("../lib/site");

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const read = (name) => fs.readFileSync(path.join(__dirname, "..", name), "utf8");

function shell(templateName, { title, description, canonical, jsonLd, body, bodyAttrs }) {
  let html = read(templateName);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${escapeHtml(description)}"/>`);
  const extra = [
    `<link rel="canonical" href="${canonical}"/>`,
    `<meta property="og:type" content="article"/><meta property="og:title" content="${escapeHtml(title)}"/><meta property="og:description" content="${escapeHtml(description)}"/><meta property="og:url" content="${canonical}"/>`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>`
  ].join("");
  html = html.replace("</head>", `${extra}</head>`);
  if (bodyAttrs) html = html.replace("<body ", `<body ${bodyAttrs} `);
  return html.replace(/(<main[^>]*>)[\s\S]*?(<\/main>)/, `$1${body}$2`);
}

function notFound(response) {
  response.setHeader("Content-Type", "text/html; charset=utf-8");
  response.setHeader("Cache-Control", "public, max-age=60");
  return response.status(404).send(read("404.html"));
}

module.exports = function pageHandler(request, response) {
  let origin;
  try { origin = siteOrigin(); } catch (error) { return response.status(500).send(error.message); }
  const { courses, lessons } = loadCatalog();
  const kind = String(request.query?.kind || "");
  const slug = String(request.query?.slug || "");
  if (!isSlug(slug)) return notFound(response);
  response.setHeader("Content-Type", "text/html; charset=utf-8");
  response.setHeader("Cache-Control", "public, max-age=300, s-maxage=3600");

  if (kind === "lesson") {
    const lesson = lessons.find((l) => l.slug === slug);
    if (!lesson) return notFound(response);
    const course = courses.find((c) => c.slug === lesson.courseSlug) || { title: lesson.courseTitle };
    const canonical = `${origin}/lessons/${lesson.slug}/`;
    const title = `${lesson.title} | ${course.title} | TECHS WEB DEV SCHOOL`;
    const description = `${lesson.description} A ${String(lesson.level).toLowerCase()} lesson in ${course.title}, about ${lesson.duration} minutes with a practical task and a quiz.`;
    const jsonLd = {
      "@context": "https://schema.org", "@graph": [
        { "@type": "LearningResource", name: lesson.title, description: lesson.description, url: canonical, timeRequired: `PT${Number(lesson.duration) || 15}M`, inLanguage: "en", isPartOf: { "@type": "Course", name: course.title, url: `${origin}/courses/${lesson.courseSlug}/`, provider: { "@type": "Organization", name: "TECHS WEB DEV SCHOOL", url: origin } } },
        { "@type": "BreadcrumbList", itemListElement: [["Home", `${origin}/`], ["Courses", `${origin}/courses/`], [course.title, `${origin}/courses/${lesson.courseSlug}/`], [lesson.title, canonical]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) }
      ]
    };
    const body = `<nav aria-label="Breadcrumb"><a href="/courses/">Courses</a> / <a href="/courses/${lesson.courseSlug}/">${escapeHtml(course.title)}</a></nav><section class="lesson-heading"><h1>${escapeHtml(lesson.title)}</h1><p>${escapeHtml(lesson.description)}</p><p><strong>Practice task:</strong> ${escapeHtml(lesson.task)}</p></section><noscript><p>Enable JavaScript to open the interactive lesson, quiz and video.</p></noscript>`;
    return response.status(200).send(shell("lesson.html", { title, description, canonical, jsonLd, body, bodyAttrs: `data-lesson="${lesson.slug}"` }));
  }

  if (kind === "course") {
    const course = courses.find((c) => c.slug === slug);
    if (!course) return notFound(response);
    const list = lessons.filter((l) => l.courseSlug === course.slug);
    const canonical = `${origin}/courses/${course.slug}/`;
    const title = `${course.title} | Course Syllabus | TECHS WEB DEV SCHOOL`;
    const description = `${course.description} ${list.length} lessons with practice tasks and quizzes.`;
    const jsonLd = { "@context": "https://schema.org", "@type": "Course", name: course.title, description: course.description, url: canonical, provider: { "@type": "Organization", name: "TECHS WEB DEV SCHOOL", sameAs: origin }, hasCourseInstance: undefined };
    delete jsonLd.hasCourseInstance;
    const body = `<nav aria-label="Breadcrumb"><a href="/courses/">Courses</a></nav><section class="page-intro"><h1>${escapeHtml(course.title)}</h1><p>${escapeHtml(course.description)}</p></section><ol>${list.map((l) => `<li><a href="/lessons/${l.slug}/">${escapeHtml(l.title)}</a> — ${escapeHtml(l.level)}, ${Number(l.duration) || 0} min</li>`).join("")}</ol>`;
    return response.status(200).send(shell("courses.html", { title, description, canonical, jsonLd, body }));
  }
  return notFound(response);
};
module.exports.VIDEO_ID = VIDEO_ID;
