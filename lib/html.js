const fs = require("fs");
const path = require("path");
const { escapeHtml } = require("./site");
const read = (name) => fs.readFileSync(path.join(__dirname, "..", name), "utf8");

// Injects SEO metadata and crawlable body content into an existing page shell (e.g. lesson.html).
function shell(templateName, { title, description, canonical, jsonLd, body, bodyAttrs, ogType = "article", image }) {
  let html = read(templateName);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${escapeHtml(description)}"/>`);
  const extra = [`<link rel="canonical" href="${canonical}"/>`,
    `<meta property="og:type" content="${ogType}"/><meta property="og:title" content="${escapeHtml(title)}"/><meta property="og:description" content="${escapeHtml(description)}"/><meta property="og:url" content="${canonical}"/>${image ? `<meta property="og:image" content="${escapeHtml(image)}"/>` : ""}`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>`].join("");
  html = html.replace("</head>", `${extra}</head>`);
  if (bodyAttrs) html = html.replace("<body ", `<body ${bodyAttrs} `);
  return html.replace(/(<main[^>]*>)[\s\S]*?(<\/main>)/, `$1${body}$2`);
}
module.exports = { shell, read };
