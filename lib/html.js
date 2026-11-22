const { escapeHtml } = require("./site");
// Page templates come from the build-time snapshot (lib/generated.js) because Workers cannot read files at request time.
const read = (name) => { const t = require("./generated").templates[name]; if (typeof t !== "string") throw new Error("Unknown template: " + name); return t; };

// Injects SEO metadata and crawlable body content into an existing page shell (e.g. lesson.html).
function shell(templateName, { title, description, canonical, jsonLd, body, bodyAttrs, ogType = "article", image }) {
  let html = read(templateName);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${escapeHtml(description)}"/>`);
  const origin = new URL(canonical).origin;
  const img = image || `${origin}/og/default.png`;
  const extra = [`<link rel="canonical" href="${canonical}"/>`,
    `<meta property="og:site_name" content="TECHS WEB DEV SCHOOL"/><meta property="og:type" content="${ogType}"/><meta property="og:title" content="${escapeHtml(title)}"/><meta property="og:description" content="${escapeHtml(description)}"/><meta property="og:url" content="${canonical}"/><meta property="og:image" content="${escapeHtml(img)}"/><meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/><meta property="og:image:alt" content="${escapeHtml(title)}"/><meta name="twitter:card" content="summary_large_image"/><meta name="twitter:title" content="${escapeHtml(title)}"/><meta name="twitter:description" content="${escapeHtml(description)}"/><meta name="twitter:image" content="${escapeHtml(img)}"/>`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>`].join("");
  html = html.replace("</head>", `${extra}</head>`);
  if (bodyAttrs) html = html.replace("<body ", `<body ${bodyAttrs} `);
  return html.replace(/(<main[^>]*>)[\s\S]*?(<\/main>)/, `$1${body}$2`);
}
module.exports = { shell, read };
