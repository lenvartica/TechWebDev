module.exports = function robotsHandler(request, response) {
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
  response.setHeader("Content-Type", "text/plain; charset=utf-8");
  response.setHeader("Cache-Control", "public, max-age=3600, s-maxage=3600");
  return response.status(200).send(`User-agent: *\nAllow: /\nDisallow: /account.html\nDisallow: /certificate.html\nDisallow: /login.html\nDisallow: /signup.html\nDisallow: /api/\nSitemap: ${origin}/sitemap.xml\n`);
};
