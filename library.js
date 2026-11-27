// Public library page: free PDF courses published from the admin dashboard. Reads published rows with the public (anon) key.
(function () {
  const CATS = [["all", "Everything"], ["cybersecurity", "Cybersecurity"], ["ethical-hacking", "Ethical hacking"], ["networking", "Networking"], ["linux", "Linux & servers"], ["web-development", "Web development"], ["programming", "Programming"], ["digital-forensics", "Digital forensics"], ["cloud-devops", "Cloud & DevOps"], ["ai-data", "AI & data"], ["other", "Other"]];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const label = Object.fromEntries(CATS);
  function init() {
    const grid = document.querySelector("#lib-grid"); if (!grid) return;
    const status = document.querySelector("#lib-status"), filters = document.querySelector("#lib-filters"), search = document.querySelector("#lib-search");
    const cfg = window.SCHOOL_CONFIG || {};
    let items = [], cat = "all";
    const db = window.supabase && cfg.supabaseUrl ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;
    const url = (p) => (p && db ? db.storage.from("library").getPublicUrl(p).data.publicUrl : "");
    const initials = (n) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
    const size = (b) => (b ? (b >= 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB") : "PDF");
    const draw = () => {
      const q = search.value.trim().toLowerCase();
      const rows = items.filter((c) => (cat === "all" || c.category === cat) && (!q || `${c.title} ${c.description} ${c.uploader_name} ${label[c.category] || ""}`.toLowerCase().includes(q)));
      grid.innerHTML = rows.map((c) => {
        const pdf = url(c.pdf_path), photo = url(c.uploader_photo_path);
        return `<article class="lib-card"><a class="lib-cover" href="${esc(pdf)}" target="_blank" rel="noopener noreferrer" aria-label="Read ${esc(c.title)}"><img src="${esc(url(c.cover_path))}" alt="Cover of ${esc(c.title)}" loading="lazy" width="480" height="300"/><span class="lib-chip">${esc(label[c.category] || c.category)}</span><span class="lib-free">FREE</span></a><div class="lib-body"><h2>${esc(c.title)}</h2><p>${esc(c.description)}</p><div class="lib-by">${photo ? `<img src="${esc(photo)}" alt="" width="36" height="36" loading="lazy"/>` : `<span class="lib-initials" aria-hidden="true">${esc(initials(c.uploader_name))}</span>`}<span><small>Uploaded by</small><strong>${esc(c.uploader_name)}</strong></span></div><div class="lib-actions"><a class="button button-lime" href="${esc(pdf)}" target="_blank" rel="noopener noreferrer">Read PDF ↗</a><a class="text-link" href="${esc(pdf)}" download>Download · ${esc(size(c.pdf_bytes))}</a></div><p class="lib-meta">${esc(c.level)} level</p></div></article>`;
      }).join("");
      status.textContent = rows.length ? `${rows.length} free course${rows.length === 1 ? "" : "s"}` : items.length ? "No courses match that search yet." : "New PDF courses are on the way. Check back soon.";
    };
    filters.innerHTML = CATS.map(([k, l], i) => `<button class="filter-button ${i === 0 ? "is-active" : ""}" type="button" data-cat="${k}" aria-pressed="${i === 0}">${l}</button>`).join("");
    filters.addEventListener("click", (e) => { const b = e.target.closest("[data-cat]"); if (!b) return; cat = b.dataset.cat; filters.querySelectorAll("button").forEach((x) => { x.classList.toggle("is-active", x === b); x.setAttribute("aria-pressed", String(x === b)); }); draw(); });
    search.addEventListener("input", draw);
    (async () => {
      if (!db) { status.textContent = "The library needs Supabase to be configured."; return; }
      const { data, error } = await db.from("library_courses").select("id,title,description,category,level,uploader_name,uploader_photo_path,cover_path,pdf_path,pdf_bytes,created_at").eq("status", "published").order("created_at", { ascending: false }).limit(300);
      if (error) { status.textContent = "The library could not load right now. Please try again shortly."; return; }
      items = data || []; draw();
    })();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
