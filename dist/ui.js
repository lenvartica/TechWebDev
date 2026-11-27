// Small UI behaviours shared across pages: accessible tabs (.tabs), FAQ accordion polish.
(function () {
  function initTabs(root) {
    const tabs = [...root.querySelectorAll('[role="tab"]')], panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
    const select = (i, focus) => { tabs.forEach((t, k) => { const on = k === i; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; if (panels[k]) panels[k].hidden = !on; }); if (focus) tabs[i].focus(); };
    tabs.forEach((t, i) => { t.addEventListener("click", () => select(i)); t.addEventListener("keydown", (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); select((i + k + tabs.length) % tabs.length, true); } if (e.key === "Home") { e.preventDefault(); select(0, true); } if (e.key === "End") { e.preventDefault(); select(tabs.length - 1, true); } }); });
    const fromHash = tabs.findIndex((t) => "#" + t.id === location.hash); select(fromHash >= 0 ? fromHash : Math.max(0, tabs.findIndex((t) => t.getAttribute("aria-selected") === "true")));
  }
  function init() { document.querySelectorAll("[data-tabs]").forEach(initTabs); document.querySelectorAll("details.faq-item").forEach((d) => d.addEventListener("toggle", () => { if (d.open) document.querySelectorAll("details.faq-item[open]").forEach((o) => { if (o !== d) o.open = false; }); })); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
