// Playground upgrades: editor tabs, templates, auto-run, device preview, console, download, fullscreen and shortcuts.
// Works on top of initPlayground() in app.js (which owns saving/sync and renders the sandboxed iframe).
(function () {
  const T = {
    card: { html: '<main class="card">\n  <img class="avatar" alt="" src="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 80 80\'%3E%3Ccircle cx=\'40\' cy=\'40\' r=\'40\' fill=\'%23d8fa66\'/%3E%3Ctext x=\'40\' y=\'52\' font-size=\'34\' text-anchor=\'middle\' fill=\'%2317201d\'%3EA%3C/text%3E%3C/svg%3E">\n  <h1>Amina Otieno</h1>\n  <p>Front-end developer · Nairobi</p>\n  <a href="#">Say hello</a>\n</main>', css: 'body{display:grid;place-items:center;min-height:100vh;margin:0;background:#17201d;font-family:system-ui,sans-serif}\n.card{width:280px;padding:28px;text-align:center;background:#fafaf6;border-radius:20px;box-shadow:0 20px 50px -20px #000}\n.avatar{width:80px;height:80px}\nh1{margin:12px 0 4px;font-size:22px}\np{margin:0 0 18px;color:#6b7269}\na{display:inline-block;padding:10px 20px;border-radius:99px;background:#d8fa66;color:#17201d;text-decoration:none;font-weight:600;transition:transform .2s}\na:hover{transform:translateY(-3px)}', js: '' },
    hero: { html: '<section class="hero">\n  <p class="eyebrow">NEW</p>\n  <h1>Build something people love.</h1>\n  <p>Short lessons. Real projects. Free to start.</p>\n  <a href="#">Get started</a>\n</section>', css: 'body{margin:0;font-family:system-ui,sans-serif}\n.hero{min-height:100vh;display:grid;align-content:center;justify-items:start;gap:14px;padding:0 8vw;color:#fff;background:radial-gradient(circle at 80% 20%,#d8fa6655,transparent 40%),linear-gradient(135deg,#17201d,#2a3b8f)}\n.eyebrow{margin:0;letter-spacing:.15em;font-size:12px;color:#d8fa66}\nh1{margin:0;font-size:clamp(34px,7vw,64px);line-height:1.02;max-width:12ch}\np{margin:0;color:#cfd7ea}\na{padding:12px 24px;border-radius:10px;background:#d8fa66;color:#17201d;font-weight:700;text-decoration:none}', js: '' },
    gallery: { html: '<div class="gallery">\n  <div>1</div><div>2</div><div>3</div><div>4</div><div>5</div><div>6</div>\n</div>', css: 'body{margin:0;padding:20px;font-family:system-ui}\n.gallery{display:flex;flex-wrap:wrap;gap:14px}\n.gallery div{flex:1 1 120px;aspect-ratio:1;display:grid;place-items:center;border-radius:16px;font-size:28px;font-weight:700;color:#fff;background:#425de5}\n.gallery div:nth-child(even){background:#17201d;color:#d8fa66}\n.gallery div:hover{transform:rotate(-3deg) scale(1.05);transition:.2s}', js: '' },
    counter: { html: '<main>\n  <h1 id="n">0</h1>\n  <button id="minus">−</button>\n  <button id="plus">+</button>\n  <p id="msg"></p>\n</main>', css: 'body{font-family:system-ui;text-align:center;padding:3rem}\nh1{font-size:5rem;margin:0}\nbutton{width:56px;height:56px;margin:8px;border:0;border-radius:50%;background:#d8fa66;font-size:28px;cursor:pointer}\nbutton:hover{background:#17201d;color:#d8fa66}', js: 'let n = 0;\nconst out = document.querySelector("#n"), msg = document.querySelector("#msg");\nfunction update(){\n  out.textContent = n;\n  msg.textContent = n >= 10 ? "Wow, double digits!" : "";\n  console.log("count is", n);\n}\ndocument.querySelector("#plus").onclick = () => { n++; update(); };\ndocument.querySelector("#minus").onclick = () => { n--; update(); };' },
    dark: { html: '<main>\n  <h1>Dark mode</h1>\n  <p>Toggle the theme with the button.</p>\n  <button id="t">Toggle theme</button>\n</main>', css: ':root{--bg:#f3f3ed;--fg:#17201d}\n.dark{--bg:#17201d;--fg:#f3f3ed}\nbody{background:var(--bg);color:var(--fg);font-family:system-ui;padding:3rem;transition:.3s}\nbutton{padding:10px 18px;border-radius:10px;border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer}', js: 'document.querySelector("#t").addEventListener("click", () => {\n  const on = document.body.classList.toggle("dark");\n  console.log("dark mode:", on);\n});' },
    form: { html: '<form>\n  <h1>Join the newsletter</h1>\n  <label for="e">Email</label>\n  <input id="e" type="email" required placeholder="you@example.com">\n  <button>Subscribe</button>\n  <p id="ok" role="status"></p>\n</form>', css: 'body{display:grid;place-items:center;min-height:100vh;margin:0;background:#f3f3ed;font-family:system-ui}\nform{display:grid;gap:10px;width:300px;padding:24px;background:#fff;border-radius:16px;box-shadow:0 14px 40px -24px #0006}\nh1{margin:0 0 6px;font-size:20px}\ninput{padding:10px;border:1px solid #cfd3c8;border-radius:10px}\ninput:focus{outline:3px solid #425de5}\nbutton{padding:10px;border:0;border-radius:10px;background:#17201d;color:#d8fa66;font-weight:700;cursor:pointer}', js: 'document.querySelector("form").addEventListener("submit", (e) => {\n  e.preventDefault();\n  document.querySelector("#ok").textContent = "Thanks! We will email " + document.querySelector("#e").value;\n});' }
  };
  function init() {
    const $ = (s) => document.querySelector(s); const html = $("#editor-html"); if (!html) return;
    const css = $("#editor-css"), js = $("#editor-js"), run = $("#run-code"), frame = $("#code-preview"), log = $("#pg-log"), count = $("#pg-count");
    const tabs = [...document.querySelectorAll(".pg-tab")], editors = [html, css, js];
    const select = (i, focus) => { tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; document.getElementById(t.getAttribute("aria-controls")).hidden = k !== i; }); counter(); if (focus) editors[i].focus(); };
    const cur = () => editors[tabs.findIndex((t) => t.getAttribute("aria-selected") === "true")];
    const counter = () => { const e = cur(); const lines = e.value.split("\n").length; count.textContent = `${lines} lines · ${e.value.length} chars`; };
    tabs.forEach((t, i) => { t.addEventListener("click", () => select(i)); t.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") select((i + 1) % 3, true); if (e.key === "ArrowLeft") select((i + 2) % 3, true); }); });
    select(0);

    // Auto-run (debounced) + shortcuts + Tab inserts two spaces
    const auto = $("#pg-auto"); let timer; let escaped = false;
    editors.forEach((e) => {
      e.addEventListener("input", () => { counter(); if (auto.checked) { clearTimeout(timer); timer = setTimeout(() => run.click(), 700); } });
      e.addEventListener("keydown", (ev) => {
        if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") { ev.preventDefault(); run.click(); return; }
        if (ev.key === "Escape") { escaped = true; return; }
        if (ev.key === "Tab" && !ev.shiftKey && !escaped) { ev.preventDefault(); const s = e.selectionStart; e.setRangeText("  ", s, e.selectionEnd, "end"); e.dispatchEvent(new Event("input")); return; }
        escaped = false;
      });
    });
    try { auto.checked = localStorage.getItem("pg-auto") !== "0"; } catch {}
    auto.addEventListener("change", () => { try { localStorage.setItem("pg-auto", auto.checked ? "1" : "0"); } catch {} });

    // Templates
    $("#pg-template").addEventListener("change", (e) => { if (!e.target.value) { $("#reset-code").click(); return; } const t = T[e.target.value]; if (!t) return; if (confirm("Replace your current code with this template?")) { html.value = t.html; css.value = t.css; js.value = t.js; counter(); run.click(); } else e.target.value = ""; });

    // Console
    const clear = () => { log.textContent = ""; };
    $("#pg-clear").addEventListener("click", clear);
    run.addEventListener("click", clear);
    window.addEventListener("message", (e) => { if (e.source !== frame.contentWindow || !e.data || e.data.twd !== 1) return; const line = document.createElement("span"); line.className = "pg-line pg-" + e.data.type; line.textContent = "› " + e.data.text + "\n"; log.append(line); log.scrollTop = log.scrollHeight; });

    // Device preview
    const stage = document.querySelector(".pg-stage");
    document.querySelectorAll(".pg-dev").forEach((b) => b.addEventListener("click", () => { document.querySelectorAll(".pg-dev").forEach((x) => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", String(x === b)); }); frame.style.width = b.dataset.w; stage.classList.toggle("is-device", b.dataset.w !== "100%"); }));

    // Download and fullscreen
    $("#pg-download").addEventListener("click", () => { const doc = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>My TechsWebDev project</title>\n<style>\n${css.value}\n</style>\n</head>\n<body>\n${html.value}\n<script>\n${js.value}\n<\/script>\n</body>\n</html>\n`; const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([doc], { type: "text/html" })); a.download = "my-project.html"; a.click(); URL.revokeObjectURL(a.href); });
    const shell = document.querySelector(".playground-shell"), full = $("#pg-full");
    full.addEventListener("click", () => { const on = shell.classList.toggle("is-full"); full.setAttribute("aria-pressed", String(on)); full.textContent = on ? "Close" : "Expand"; document.body.style.overflow = on ? "hidden" : ""; });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && shell.classList.contains("is-full")) full.click(); });
    new MutationObserver(counter).observe(html, { attributes: true });
    setTimeout(counter, 400);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
