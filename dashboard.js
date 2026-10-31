// Student dashboard. All numbers come from the server-side my_dashboard() function (real data only).
window.renderDashboard = async function renderDashboard(root, db) {
  const { data, error } = await db.rpc("my_dashboard");
  const section = document.createElement("section");
  section.className = "student-dashboard";
  section.setAttribute("aria-label", "Learning dashboard");
  section.style.cssText = "margin:2rem 0;display:grid;gap:1.5rem";
  const text = (tag, value, css) => { const e = document.createElement(tag); e.textContent = value; if (css) e.style.cssText = css; return e; };
  section.append(text("h3", "Your learning dashboard"));
  if (error || !data) { section.append(text("p", "The dashboard could not be loaded right now.")); root.append(section); return; }
  const stats = document.createElement("div");
  stats.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1rem";
  [["Lessons completed", data.lessons_completed], ["XP", data.xp], [`Level ${data.level}`, `${data.xp_into_level}/${data.xp_per_level} XP`], ["Current streak", `${data.streak_current} day${data.streak_current === 1 ? "" : "s"}`], ["Longest streak", `${data.streak_longest} day${data.streak_longest === 1 ? "" : "s"}`], ["Average quiz score", `${data.average_best_score}%`], ["Certificates", data.certificates]]
    .forEach(([label, value]) => { const c = document.createElement("div"); c.style.cssText = "border:1px solid #d6d6cc;border-radius:12px;padding:1rem;background:#fff"; c.append(text("div", String(value), "font-size:1.6rem;font-weight:700"), text("div", label, "font-size:.85rem;color:#555")); stats.append(c); });
  section.append(stats);

  // Activity calendar: last 84 days (Nairobi dates), lessons completed per day.
  const counts = new Map((data.daily || []).map((d) => [d.date, d.count]));
  const cal = document.createElement("div");
  cal.setAttribute("role", "img");
  cal.setAttribute("aria-label", `Learning activity over the last 12 weeks: ${(data.daily || []).reduce((n, d) => n + d.count, 0)} lessons completed.`);
  cal.style.cssText = "display:grid;grid-template-rows:repeat(7,14px);grid-auto-flow:column;gap:3px;overflow-x:auto;padding:4px 0";
  const todayNairobi = new Date(new Date().toLocaleString("en-US", { timeZone: "Africa/Nairobi" }));
  for (let i = 83; i >= 0; i--) {
    const d = new Date(todayNairobi); d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const n = counts.get(key) || 0;
    const cell = document.createElement("span");
    cell.title = `${key}: ${n} lesson${n === 1 ? "" : "s"}`;
    cell.style.cssText = `width:14px;height:14px;border-radius:3px;background:${n === 0 ? "#e8e8df" : n === 1 ? "#b9dd4c" : "#6d9a14"}`;
    cal.append(cell);
  }
  const calWrap = document.createElement("div"); calWrap.append(text("h4", "Activity (last 12 weeks)"), cal); section.append(calWrap);

  // Course completion (SVG-free progress bars with real values).
  const courses = document.createElement("div"); courses.append(text("h4", "Course completion"));
  (data.courses || []).forEach((c) => {
    const pct = c.total ? Math.round((c.completed / c.total) * 100) : 0;
    const row = document.createElement("div"); row.style.cssText = "margin:.5rem 0";
    row.append(text("div", `${c.title}: ${c.completed}/${c.total} lessons (${pct}%)`, "font-size:.9rem"));
    const track = document.createElement("div"); track.style.cssText = "height:10px;border-radius:6px;background:#e8e8df;overflow:hidden";
    track.setAttribute("role", "progressbar"); track.setAttribute("aria-valuenow", String(pct)); track.setAttribute("aria-valuemin", "0"); track.setAttribute("aria-valuemax", "100"); track.setAttribute("aria-label", `${c.title} completion`);
    const fill = document.createElement("div"); fill.style.cssText = `height:100%;width:${pct}%;background:#6d9a14`; track.append(fill); row.append(track); courses.append(row);
  });
  section.append(courses, text("p", `Streaks use Africa/Nairobi calendar days and count days you complete at least one lesson. XP is awarded once per lesson (100 XP).`, "font-size:.8rem;color:#555"));
  root.append(section);
};
