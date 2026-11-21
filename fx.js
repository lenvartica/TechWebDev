// Visual polish: rotating headline, count-up stats, scroll reveal, card spotlight, topic marquee, library band, back-to-top.
// Everything degrades gracefully and respects prefers-reduced-motion.
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // 1. Rotating words under the hero title
  const rot = document.querySelector("#rotator");
  if (rot) {
    const words = ["HTML", "CSS", "JavaScript", "Cybersecurity", "Ethical hacking", "Linux", "Networking"];
    if (reduce) rot.textContent = words.slice(0, 3).join(" · ");
    else { let w = 0, i = 0, del = false; const tick = () => { const word = words[w]; rot.textContent = word.slice(0, i); if (!del && i === word.length) { del = true; return setTimeout(tick, 1400); } if (del && i === 0) { del = false; w = (w + 1) % words.length; } i += del ? -1 : 1; setTimeout(tick, del ? 38 : 80); }; tick(); }
  }

  // 2. Count-up numbers: <span data-count="72"> or data-count="lessons|courses"
  const live = () => ({ lessons: (window.TWD_LESSONS || []).length, courses: (window.TWD_COURSES || []).length });
  const counters = $$("[data-count]");
  if (counters.length) {
    const run = (el) => { const raw = el.dataset.count; const to = /^\d+$/.test(raw) ? Number(raw) : live()[raw] || 0; if (reduce) { el.textContent = to; return; } const t0 = performance.now(); const step = (t) => { const k = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: 0.4 });
    counters.forEach((c) => io.observe(c));
  }

  // 3. Scroll reveal
  const targets = $$(".lesson-section, .quick-stats, .section-heading, .page-intro, .sheets, .fx-band, .path-card, .feature-band, .site-footer");
  if (!reduce && "IntersectionObserver" in window) {
    targets.forEach((t) => t.classList.add("reveal"));
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { threshold: 0.08 });
    targets.forEach((t) => io.observe(t));
  }

  // 4. Spotlight hover on cards
  document.addEventListener("pointermove", (e) => { const c = e.target.closest && e.target.closest(".course-card, .lib-card, .ref-card, .path-card, .lesson-card"); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px"); }, { passive: true });

  // 5. Hero image tilt
  const art = document.querySelector(".hero-art");
  if (art && !reduce) { art.addEventListener("pointermove", (e) => { const r = art.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; art.style.setProperty("--tx", (x * -14).toFixed(1) + "px"); art.style.setProperty("--ty", (y * -14).toFixed(1) + "px"); }); }

  // 6. Home page: topic marquee + free library band
  const main = document.querySelector('main#home');
  if (main) {
    const stats = main.querySelector(".quick-stats");
    const topics = ["HTML", "CSS", "JavaScript", "Cybersecurity", "Ethical hacking", "Networking", "Linux", "Accessibility", "Git", "APIs", "Responsive design", "Forms", "Free PDFs"];
    const marquee = document.createElement("div"); marquee.className = "marquee"; marquee.setAttribute("aria-hidden", "true");
    marquee.innerHTML = `<div class="marquee-track">${[...topics, ...topics].map((t) => `<span>${t}</span>`).join("")}</div>`;
    if (stats) stats.after(marquee);
    const band = document.createElement("section"); band.className = "fx-band"; band.setAttribute("aria-labelledby", "band-title");
    band.innerHTML = `<div class="fx-band-copy"><p class="eyebrow">NEW / FREE FOR EVERYONE</p><h2 id="band-title">A growing library of PDF courses<span class="hero-period">.</span></h2><p>Cybersecurity, ethical hacking, networking, Linux and more, uploaded by real people. Read online or download. No account needed.</p><div class="fx-band-actions"><a class="button button-lime" href="/library/">Open the free library ↗</a><a class="text-link" href="/references/">Browse references and cheat sheets ↗</a></div></div><div class="fx-band-art" aria-hidden="true"><span>PDF</span><span>HACK</span><span>SEC</span><span>NET</span></div>`;
    main.append(band);
  }

  // 7. Back to top
  const top = document.createElement("button"); top.type = "button"; top.className = "to-top"; top.setAttribute("aria-label", "Back to top"); top.textContent = "↑";
  top.onclick = () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); document.body.append(top);
  addEventListener("scroll", () => top.classList.toggle("show", scrollY > 700), { passive: true });
})();
