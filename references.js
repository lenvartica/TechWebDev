// Reference library: curated, authoritative links + quick cheat sheets. Rendered by references.html.
(function () {
  const REFS = [
    { cat: "docs", t: "MDN Web Docs", u: "https://developer.mozilla.org/en-US/docs/Web", d: "The most trusted reference for HTML, CSS, JavaScript and web APIs.", tags: ["html", "css", "js"] },
    { cat: "docs", t: "HTML Standard (WHATWG)", u: "https://html.spec.whatwg.org/multipage/", d: "The living specification behind every HTML element.", tags: ["html"] },
    { cat: "docs", t: "web.dev Learn", u: "https://web.dev/learn/", d: "Free, structured courses from the Chrome team: HTML, CSS, forms, accessibility and more.", tags: ["html", "css", "a11y"] },
    { cat: "docs", t: "Can I use", u: "https://caniuse.com/", d: "Check browser support for any web feature before relying on it.", tags: ["html", "css", "js"] },
    { cat: "docs", t: "JavaScript.info", u: "https://javascript.info/", d: "A modern JavaScript tutorial, from the basics to advanced topics.", tags: ["js"] },
    { cat: "docs", t: "Eloquent JavaScript", u: "https://eloquentjavascript.net/", d: "A free book on JavaScript, programming and the DOM.", tags: ["js"] },
    { cat: "practice", t: "Flexbox Froggy", u: "https://flexboxfroggy.com/", d: "A game that teaches CSS flexbox by guiding a frog to its lily pad.", tags: ["css"] },
    { cat: "practice", t: "CSS Grid Garden", u: "https://cssgridgarden.com/", d: "Water your carrot garden while learning CSS grid.", tags: ["css"] },
    { cat: "practice", t: "freeCodeCamp", u: "https://www.freecodecamp.org/", d: "Free coding curriculum with certifications and projects.", tags: ["html", "css", "js"] },
    { cat: "practice", t: "The Odin Project", u: "https://www.theodinproject.com/", d: "A free, project-based full-stack curriculum.", tags: ["html", "css", "js"] },
    { cat: "practice", t: "roadmap.sh: Frontend", u: "https://roadmap.sh/frontend", d: "A visual roadmap of what to learn next, in order.", tags: ["html", "css", "js"] },
    { cat: "a11y", t: "WCAG 2.2 Quick Reference", u: "https://www.w3.org/WAI/WCAG22/quickref/", d: "Filterable checklist of every accessibility success criterion.", tags: ["a11y"] },
    { cat: "a11y", t: "WebAIM", u: "https://webaim.org/", d: "Practical articles, checklists and tools for accessible web content.", tags: ["a11y"] },
    { cat: "a11y", t: "The A11Y Project", u: "https://www.a11yproject.com/", d: "A community-driven effort to make accessibility easier.", tags: ["a11y"] },
    { cat: "a11y", t: "W3C WAI Tutorials", u: "https://www.w3.org/WAI/tutorials/", d: "Step-by-step guides for forms, tables, images and page structure.", tags: ["a11y", "html"] },
    { cat: "a11y", t: "ARIA Authoring Practices", u: "https://www.w3.org/WAI/ARIA/apg/", d: "Patterns for building accessible widgets with ARIA.", tags: ["a11y", "js"] },
    { cat: "tools", t: "W3C Markup Validator", u: "https://validator.w3.org/", d: "Find HTML mistakes automatically.", tags: ["html"] },
    { cat: "tools", t: "Chrome DevTools", u: "https://developer.chrome.com/docs/devtools", d: "Inspect, debug and profile pages right in your browser.", tags: ["html", "css", "js"] },
    { cat: "tools", t: "Lighthouse", u: "https://developer.chrome.com/docs/lighthouse/overview", d: "Audit performance, accessibility, SEO and best practices.", tags: ["a11y", "html"] },
    { cat: "tools", t: "Squoosh", u: "https://squoosh.app/", d: "Compress and convert images right in the browser.", tags: ["html"] },
    { cat: "tools", t: "WebAIM Contrast Checker", u: "https://webaim.org/resources/contrastchecker/", d: "Check text and background colours against WCAG contrast.", tags: ["a11y", "css"] },
    { cat: "tools", t: "Visual Studio Code", u: "https://code.visualstudio.com/", d: "The free code editor most web developers use.", tags: ["html", "css", "js"] },
    { cat: "tools", t: "Pro Git (free book)", u: "https://git-scm.com/book/en/v2", d: "Learn version control, the skill every team expects.", tags: ["js"] }
  ];
  const CATS = [["all", "Everything"], ["docs", "Docs & guides"], ["practice", "Practice & paths"], ["a11y", "Accessibility"], ["tools", "Tools"]];

  const SHEETS = {
    html: { label: "HTML", items: [["<!doctype html>", "Document type, first line of every page"], ["<h1>…</h1> to <h6>", "Headings (one h1 per page)"], ["<a href=\"url\">text</a>", "Link"], ["<img src=\"a.jpg\" alt=\"description\" width=\"600\" height=\"400\">", "Image with text alternative"], ["<ul><li>…</li></ul>", "Unordered list (ol = ordered)"], ["<label for=\"id\">…</label><input id=\"id\" name=\"x\">", "Labelled form control"], ["<header> <nav> <main> <article> <section> <aside> <footer>", "Semantic page landmarks"], ["<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">", "Mobile-friendly viewport"], ["<button type=\"button\">Click</button>", "Button (default type inside forms is submit)"], ["<table><caption>…</caption><tr><th scope=\"col\">…</th></tr></table>", "Accessible data table"]] },
    css: { label: "CSS", items: [["*, *::before, *::after { box-sizing: border-box; }", "Sane box sizing"], ["display: flex; justify-content: space-between; align-items: center; gap: 1rem;", "Flexbox row"], ["display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem;", "Responsive grid, no media queries"], ["margin: 0 auto; max-width: 65ch;", "Centred, readable column"], [":root { --accent: #425de5; } a { color: var(--accent); }", "Custom properties"], ["@media (min-width: 700px) { … }", "Mobile-first breakpoint"], ["position: sticky; top: 0;", "Sticky header"], ["transition: transform .2s ease;", "Smooth state change"], ["font-size: clamp(1.8rem, 4vw, 3rem);", "Fluid type"], [":focus-visible { outline: 3px solid #425de5; outline-offset: 3px; }", "Keyboard focus ring"]] },
    js: { label: "JavaScript", items: [["const x = 1; let y = 2;", "Variables (prefer const)"], ["const add = (a, b) => a + b;", "Arrow function"], ["arr.map(fn) / arr.filter(fn) / arr.reduce(fn, init)", "Transform / select / combine"], ["const { name, age } = person;", "Destructuring"], ["`Hi ${name}`", "Template literal"], ["document.querySelector('.card')", "Select an element"], ["el.addEventListener('click', handler)", "Listen for events"], ["el.classList.toggle('open')", "Toggle a class"], ["const res = await fetch(url); const data = await res.json();", "Fetch JSON (inside async function)"], ["localStorage.setItem('k', JSON.stringify(v))", "Save data in the browser"]] }
  };

  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  window.TWD_REFS = REFS;

  function init() {
    const grid = document.querySelector("#ref-grid"); if (!grid) return;
    const filters = document.querySelector("#ref-filters");
    const search = document.querySelector("#ref-search");
    const empty = document.querySelector("#ref-empty");
    let cat = "all";
    filters.innerHTML = CATS.map(([k, l], i) => `<button class="filter-button ${i === 0 ? "is-active" : ""}" type="button" data-cat="${k}" aria-pressed="${i === 0}">${l}</button>`).join("");
    const draw = () => {
      const q = search.value.trim().toLowerCase();
      const rows = REFS.filter((r) => (cat === "all" || r.cat === cat) && (!q || `${r.t} ${r.d} ${r.tags.join(" ")}`.toLowerCase().includes(q)));
      grid.innerHTML = rows.map((r) => `<a class="ref-card" href="${esc(r.u)}" target="_blank" rel="noopener noreferrer"><span class="ref-host">${esc(new URL(r.u).hostname.replace(/^www\./, ""))} ↗</span><h3>${esc(r.t)}</h3><p>${esc(r.d)}</p><span class="ref-tags">${r.tags.map((t) => `<i>${esc(t.toUpperCase())}</i>`).join("")}</span></a>`).join("");
      empty.hidden = rows.length > 0;
    };
    filters.addEventListener("click", (e) => { const b = e.target.closest("[data-cat]"); if (!b) return; cat = b.dataset.cat; filters.querySelectorAll("button").forEach((x) => { x.classList.toggle("is-active", x === b); x.setAttribute("aria-pressed", String(x === b)); }); draw(); });
    search.addEventListener("input", draw); draw();

    const tabs = document.querySelector("#sheet-tabs"), body = document.querySelector("#sheet-body");
    let current = "html";
    const drawSheet = () => {
      tabs.innerHTML = Object.entries(SHEETS).map(([k, s]) => `<button class="filter-button ${k === current ? "is-active" : ""}" role="tab" aria-selected="${k === current}" type="button" data-sheet="${k}">${s.label}</button>`).join("");
      body.innerHTML = SHEETS[current].items.map(([code, note], i) => `<div class="sheet-row"><code>${esc(code)}</code><span>${esc(note)}</span><button class="small-button" type="button" data-copy="${i}" aria-label="Copy snippet ${i + 1}">Copy</button></div>`).join("");
    };
    tabs.addEventListener("click", (e) => { const b = e.target.closest("[data-sheet]"); if (b) { current = b.dataset.sheet; drawSheet(); } });
    body.addEventListener("click", async (e) => { const b = e.target.closest("[data-copy]"); if (!b) return; try { await navigator.clipboard.writeText(SHEETS[current].items[Number(b.dataset.copy)][0]); b.textContent = "Copied ✓"; setTimeout(() => (b.textContent = "Copy"), 1200); } catch { /* clipboard unavailable */ } });
    drawSheet();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
