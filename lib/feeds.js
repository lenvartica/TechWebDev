// Free tech-news aggregation. Only headlines, a short excerpt, the source name and a link are shown; readers open the original site.
// Pure helpers (parse/normalise) are exported for tests; network access happens only in fetchAll().
const SOURCES = [
  { id: "mdn", name: "MDN Blog", cat: "web", url: "https://developer.mozilla.org/en-US/blog/rss.xml" },
  { id: "webdev", name: "web.dev", cat: "web", url: "https://web.dev/feed.xml" },
  { id: "csstricks", name: "CSS-Tricks", cat: "web", url: "https://css-tricks.com/feed/" },
  { id: "hacks", name: "Mozilla Hacks", cat: "web", url: "https://hacks.mozilla.org/feed/" },
  { id: "thn", name: "The Hacker News", cat: "security", url: "https://feeds.feedburner.com/TheHackersNews" },
  { id: "bleeping", name: "BleepingComputer", cat: "security", url: "https://www.bleepingcomputer.com/feed/" },
  { id: "krebs", name: "Krebs on Security", cat: "security", url: "https://krebsonsecurity.com/feed/" },
  { id: "fcc", name: "freeCodeCamp", cat: "tutorials", url: "https://www.freecodecamp.org/news/rss/" },
  { id: "devto-tut", name: "DEV Community", cat: "tutorials", json: "https://dev.to/api/articles?tag=tutorial&top=7&per_page=12", kind: "devto" },
  { id: "devto-web", name: "DEV Community", cat: "web", json: "https://dev.to/api/articles?tag=webdev&top=7&per_page=10", kind: "devto" },
  { id: "hn", name: "Hacker News", cat: "tech", json: "https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=20", kind: "hn" }
];
const CATS = ["all", "web", "security", "tutorials", "tech"];

const decode = (s) => String(s || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
const strip = (s) => decode(s).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s);
const safeUrl = (u) => { try { const x = new URL(decode(u).trim()); return x.protocol === "https:" || x.protocol === "http:" ? x.href : ""; } catch { return ""; } };
const tag = (block, name) => { const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i")); return m ? m[1] : ""; };

// RSS 2.0 and Atom, without dependencies.
function parseFeed(xml, source) {
  const out = []; const entries = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi) || [];
  for (const block of entries.slice(0, 25)) {
    const title = strip(tag(block, "title")); let url = safeUrl(tag(block, "link"));
    if (!url) { const m = block.match(/<link[^>]+href=["']([^"']+)["'][^>]*>/i); url = m ? safeUrl(m[1]) : ""; }
    const date = Date.parse(decode(tag(block, "pubDate") || tag(block, "published") || tag(block, "updated") || tag(block, "dc:date")));
    const summary = clip(strip(tag(block, "description") || tag(block, "summary") || tag(block, "content:encoded") || tag(block, "content")), 200);
    if (title && url) out.push({ title: clip(title, 140), url, source: source.name, cat: source.cat, summary, date: Number.isNaN(date) ? null : new Date(date).toISOString() });
  }
  return out;
}
function parseJson(data, source) {
  if (source.kind === "devto") return (Array.isArray(data) ? data : []).map((a) => ({ title: clip(strip(a.title), 140), url: safeUrl(a.url), source: source.name, cat: source.cat, summary: clip(strip(a.description), 200), date: a.published_at ? new Date(a.published_at).toISOString() : null, image: safeUrl(a.cover_image || "") || undefined })).filter((x) => x.title && x.url);
  if (source.kind === "hn") return ((data && data.hits) || []).map((h) => ({ title: clip(strip(h.title), 140), url: safeUrl(h.url || `https://news.ycombinator.com/item?id=${h.objectID}`), source: source.name, cat: source.cat, summary: `${h.points || 0} points · ${h.num_comments || 0} comments`, date: h.created_at ? new Date(h.created_at).toISOString() : null })).filter((x) => x.title && x.url);
  return [];
}
async function grab(url, ms = 6000) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms);
  try { const r = await fetch(url, { signal: ctl.signal, headers: { "User-Agent": "TechsWebDev-NewsBot/1.0 (+https://techswebdev.org)", Accept: "application/rss+xml, application/atom+xml, application/json, text/xml;q=0.9, */*;q=0.5" } }); if (!r.ok) throw new Error("HTTP " + r.status); return r; } finally { clearTimeout(t); }
}
async function fetchAll(sources = SOURCES) {
  const settled = await Promise.allSettled(sources.map(async (s) => { const r = await grab(s.json || s.url); return s.json ? parseJson(await r.json(), s) : parseFeed(await r.text(), s); }));
  const seen = new Set(); const items = [];
  settled.forEach((r) => { if (r.status === "fulfilled") for (const it of r.value) { const k = it.url.replace(/[?#].*$/, ""); if (!seen.has(k)) { seen.add(k); items.push(it); } } });
  items.sort((a, b) => (Date.parse(b.date || 0) || 0) - (Date.parse(a.date || 0) || 0));
  return { items, ok: settled.filter((r) => r.status === "fulfilled").length, total: sources.length };
}
module.exports = { SOURCES, CATS, parseFeed, parseJson, fetchAll };
