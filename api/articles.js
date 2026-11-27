// Public, server-rendered knowledge library: /articles/ and /articles/<slug>/ (published CMS content only).
const { siteOrigin, escapeHtml, isSlug } = require("../lib/site");
const { rest } = require("../lib/supa");
const { shell, read } = require("../lib/html");
const { render } = require("../lib/markdown");

const COLS = "slug,title,description,category,tags,author,published_at,updated_at,featured_image_url,seo_title,seo_description";
const day = (d) => new Date(d).toISOString().slice(0, 10);

module.exports = async function articlesHandler(request, response) {
  response.setHeader("Content-Type", "text/html; charset=utf-8");
  const notFound = () => { response.setHeader("Cache-Control", "public, max-age=60"); return response.status(404).send(read("404.html")); };
  let origin; try { origin = siteOrigin(); } catch (e) { return response.status(500).send(e.message); }
  const kind = String(request.query?.kind || ""); const slug = String(request.query?.slug || "");
  try {
    if (kind === "list") {
      const rows = (await rest("GET", `cms_articles?status=eq.published&select=${COLS}&order=published_at.desc&limit=200`, { key: "anon" })) || [];
      const canonical = `${origin}/articles/`;
      const body = `<nav aria-label="Breadcrumb"><a href="/">Home</a></nav><section class="page-intro"><p class="eyebrow">THE BLOG / ORIGINAL ARTICLES</p><h1>Guides and ideas<span class="hero-period">.</span></h1><p>Practical, original articles on web development, cybersecurity and learning to code. Looking for headlines from around the web? See the <a href="/news/" style="color:#d8fa66">auto-updated news</a>.</p></section>${rows.length ? `<ul class="post-grid">${rows.map((a) => `<li class="post-card"><span class="post-meta">${escapeHtml(a.category)} · ${day(a.published_at)}</span><h2><a href="/articles/${a.slug}/">${escapeHtml(a.title)}</a></h2><p>${escapeHtml(a.description)}</p><a class="news-go" href="/articles/${a.slug}/">Read article →</a></li>`).join("")}</ul>` : "<p>No articles have been published yet. Check back soon.</p>"}`;
      response.setHeader("Cache-Control", "public, max-age=300, s-maxage=600");
      return response.status(200).send(shell("lesson.html", { bodyAttrs: 'data-page="articles"', title: "Articles | TECHS WEB DEV SCHOOL", description: "Original technology articles and guides on web development, security and more from TECHS WEB DEV SCHOOL.", canonical, jsonLd: { "@context": "https://schema.org", "@type": "CollectionPage", name: "Articles", url: canonical }, body, ogType: "website" }));
    }
    if (kind === "article") {
      if (!isSlug(slug)) return notFound();
      const rows = await rest("GET", `cms_articles?slug=eq.${slug}&status=eq.published&select=${COLS},content_md`, { key: "anon" });
      const a = rows && rows[0]; if (!a) return notFound();
      const related = (await rest("GET", `cms_articles?status=eq.published&category=eq.${encodeURIComponent(a.category)}&slug=neq.${slug}&select=slug,title&order=published_at.desc&limit=3`, { key: "anon" })) || [];
      const { html, toc } = render(a.content_md);
      const canonical = `${origin}/articles/${a.slug}/`;
      const title = a.seo_title || `${a.title} | TECHS WEB DEV SCHOOL`; const description = a.seo_description || a.description;
      const jsonLd = { "@context": "https://schema.org", "@graph": [
        { "@type": "Article", headline: a.title, description, mainEntityOfPage: canonical, datePublished: a.published_at, dateModified: a.updated_at, author: { "@type": "Organization", name: a.author }, publisher: { "@type": "Organization", name: "TECHS WEB DEV SCHOOL", url: origin }, ...(a.featured_image_url ? { image: a.featured_image_url } : {}) },
        { "@type": "BreadcrumbList", itemListElement: [["Home", `${origin}/`], ["Articles", `${origin}/articles/`], [a.title, canonical]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) }] };
      const body = `<nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/articles/">Articles</a></nav><article><h1>${escapeHtml(a.title)}</h1><p><small>By ${escapeHtml(a.author)} · Published ${day(a.published_at)} · Updated ${day(a.updated_at)} · ${escapeHtml(a.category)}</small></p>${a.featured_image_url ? `<img src="${escapeHtml(a.featured_image_url)}" alt="${escapeHtml(a.title)}" loading="lazy" style="max-width:100%;height:auto"/>` : ""}${toc.length ? `<nav aria-label="Table of contents"><h2>Contents</h2><ol>${toc.filter((t) => t.level === 2).map((t) => `<li><a href="#${t.id}">${escapeHtml(t.text)}</a></li>`).join("")}</ol></nav>` : ""}${html}${a.tags?.length ? `<p><small>Tags: ${a.tags.map(escapeHtml).join(", ")}</small></p>` : ""}</article>${related.length ? `<aside aria-label="Related articles"><h2>Related articles</h2><ul>${related.map((r) => `<li><a href="/articles/${r.slug}/">${escapeHtml(r.title)}</a></li>`).join("")}</ul></aside>` : ""}`;
      response.setHeader("Cache-Control", "public, max-age=300, s-maxage=600");
      return response.status(200).send(shell("lesson.html", { bodyAttrs: 'data-page="articles"', title, description, canonical, jsonLd, body, image: a.featured_image_url }));
    }
    return notFound();
  } catch (error) {
    console.error("Articles page failed:", error.message);
    response.setHeader("Cache-Control", "no-store");
    return response.status(502).send("<!doctype html><title>Temporarily unavailable</title><p>Articles are temporarily unavailable.</p>");
  }
};
