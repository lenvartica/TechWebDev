// Gamification: XP, levels, daily streaks and badges. Local-first (works for guests), merged with saved lesson progress when signed in.
(function () {
  const KEY = "twd-journey-v1";
  const LEVELS = [["Seedling", 0], ["Explorer", 100], ["Builder", 300], ["Maker", 600], ["Architect", 1000], ["Master", 1600], ["Legend", 2500]];
  const icon = (n, c, s) => (window.TWD_ICONS ? window.TWD_ICONS.svg(n, c, s) : "");
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const today = () => new Date().toLocaleDateString("en-CA");
  const dayKey = (d) => new Date(d).toLocaleDateString("en-CA");
  let state = { days: {}, done: {} }, remote = { done: {} };
  try { state = { days: {}, done: {}, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { /* private mode */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ } };

  const allDone = () => ({ ...state.done, ...remote.done });
  const lessons = () => window.TWD_LESSONS || [];
  const activeDays = () => { const set = new Set(Object.keys(state.days)); Object.values(remote.done).forEach((d) => d.at && set.add(dayKey(d.at))); Object.values(state.done).forEach((d) => d.at && set.add(dayKey(d.at))); return set; };

  function streaks() {
    const days = activeDays(); let cur = 0; const d = new Date();
    if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1); // a streak stays alive until the end of today
    while (days.has(dayKey(d))) { cur++; d.setDate(d.getDate() - 1); }
    const sorted = [...days].sort(); let best = 0, run = 0, prev = null;
    for (const k of sorted) { const t = Date.parse(k + "T00:00:00"); run = prev !== null && Math.round((t - prev) / 86400000) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = t; }
    return { current: cur, best, activeToday: days.has(today()) };
  }
  function stats() {
    const done = allDone(), slugs = Object.keys(done), s = streaks();
    const perfect = slugs.filter((k) => done[k].score === 100).length;
    const xp = slugs.length * 25 + perfect * 10 + activeDays().size * 5;
    let li = 0; LEVELS.forEach(([, min], i) => { if (xp >= min) li = i; });
    const next = LEVELS[li + 1]; const base = LEVELS[li][1];
    return { done, slugs, xp, perfect, level: li + 1, levelName: LEVELS[li][0], next, pct: next ? Math.round(((xp - base) / (next[1] - base)) * 100) : 100, ...s };
  }
  const courseDone = (st, test) => { const by = {}; lessons().forEach((l) => { if (test(l)) { (by[l.courseSlug] = by[l.courseSlug] || []).push(l.slug); } }); return Object.values(by).some((arr) => arr.length && arr.every((x) => st.done[x])); };
  const inCat = (st, re) => st.slugs.filter((k) => re.test(k)).length;
  const BADGES = [
    ["First steps", "Complete your first lesson", "rocket", (st) => st.slugs.length >= 1],
    ["On fire", "Reach a 3-day streak", "flame", (st) => st.best >= 3],
    ["Week warrior", "Reach a 7-day streak", "calendar", (st) => st.best >= 7],
    ["Unstoppable", "Reach a 30-day streak", "bolt", (st) => st.best >= 30],
    ["Ten down", "Complete 10 lessons", "book", (st) => st.slugs.length >= 10],
    ["Quarter century", "Complete 25 lessons", "medal", (st) => st.slugs.length >= 25],
    ["Perfectionist", "Score 100% on a quiz", "star", (st) => st.perfect >= 1],
    ["Web builder", "Complete 5 CSS or JS lessons", "code", (st) => inCat(st, /^(css|js)-/) >= 5],
    ["Defender", "Complete 3 security lessons", "shield", (st) => inCat(st, /^(sec|cyber)-/) >= 3],
    ["Data diver", "Complete 3 SQL lessons", "db", (st) => inCat(st, /^sql-/) >= 3],
    ["Course finisher", "Finish every lesson in a course", "trophy", (st) => courseDone(st, () => true)],
    ["Legend", "Reach level 7", "crown", (st) => st.level >= 7]
  ];
  const hex = (n) => `<svg class="lvl-hex" width="54" height="60" viewBox="0 0 54 60" aria-hidden="true"><path d="M27 2l23 13v30L27 58 4 45V15L27 2z" fill="#17201d" stroke="#d8fa66" stroke-width="3"/><text x="27" y="38" text-anchor="middle" font-size="24" font-weight="700" fill="#d8fa66" font-family="DM Mono, monospace">${n}</text></svg>`;

  function panelHtml(st) {
    const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return { on: activeDays().has(dayKey(d)), label: d.toLocaleDateString(undefined, { weekday: "narrow" }), now: i === 6 }; });
    return `<div class="jp-head">${hex(st.level)}<div><p class="jp-eyebrow">LEVEL ${st.level}</p><h3>${esc(st.levelName)}</h3><p class="jp-sub">${st.xp} XP${st.next ? ` · ${st.next[1] - st.xp} to ${esc(st.next[0])}` : " · max level"}</p></div></div>
<div class="jp-bar" role="progressbar" aria-valuenow="${st.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Progress to next level"><i style="width:${st.pct}%"></i></div>
<div class="jp-streak"><div class="jp-flame ${st.current ? "on" : ""}">${icon("flame", "", 34)}<strong>${st.current}</strong></div><div><p class="jp-line"><b>${st.current}-day streak</b>${st.activeToday ? " · done for today ✓" : st.current ? " · learn today to keep it" : " · start one today"}</p><p class="jp-sub">Best: ${st.best} days · ${st.slugs.length} lessons complete</p></div></div>
<div class="jp-week" aria-label="Last 7 days">${week.map((d) => `<span class="${d.on ? "on" : ""} ${d.now ? "now" : ""}"><i>${d.on ? icon("check", "", 14) : ""}</i>${esc(d.label)}</span>`).join("")}</div>
<h4 class="jp-h">Badges <small>${BADGES.filter((b) => b[3](st)).length}/${BADGES.length}</small></h4>
<ul class="jp-badges">${BADGES.map(([n, d, ic, test]) => { const on = test(st); return `<li class="${on ? "on" : ""}" title="${esc(d)}"><span>${icon(on ? ic : "lock", "", 22)}</span><b>${esc(n)}</b><small>${esc(d)}</small></li>`; }).join("")}</ul>
<a class="button button-lime jp-cta" href="/courses/">Continue learning ↗</a>`;
  }

  function mount() {
    const header = document.querySelector(".app-header"); if (!header || header.querySelector(".journey-chip")) return;
    const st = stats(); const cta = header.querySelector(".header-cta");
    const chip = document.createElement("button"); chip.type = "button"; chip.className = "journey-chip"; chip.setAttribute("aria-haspopup", "dialog"); chip.setAttribute("aria-expanded", "false");
    chip.innerHTML = `<span class="jc-flame ${st.current ? "on" : ""}">${icon("flame", "", 18)}<b>${st.current}</b></span><span class="jc-lvl">Lv ${st.level}</span>`;
    chip.setAttribute("aria-label", `${st.current} day streak, level ${st.level}. Open your journey.`);
    const panel = document.createElement("div"); panel.className = "journey-panel"; panel.id = "journey-panel"; panel.hidden = true; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Your learning journey");
    const render = () => { panel.innerHTML = panelHtml(stats()); };
    chip.addEventListener("click", (e) => { e.stopPropagation(); const open = panel.hidden; if (open) render(); panel.hidden = !open; chip.setAttribute("aria-expanded", String(open)); });
    document.addEventListener("click", (e) => { if (!panel.hidden && !panel.contains(e.target) && e.target !== chip) { panel.hidden = true; chip.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) { panel.hidden = true; chip.setAttribute("aria-expanded", "false"); chip.focus(); } });
    cta ? cta.before(chip) : header.append(chip); header.append(panel);
  }
  function mountAccount() {
    if (document.body.dataset.page !== "account" || document.body.classList.contains("lp-active")) return; const main = document.querySelector("main"); if (!main || document.querySelector("#journey-card")) return;
    const sec = document.createElement("section"); sec.id = "journey-card"; sec.className = "journey-card"; sec.innerHTML = `<p class="eyebrow">YOUR JOURNEY</p><h2>Level, streak and badges<span class="hero-period">.</span></h2><div class="jp-inline">${panelHtml(stats())}</div>`; main.prepend(sec);
  }
  function refresh() { document.querySelectorAll(".journey-chip, .journey-panel").forEach((n) => n.remove()); mount(); const c = document.querySelector("#journey-card .jp-inline"); if (c) c.innerHTML = panelHtml(stats()); }

  async function init(db, session) {
    remote = { done: {} };
    if (db && session) {
      try { const { data } = await db.from("lesson_progress").select("lesson_slug,best_score,completed_at").eq("user_id", session.user.id).eq("completed", true); (data || []).forEach((r) => { remote.done[r.lesson_slug] = { score: r.best_score, at: r.completed_at }; }); } catch { /* offline: local data still works */ }
    }
    if (document.body.dataset.page === "lesson") touch();
    refresh(); mountAccount();
  }
  function touch() { const k = today(); if (!state.days[k]) { state.days[k] = 1; save(); } }
  function record(slug, score) {
    const before = stats(); touch(); state.done[slug] = { score: score ?? state.done[slug]?.score ?? 70, at: new Date().toISOString() }; save();
    const after = stats(); refresh();
    const gained = after.xp - before.xp;
    if (typeof showToast === "function") showToast(after.level > before.level ? `Level up! You are now ${after.levelName} (level ${after.level}). +${gained} XP` : `+${gained} XP · ${after.current}-day streak 🔥`, "success");
  }
  window.TWD_progress = { init, mount: () => mount(), record, stats, touch, LEVELS, BADGES };
})();
