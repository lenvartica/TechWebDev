// Small, safe Markdown renderer for CMS articles. All input is HTML-escaped first; only http(s) links are allowed.
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "section";

function inline(text) {
  let out = esc(text);
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (m, label, href) => `<a href="${href}" rel="noopener noreferrer" target="_blank">${label}</a>`);
  return out;
}

function render(markdown) {
  const lines = String(markdown).replace(/\r\n/g, "\n").split("\n");
  const html = [], toc = [], used = new Set();
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^```/.test(line)) {
      const code = []; i++;
      while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]);
      i++; html.push(`<pre><code>${esc(code.join("\n"))}</code></pre>`); continue;
    }
    const h = line.match(/^(#{2,4})\s+(.+)$/);
    if (h) {
      let id = slugify(h[2]); let n = 2; while (used.has(id)) id = `${slugify(h[2])}-${n++}`; used.add(id);
      toc.push({ id, text: h[2], level: h[1].length });
      html.push(`<h${h[1].length} id="${id}">${inline(h[2])}</h${h[1].length}>`); i++; continue;
    }
    if (/^[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) items.push(`<li>${inline(lines[i++].replace(/^[-*]\s+/, ""))}</li>`);
      html.push(`<ul>${items.join("")}</ul>`); continue;
    }
    if (!line.trim()) { i++; continue; }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(```|#{2,4}\s|[-*]\s)/.test(lines[i])) para.push(lines[i++]);
    html.push(`<p>${inline(para.join(" "))}</p>`);
  }
  return { html: html.join("\n"), toc };
}
module.exports = { render, esc };
