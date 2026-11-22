// Lesson enrichments: live editor, takeaways, common mistakes, references and a reading-progress bar.
// Loaded before app.js; app.js calls window.TWD_enhanceLesson(lesson, course, root) after rendering a lesson.
(function () {
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const SAFE_URL = /^https:\/\//;

  // Build the sandboxed document. The iframe has no allow-same-origin, so lesson code can never reach the site, cookies or Supabase session.
  function buildDocument(code, lang) {
    const bridge = `<script>(function(){var send=function(t,a){try{parent.postMessage({twd:1,type:t,text:Array.prototype.map.call(a,function(x){try{return typeof x==="object"?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(" ")},"*")}catch(e){}};["log","info","warn","error"].forEach(function(k){var o=console[k];console[k]=function(){send(k,arguments);o.apply(console,arguments)}});window.addEventListener("error",function(e){send("error",[e.message])});window.addEventListener("unhandledrejection",function(e){send("error",["Unhandled promise: "+(e.reason&&e.reason.message||e.reason)])})})();<\/script>`;
    const base = `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font:16px/1.5 system-ui,sans-serif;color:#17201d;margin:12px}</style>`;
    if (lang === "js") return `<!doctype html><html><head>${base}${bridge}</head><body><p style="color:#778;font:12px monospace">Output appears in the console panel below.</p><script>${code.replace(/<\/script/gi, "<\\/script")}<\/script></body></html>`;
    return `<!doctype html><html><head>${base}${bridge}</head><body>${code}</body></html>`;
  }

  function liveEditor(content) {
    const block = document.createElement("section");
    block.className = "lesson-block live-block";
    block.innerHTML = `<p class="eyebrow">TRY IT LIVE / EDIT THE CODE</p><h2>Change it. Break it. Run it<span class="hero-period">.</span></h2>
<div class="live-editor" data-lang="${esc(content.lang)}">
  <div class="live-toolbar"><span class="live-dot"></span><span class="live-dot"></span><span class="live-dot"></span><span class="live-title">${content.lang === "js" ? "script.js" : "index.html"}</span>
    <span class="live-actions"><button class="small-button" type="button" data-act="run">Run ▶</button><button class="small-button" type="button" data-act="copy">Copy</button><button class="small-button" type="button" data-act="reset">Reset</button></span></div>
  <div class="live-panes">
    <label class="visually-hidden" for="live-code">Editable example code</label>
    <textarea id="live-code" class="live-code" spellcheck="false" autocapitalize="off" autocomplete="off" rows="12"></textarea>
    <iframe class="live-preview" title="Live preview of your code" sandbox="allow-scripts" loading="lazy"></iframe>
  </div>
  <pre class="live-console" aria-live="polite" aria-label="Console output"><span class="live-console-hint">console ›</span></pre>
</div><p class="live-hint">Runs in an isolated sandbox. Shortcut: Ctrl/⌘ + Enter.</p>`;
    const root = block.querySelector(".live-editor");
    const area = block.querySelector("textarea");
    const frame = block.querySelector("iframe");
    const out = block.querySelector(".live-console");
    area.value = content.code;
    const log = (type, text) => { const line = document.createElement("span"); line.className = "live-line live-" + type; line.textContent = text + "\n"; out.append(line); out.scrollTop = out.scrollHeight; };
    const run = () => { out.innerHTML = '<span class="live-console-hint">console ›</span>\n'; frame.srcdoc = buildDocument(area.value, content.lang); };
    window.addEventListener("message", (e) => { if (e.source === frame.contentWindow && e.data && e.data.twd === 1) log(e.data.type, e.data.text); });
    let timer; area.addEventListener("input", () => { if (content.lang === "html") { clearTimeout(timer); timer = setTimeout(run, 500); } });
    area.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); run(); } });
    root.addEventListener("click", async (e) => {
      const act = e.target.closest("[data-act]")?.dataset.act;
      if (act === "run") run();
      if (act === "reset") { area.value = content.code; run(); }
      if (act === "copy") { try { await navigator.clipboard.writeText(area.value); e.target.textContent = "Copied ✓"; setTimeout(() => (e.target.textContent = "Copy"), 1400); } catch { area.select(); } }
    });
    run();
    return block;
  }

  function list(title, eyebrow, items, cls) {
    if (!items || !items.length) return "";
    return `<div class="insight ${cls}"><p class="eyebrow">${eyebrow}</p><h3>${title}</h3><ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></div>`;
  }

  function referencesBlock(content) {
    const refs = (content.refs || []).filter((r) => SAFE_URL.test(r.u));
    if (!refs.length) return "";
    return `<section class="lesson-block refs-block"><p class="eyebrow">GO DEEPER / REFERENCES</p><h2>Trusted sources to keep open<span class="hero-period">.</span></h2><ul class="ref-list">${refs.map((r) => `<li><a href="${esc(r.u)}" target="_blank" rel="noopener noreferrer"><span>${esc(r.t)}</span><span class="ref-host">${esc(new URL(r.u).hostname.replace(/^www\./, ""))} ↗</span></a></li>`).join("")}</ul><p class="live-hint">More in the <a class="text-link" href="/references/">reference library ↗</a></p></section>`;
  }

  function pathDots(lesson, course) {
    const order = (window.TWD_LESSONS || []).filter((l) => l.courseSlug === lesson.courseSlug);
    const at = order.findIndex((l) => l.slug === lesson.slug);
    const box = document.createElement("div");
    box.className = "lesson-progress-box path-box";
    box.innerHTML = `<p class="eyebrow">LESSON ${at + 1} OF ${order.length}</p><div class="path-dots" role="list" aria-label="Lessons in ${esc(course.title)}">${order.map((l, i) => `<a role="listitem" class="${i === at ? "is-here" : i < at ? "is-past" : ""}" href="/lessons/${encodeURIComponent(l.slug)}/" title="${esc(l.title)}" aria-label="${esc(l.title)}${i === at ? " (current)" : ""}"></a>`).join("")}</div>`;
    return box;
  }

  function progressBar() {
    if (document.querySelector(".read-progress")) return;
    const bar = document.createElement("div"); bar.className = "read-progress"; bar.setAttribute("aria-hidden", "true"); document.body.prepend(bar);
    const update = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`; };
    addEventListener("scroll", update, { passive: true }); update();
  }

  function codeBlock(content) {
    const block = document.createElement("section");
    block.className = "lesson-block live-block";
    block.innerHTML = `<p class="eyebrow">EXAMPLE / READ AND COPY</p><h2>Study the code<span class="hero-period">.</span></h2><pre class="code-static"><code>${esc(content.code)}</code></pre><p class="live-hint"><button class="button ghost" type="button" data-copy-code>Copy code</button> This example is read-only; try it in your own tool.</p>`;
    block.querySelector("[data-copy-code]").addEventListener("click", (e) => { try { navigator.clipboard.writeText(content.code); e.target.textContent = "Copied"; } catch (_) {} });
    return block;
  }
  const CHANNELS = [["freeCodeCamp", "freecodecamp"], ["Traversy Media", "TraversyMedia"], ["Kevin Powell", "KevinPowell"], ["Fireship", "Fireship"], ["Web Dev Simplified", "WebDevSimplified"], ["NetworkChuck", "NetworkChuck"], ["The Cyber Mentor", "TCMSecurityAcademy"], ["John Hammond", "_JohnHammond"]];
  function watchBlock(lesson, course) {
    const cat = course && course.category;
    const pick = cat === "cybersecurity" ? ["NetworkChuck", "The Cyber Mentor", "John Hammond", "freeCodeCamp"] : cat === "css" ? ["Kevin Powell", "freeCodeCamp", "Traversy Media"] : ["freeCodeCamp", "Traversy Media", "Web Dev Simplified", "Fireship"];
    const q = encodeURIComponent(`${lesson.title} tutorial`);
    const w3 = { css: "css", javascript: "js", sql: "sql", cybersecurity: "cybersecurity" }[cat] || "html";
    const chips = CHANNELS.filter(([n]) => pick.includes(n)).map(([n, h]) => `<a class="chip" href="https://www.youtube.com/@${h}/search?query=${q}" target="_blank" rel="noopener noreferrer">${esc(n)} ↗</a>`).join("");
    const block = document.createElement("section");
    block.className = "lesson-block watch-block";
    block.innerHTML = `<p class="eyebrow">WATCH AND LEARN / VIDEO</p><h2>See it explained<span class="hero-period">.</span></h2><p><a class="text-link" href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener noreferrer">Search YouTube for “${esc(lesson.title)}” ↗</a></p><div class="chip-row">${chips}</div><p class="live-hint">Also try the <a class="text-link" href="https://www.w3schools.com/${w3}/" target="_blank" rel="noopener noreferrer">W3Schools ${esc(w3.toUpperCase())} tutorial ↗</a> or <a class="text-link" href="/tutor/?lesson=${encodeURIComponent(lesson.slug)}">ask the AI tutor about this lesson</a>.</p>`;
    return block;
  }
  window.TWD_enhanceLesson = function (lesson, course, root) {
    const content = (window.TWD_CONTENT || {})[lesson.slug];
    if (!content || !root) return false;
    const column = root.querySelector(".lesson-content-column");
    const notes = root.querySelector(".teaching-block");
    if (!column || !notes) return false;
    notes.innerHTML = `<p class="eyebrow">LESSON NOTES / THE IDEA</p><h2>Here's the idea to carry forward<span class="hero-period">.</span></h2><p>${esc(content.concept)}</p><div class="insights">${list("Key takeaways", "REMEMBER", content.takeaways, "good")}${list("Common mistakes", "WATCH OUT", content.mistakes, "warn")}</div>`;
    const ed = content.lang === "text" ? codeBlock(content) : liveEditor(content);
    notes.after(ed);
    ed.after(watchBlock(lesson, course));
    const quiz = column.querySelector(".quiz-block");
    const refs = referencesBlock(content);
    if (quiz && refs) quiz.insertAdjacentHTML("beforebegin", refs);
    const aside = root.querySelector(".lesson-aside");
    if (aside) aside.querySelector(".lesson-progress-box")?.before(pathDots(lesson, course));
    const minutes = root.querySelector(".lesson-heading .eyebrow");
    if (minutes) minutes.insertAdjacentHTML("beforeend", ` / ${content.lang === "js" ? "RUNNABLE JS" : content.lang === "text" ? "CODE EXAMPLE" : "LIVE EXAMPLE"}`);
    progressBar();
    return true;
  };
})();
