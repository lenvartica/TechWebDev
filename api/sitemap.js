const lessonSlugs = ["html-structure", "html-links-media", "html-semantic", "css-selectors", "css-type-color", "css-layout", "css-responsive", "css-components", "js-values", "js-events", "js-dom", "js-async", "js-fetch-api", "vibe-idea-prompt", "vibe-review-code", "vibe-debug", "vibe-test-loop", "vibe-safe-changes", "project-portfolio", "project-useful-tool", "project-deployed-site", "git-first-steps", "git-branches", "deploy-vercel", "a11y-keyboard", "a11y-forms", "a11y-checks", "pro-web-security", "pro-performance-seo", "pro-capstone"];
const publicPaths = ["/", "/courses.html", "/playground.html", "/tutor.html", "/pro.html", "/privacy.html", "/terms.html", ...lessonSlugs.map((slug) => `/lesson.html?id=${encodeURIComponent(slug)}`)];

module.exports = function sitemapHandler(request, response) {
  let origin;
  try {
    if (process.env.PUBLIC_SITE_URL) {
      const configuredUrl = new URL(process.env.PUBLIC_SITE_URL);
      if (configuredUrl.protocol !== "https:" && configuredUrl.hostname !== "localhost") throw new Error("Use HTTPS for the production site URL.");
      origin = configuredUrl.origin;
    } else {
      const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || request.headers.host || "localhost:3000";
      if (!/^[a-z0-9.-]+(?::\d+)?$/i.test(host)) throw new Error("Invalid host");
      const protocol = request.headers["x-forwarded-proto"] === "https" || host.endsWith(".vercel.app") ? "https" : "http";
      origin = `${protocol}://${host}`;
    }
  } catch (error) {
    return response.status(400).send(error.message);
  }
  const entries = publicPaths.map((path) => `  <url><loc>${origin}${path.replace(/&/g, "&amp;")}</loc></url>`).join("\n");
  response.setHeader("Content-Type", "application/xml; charset=utf-8");
  response.setHeader("Cache-Control", "public, max-age=3600, s-maxage=3600");
  return response.status(200).send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`);
};
