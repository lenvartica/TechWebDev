// News page + home "latest" widget. Data comes from /api/news (cached aggregation of public feeds).
(function () {
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const CATS = [["all", "Everything"], ["web", "Web"], ["security", "Security"], ["tutorials", "Fresh tutorials"], ["tech", "Tech"]];
  const ago = (iso) => { if (!iso) return ""; const s = (Date.now() - Date.parse(iso)) / 1000; if (s < 3600) return Math.max(1, Math.round(s / 60)) + " min ago"; if (s < 86400) return Math.round(s / 3600) + " h ago"; if (s < 2592000) return Math.round(s / 86400) + " d ago"; return new Date(iso).toLocaleDateString(); };
  const card = (n) => `<a class="news-card" href="${esc(n.url)}" target="_blank" rel="noopener noreferrer nofollow"><span class="news-meta"><b class="news-src news-${esc(n.cat)}">${esc(n.source)}</b><time>${esc(ago(n.date))}</time></span><h3>${esc(n.title)}</h3>${n.summary ? `<p>${esc(n.summary)}</p>` : ""}<span class="news-go">Read at source ↗</span></a>`;
  const load = async (cat, limit) => { const r = await fetch(`/api/news?cat=${cat}&limit=${limit}`); if (!r.ok) throw new Error("news"); return r.json(); };

  async function page() {
    const grid = document.querySelector("#news-grid"); if (!grid) return;
    const status = document.querySelector("#news-status"), filters = document.querySelector("#news-filters"), search = document.querySelector("#news-search");
    let items = [], cat = "all";
    const draw = () => { const q = search.value.trim().toLowerCase(); const rows = items.filter((n) => !q || `${n.title} ${n.summary} ${n.source}`.toLowerCase().includes(q)); grid.innerHTML = rows.map(card).join(""); status.textContent = rows.length ? `${rows.length} stories` : items.length ? "No headlines match that search." : "No stories could be loaded right now. Please try again in a few minutes."; };
    const fetchCat = async () => { status.textContent = "Loading…"; try { const d = await load(cat, 40); items = d.items; draw(); } catch { items = []; status.textContent = "The news service is unavailable right now. Try again shortly."; grid.innerHTML = ""; } };
    filters.innerHTML = CATS.map(([k, l], i) => `<button class="filter-button ${i === 0 ? "is-active" : ""}" type="button" data-cat="${k}" aria-pressed="${i === 0}">${l}</button>`).join("");
    filters.addEventListener("click", (e) => { const b = e.target.closest("[data-cat]"); if (!b) return; cat = b.dataset.cat; filters.querySelectorAll("button").forEach((x) => { x.classList.toggle("is-active", x === b); x.setAttribute("aria-pressed", String(x === b)); }); fetchCat(); });
    search.addEventListener("input", draw); fetchCat();
  }

  async function homeWidget() {
    const main = document.querySelector("main#home"); if (!main) return;
    const sec = document.createElement("section"); sec.className = "news-section"; sec.setAttribute("aria-labelledby", "news-title");
    sec.innerHTML = `<div class="section-heading"><div><p class="eyebrow section-kicker">LATEST / AUTO-UPDATED</p><h2 id="news-title">What's happening in tech<span class="hero-period">.</span></h2></div><a class="text-link" href="/news/">All news ↗</a></div><div class="news-grid" id="home-news"><p class="lib-status">Loading…</p></div>`;
    const anchor = main.querySelector(".faq-section"); anchor ? anchor.before(sec) : main.append(sec);
    try { const d = await load("all", 6); sec.querySelector("#home-news").innerHTML = d.items.length ? d.items.slice(0, 6).map(card).join("") : '<p class="lib-status">News will appear here soon.</p>'; } catch { sec.remove(); }
  }
  const go = () => { page(); homeWidget(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
