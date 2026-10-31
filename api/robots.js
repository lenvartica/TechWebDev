const { siteOrigin } = require("../lib/site");
module.exports = function robotsHandler(request, response) {
  let origin;
  try { origin = siteOrigin(); } catch (error) { return response.status(500).send(error.message); }
  // robots.txt is a crawling hint, not access control. Private routes are protected by auth, not by this file.
  const lines = ["User-agent: *", "Allow: /", "Disallow: /account/", "Disallow: /certificates/", "Disallow: /login/", "Disallow: /signup/", "Disallow: /api/", "", `Sitemap: ${origin}/sitemap.xml`, ""];
  response.setHeader("Content-Type", "text/plain; charset=utf-8");
  response.setHeader("Cache-Control", "public, max-age=3600, s-maxage=3600");
  return response.status(200).send(lines.join("\n"));
};
