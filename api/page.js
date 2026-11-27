// Server-rendered lesson and course pages so each URL has its own title, description,
// canonical link, structured data and crawlable text before any JavaScript runs.
const { siteOrigin, loadCatalog, escapeHtml, isSlug } = require("../lib/site");
const { shell, read } = require("../lib/html");
const { render } = require("../lib/markdown");
const { rest } = require("../lib/supa");
const generated = require("../lib/generated");
const ogSet = new Set(generated.ogSlugs || []);
const ogFor = (origin, slug) => `${origin}/og/${ogSet.has(slug) ? slug : "default"}.png`;

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

function notFound(response) {
  response.setHeader("Content-Type", "text/html; charset=utf-8");
  response.setHeader("Cache-Control", "public, max-age=60");
  return response.status(404).send(read("404.html"));
}

// Crawlable lesson notes (also visible before JavaScript loads).
function renderNotes(c) {
  if (!c) return "";
  const li = (items) => (items || []).map((i) => `<li>${escapeHtml(i)}</li>`).join("");
  const refs = (c.refs || []).filter((r) => /^https:\/\//.test(r.u)).map((r) => `<li><a href="${escapeHtml(r.u)}" rel="noopener noreferrer">${escapeHtml(r.t)}</a></li>`).join("");
  return `<section><h2>The idea</h2><p>${escapeHtml(c.concept)}</p><h3>Key takeaways</h3><ul>${li(c.takeaways)}</ul><h3>Common mistakes</h3><ul>${li(c.mistakes)}</ul>${refs ? `<h3>References</h3><ul>${refs}</ul>` : ""}</section>`;
}

module.exports = async function pageHandler(request, response) {
  let origin;
  try { origin = siteOrigin(); } catch (error) { return response.status(500).send(error.message); }
  const { courses, lessons, content = {} } = loadCatalog();
  const kind = String(request.query?.kind || "");
  const slug = String(request.query?.slug || "");
  if (!isSlug(slug)) return notFound(response);
  response.setHeader("Content-Type", "text/html; charset=utf-8");
  response.setHeader("Cache-Control", "public, max-age=300, s-maxage=3600");

  if (kind === "cms") {
    let page = null;
    try { const rows = await rest("GET", `cms_pages?slug=eq.${encodeURIComponent(slug)}&published=eq.true&select=slug,title,description,body_md,image_url`, { key: "anon" }); page = rows && rows[0]; } catch (e) { page = null; }
    if (!page) return notFound(response);
    response.setHeader("Cache-Control", "public, max-age=60, s-maxage=120, stale-while-revalidate=600");
    const canonical = `${origin}/p/${page.slug}/`;
    const description = page.description || `${page.title} on TECHS WEB DEV SCHOOL.`;
    const jsonLd = { "@context": "https://schema.org", "@type": "WebPage", name: page.title, description, url: canonical };
    const body = `<article class="inner-page cms-page"><p class="eyebrow">TECHSWEBDEV</p><h1>${escapeHtml(page.title)}<span class="hero-period">.</span></h1><div class="cms-body">${render(page.body_md || "")}</div></article>`;
    return response.status(200).send(shell("lesson.html", { bodyAttrs: 'data-page="articles"', title: `${page.title} | TECHS WEB DEV SCHOOL`, description, canonical, jsonLd, body, ogType: "website", image: page.image_url || undefined }));
  }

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
    const body = `<nav aria-label="Breadcrumb"><a href="/courses/">Courses</a> / <a href="/courses/${lesson.courseSlug}/">${escapeHtml(course.title)}</a></nav><section class="lesson-heading"><h1>${escapeHtml(lesson.title)}</h1><p>${escapeHtml(lesson.description)}</p><p><strong>Practice task:</strong> ${escapeHtml(lesson.task)}</p></section>${renderNotes(content[lesson.slug])}<noscript><p>Enable JavaScript to open the interactive lesson, quiz and video.</p></noscript>`;
    return response.status(200).send(shell("lesson.html", { title, description, canonical, jsonLd, body, bodyAttrs: `data-lesson="${lesson.slug}"`, image: ogFor(origin, lesson.courseSlug) }));
  }

  if (kind === "course") {
    const course = courses.find((c) => c.slug === slug);
    if (!course) return notFound(response);
    const list = lessons.filter((l) => l.courseSlug === course.slug);
    const canonical = `${origin}/courses/${course.slug}/`;
    const title = `${course.title} | Course Syllabus | TECHS WEB DEV SCHOOL`;
    const description = `${course.description} ${list.length} lessons with practice tasks and quizzes.`;
    const jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "Course", name: course.title, description: course.description, url: canonical, provider: { "@type": "Organization", name: "TECHS WEB DEV SCHOOL", sameAs: "https://www.decankonnect.co.ke/" } },
        { "@type": "BreadcrumbList", itemListElement: [["Home", `${origin}/`], ["Courses", `${origin}/courses/`], [course.title, canonical]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) }
      ]
    };
    const first = list[0];
    const notesBlock = course.lessonNotes ? `<section style="margin:1.5rem 0;padding:1.25rem;border:1px solid #d6d6cc;border-radius:14px;background:#fafaf6"><h2 style="margin-top:0">Course overview</h2><p>${escapeHtml(course.lessonNotes)}</p>${course.example ? `<pre class="code-static"><code>${escapeHtml(course.example)}</code></pre>` : ""}</section>` : "";
    const lessonCards = list.map((l, idx) => `<li style="list-style:none;margin:0"><a href="/lessons/${l.slug}/" style="display:flex;justify-content:space-between;align-items:center;gap:1rem;padding:1rem 1.15rem;border:1px solid #d6d6cc;border-radius:12px;background:#fff;text-decoration:none;color:inherit"><div style="min-width:0"><strong style="display:block;font-size:1.05rem">${idx + 1}. ${escapeHtml(l.title)}</strong><span style="display:block;color:#5f675e;font-size:.9rem;margin-top:.2rem">${escapeHtml(l.description)}</span><small style="display:inline-block;margin-top:.35rem;color:#425de5;font-family:var(--mono)">${escapeHtml(l.level)} · ${Number(l.duration) || 15} MIN</small></div><span class="button button-lime" style="flex-shrink:0;min-height:38px">Start ↗</span></a></li>`).join("");
    const body = `<nav aria-label="Breadcrumb" style="font-size:.88rem;margin-bottom:.75rem"><a href="/">Home</a> / <a href="/courses/">Courses</a> / <span aria-current="page">${escapeHtml(course.title)}</span></nav><section class="page-intro"><h1>${escapeHtml(course.title)}<span class="hero-period">.</span></h1><p>${escapeHtml(course.description)}</p><div style="display:flex;gap:.75rem;flex-wrap:wrap;margin-top:1rem">${first ? `<a class="button button-lime" href="/lessons/${first.slug}/">Start first lesson ↗</a>` : ""}<a class="small-button" href="/courses/">All courses</a><a class="small-button" href="/challenges/">Coding challenges</a></div></section>${notesBlock}<section aria-labelledby="syllabus-heading"><h2 id="syllabus-heading">Course lessons (${list.length})</h2><ol style="display:grid;gap:.75rem;padding:0;margin:1rem 0">${lessonCards}</ol></section>`;
    return response.status(200).send(shell("courses.html", { title, description, canonical, jsonLd, body, image: ogFor(origin, course.slug) }));
  }
  return notFound(response);
};
module.exports.VIDEO_ID = VIDEO_ID;
