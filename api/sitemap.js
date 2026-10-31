const { siteOrigin, loadCatalog, escapeXml } = require("../lib/site");

// Static public routes. Private/auth routes are intentionally excluded.
const PAGES = ["/", "/courses/", "/playground/", "/tutor/", "/pro/", "/privacy/", "/terms/"];
const NS = 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';

// lastmod comes from the date a content file actually changed (set by the deploy), never "now".
const lastmod = () => (process.env.CONTENT_LASTMOD && /^\d{4}-\d{2}-\d{2}$/.test(process.env.CONTENT_LASTMOD) ? process.env.CONTENT_LASTMOD : null);
const urlset = (origin, paths) => {
  const lm = lastmod();
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset ${NS}>\n${paths.map((p) => `  <url><loc>${escapeXml(origin + p)}</loc>${lm ? `<lastmod>${lm}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>\n`;
};

module.exports = function sitemapHandler(request, response) {
  let origin;
  try { origin = siteOrigin(); } catch (error) { return response.status(500).send(error.message); }
  const { courses, lessons } = loadCatalog();
  const type = String(request.query?.type || "index");
  let body;
  if (type === "index") {
    const lm = lastmod();
    body = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex ${NS}>\n${["pages", "courses", "lessons"].map((n) => `  <sitemap><loc>${origin}/sitemap-${n}.xml</loc>${lm ? `<lastmod>${lm}</lastmod>` : ""}</sitemap>`).join("\n")}\n</sitemapindex>\n`;
  } else if (type === "pages") body = urlset(origin, PAGES);
  else if (type === "courses") body = urlset(origin, courses.map((c) => `/courses/${c.slug}/`));
  else if (type === "lessons") body = urlset(origin, lessons.map((l) => `/lessons/${l.slug}/`));
  else return response.status(404).send("Not found");
  response.setHeader("Content-Type", "application/xml; charset=utf-8");
  response.setHeader("Cache-Control", "public, max-age=3600, s-maxage=3600");
  return response.status(200).send(body);
};
