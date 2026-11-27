// My Account hub: tabs for overview, profile, courses and plan, certificates, invites, notifications, feedback and settings.
// All user-supplied text is inserted with textContent, never innerHTML.
window.TWD_accountHub = async function accountHub(root, ctx) {
  const { db, session, lessons, showToast } = ctx;
  const el = (tag, attrs, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(attrs || {})) { if (k === "text") n.textContent = v; else if (k.startsWith("on")) n.addEventListener(k.slice(2), v); else if (v !== undefined && v !== false) n.setAttribute(k, v === true ? "" : v); } kids.flat().forEach((c) => c !== null && c !== undefined && n.append(c)); return n; };
  const fmt = (d) => { try { return new Date(d).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }); } catch (_) { return ""; } };
  const safeErr = (e) => (e && e.message) || "Something went wrong. Please try again.";
  const uid = session.user.id;
  const courses = window.TWD_COURSES || [];

  const [prof, prog, certs, sets, fb] = await Promise.all([
    db.from("profiles").select("display_name,is_pro,invite_points,invite_code").eq("id", uid).maybeSingle(),
    db.from("lesson_progress").select("lesson_slug,best_score,completed").eq("user_id", uid),
    db.from("certificates").select("id,course_title,issued_at").eq("user_id", uid).order("issued_at", { ascending: false }),
    db.from("user_settings").select("*").eq("user_id", uid).maybeSingle(),
    db.from("feedback").select("id,kind,rating,message,status,created_at").eq("user_id", uid).order("created_at", { ascending: false }).limit(20)
  ]);
  const profile = prof.data || {}; const progress = prog.data || []; const certificates = certs.data || []; let settings = sets.data || { email_updates: true, notify_new_courses: true, notify_streak: true }; const feedback = fb.data || [];
  const done = new Set(progress.filter((p) => p.completed).map((p) => p.lesson_slug));
  const meta = session.user.user_metadata || {};
  let name = profile.display_name || meta.display_name || meta.full_name || meta.name || session.user.email;
  const code = profile.invite_code || "";
  const inviteLink = code ? `${location.origin}/i/${code}` : `${location.origin}/invite=${uid}`;
  const points = Number(profile.invite_points || 0);
  const pct = lessons.length ? Math.round((done.size / lessons.length) * 100) : 0;

  const status = el("p", { class: "form-status", role: "status", "aria-live": "polite" });
  const say = (m, bad) => { status.textContent = m; status.dataset.tone = bad ? "error" : "ok"; if (showToast) showToast(m, bad ? "error" : "success"); };
  const copy = async (text, label) => { try { await navigator.clipboard.writeText(text); say(`${label} copied.`); } catch (_) { say("Copy failed. Select and copy it manually.", true); } };
  const card = (title, ...kids) => el("section", { class: "acc-card" }, el("h3", { text: title }), ...kids);
  const stat = (n, label) => el("div", {}, el("strong", { text: String(n) }), el("span", { text: label }));
  const toggle = (label, key, help) => { const box = el("input", { type: "checkbox", ...(settings[key] ? { checked: "" } : {}) }); box.checked = !!settings[key];
    box.addEventListener("change", async () => { const next = { ...settings, [key]: box.checked }; const { error } = await db.from("user_settings").upsert({ user_id: uid, email_updates: next.email_updates, notify_new_courses: next.notify_new_courses, notify_streak: next.notify_streak, updated_at: new Date().toISOString() }); if (error) { box.checked = !box.checked; say(safeErr(error), true); } else { settings = next; say("Saved."); } });
    return el("label", { class: "acc-toggle" }, box, el("span", {}, el("strong", { text: label }), el("small", { text: help }))); };

  const tabs = {};
  tabs.overview = () => {
    const wrap = el("div", {}, el("div", { class: "account-stats" }, stat(done.size, "LESSONS PASSED"), stat(`${pct}%`, "OVERALL PROGRESS"), stat(certificates.length, "CERTIFICATES")),
      el("div", { class: "account-links" }, el("a", { href: "/courses/", text: "Keep learning ↗" }), el("a", { href: "/library/", text: "Free PDF library ↗" }), el("a", { href: "/playground/", text: "Playground ↗" }), el("a", { href: "/tutor/", text: "AI tutor ↗" })));
    if (window.renderDashboard) window.renderDashboard(wrap, db);
    return wrap;
  };
  tabs.profile = () => {
    const input = el("input", { value: name, maxlength: "60", "aria-label": "Display name" });
    return el("div", {}, card("Your profile", el("label", { text: "Display name (printed on your certificates)" }), input,
      el("p", {}, el("button", { class: "button", type: "button", onclick: async () => { const { data, error } = await db.rpc("update_my_profile", { p_display_name: input.value }); if (error) return say(safeErr(error), true); name = data; document.querySelector(".acc-name").textContent = name; say("Name updated."); } }, "Save name")),
      el("p", {}, el("strong", { text: "Email: " }), session.user.email), el("p", { class: "acc-muted", text: `Member since ${fmt(session.user.created_at)}` })),
      card("Security", el("p", { text: "Change your password with a reset link sent to your email." }), el("button", { class: "button ghost", type: "button", onclick: async () => { const { error } = await db.auth.resetPasswordForEmail(session.user.email, { redirectTo: `${location.origin}/login/` }); say(error ? safeErr(error) : "Reset link sent. Check your email.", !!error); } }, "Send password reset link"),
        el("p", {}, el("button", { class: "small-button", type: "button", onclick: async () => { await db.auth.signOut(); location.href = "/"; } }, "Sign out"))));
  };
  tabs.courses = () => {
    const free = courses.filter((c) => c.category !== "professional"), pro = courses.filter((c) => c.category === "professional");
    const row = (c) => { const total = (c.lessons || []).length, d = (c.lessons || []).filter((l) => done.has(l.slug)).length; const next = (c.lessons || []).find((l) => !done.has(l.slug)) || (c.lessons || [])[0];
      return el("div", { class: "acc-course" }, el("div", {}, el("strong", { text: c.title }), el("small", { text: `${d}/${total} lessons · ${c.level || "All levels"}` }), el("div", { class: "acc-bar" }, el("i", { style: `width:${total ? Math.round(d / total * 100) : 0}%` }))), next ? el("a", { class: "small-button", href: `/lessons/${next.slug}/`, text: d ? (d === total ? "Review" : "Continue") : "Start" }) : null); };
    return el("div", {}, card("Your plan", el("p", {}, el("strong", { text: profile.is_pro ? "Pro member" : "Free learner" }), profile.is_pro ? " — every lesson is unlocked." : " — all free courses are open to read. Pro lessons unlock with Pro or invite points."),
      profile.is_pro ? null : el("p", {}, el("a", { class: "button", href: "/pro/", text: "See Pro ↗" }), " ", el("button", { class: "button ghost", type: "button", onclick: async () => { const { error } = await db.rpc("submit_feedback", { p_kind: "pro_request", p_message: `Pro access request from ${session.user.email}`, p_rating: null }); say(error ? safeErr(error) : "Request sent. Checkout is not live yet, so we will contact you by email.", !!error); } }, "Request Pro access")),
      profile.is_pro ? null : el("p", { class: "acc-muted", text: "Online checkout is not active yet. No payment details are collected here." })),
      card("Free to read", ...free.map(row)), pro.length ? card("Pro courses", ...pro.map(row)) : null);
  };
  tabs.certificates = () => card("Certificates", certificates.length ? el("div", { class: "acc-list" }, certificates.map((c) => el("div", { class: "acc-row" }, el("div", {}, el("strong", { text: c.course_title }), el("small", { text: `Issued ${fmt(c.issued_at)}` })), el("a", { class: "small-button", href: `/certificates/`, text: "Open" })))) : el("p", { text: "Finish all lessons in a course with 70% or more on each quiz to earn a certificate." }), el("p", {}, el("a", { class: "button ghost", href: "/certificates/", text: "All certificates ↗" })));
  tabs.invite = () => {
    const msg = encodeURIComponent(`Learn web development, cybersecurity and SQL free on TechsWebDev: ${inviteLink}`);
    return card("Invite friends, earn Pro lessons", el("p", { text: "Share your short code. You earn 100 points for each friend who joins and confirms their email. Every 100 points unlocks another Pro lesson." }),
      el("div", { class: "acc-code" }, el("small", { text: "YOUR INVITE CODE" }), el("strong", { text: code || "Run the latest SQL to get your code" })),
      el("input", { class: "invite-link", value: inviteLink, readonly: true, "aria-label": "Your invite link" }),
      el("p", {}, el("button", { class: "button", type: "button", onclick: () => copy(inviteLink, "Invite link") }, "Copy link"), " ", code ? el("button", { class: "button ghost", type: "button", onclick: () => copy(code, "Code") }, "Copy code") : null, " ", el("a", { class: "button ghost", href: `https://wa.me/?text=${msg}`, target: "_blank", rel: "noopener noreferrer", text: "WhatsApp ↗" }), " ", el("a", { class: "button ghost", href: `https://twitter.com/intent/tweet?text=${msg}`, target: "_blank", rel: "noopener noreferrer", text: "Post on X ↗" })),
      el("p", { class: "acc-muted", text: `${points} points · ${Math.floor(points / 100)} confirmed invites` }));
  };
  tabs.notifications = () => {
    const list = ((window.TWD_SITE && window.TWD_SITE.notifications) || []);
    return el("div", {}, card("Announcements", list.length ? el("div", { class: "acc-list" }, list.map((n) => el("div", { class: "acc-row" }, el("div", {}, el("strong", { text: n.title }), n.body ? el("small", { text: n.body }) : null), n.link_url && /^(\/(?!\/)|https:\/\/)/.test(n.link_url) ? el("a", { class: "small-button", href: n.link_url, text: "Open" }) : null))) : el("p", { text: "No announcements right now." })),
      card("Notification preferences", toggle("Product updates by email", "email_updates", "News about new courses and features. No spam."), toggle("New course alerts", "notify_new_courses", "Show a banner when a new course is published."), toggle("Streak reminders", "notify_streak", "A gentle nudge to keep your learning streak alive.")));
  };
  tabs.feedback = () => {
    const kind = el("select", {}, [["feedback", "General feedback"], ["bug", "Report a bug"], ["idea", "Suggest an idea"]].map(([v, t]) => el("option", { value: v, text: t })));
    const rating = el("select", {}, [["", "No rating"], ["5", "★★★★★ Excellent"], ["4", "★★★★ Good"], ["3", "★★★ Okay"], ["2", "★★ Poor"], ["1", "★ Bad"]].map(([v, t]) => el("option", { value: v, text: t })));
    const message = el("textarea", { rows: "5", maxlength: "2000", placeholder: "Tell us what to improve…" });
    return el("div", {}, card("Send feedback", el("label", { text: "Type" }), kind, el("label", { text: "How is your experience?" }), rating, el("label", { text: "Message" }), message,
      el("p", {}, el("button", { class: "button", type: "button", onclick: async () => { const { error } = await db.rpc("submit_feedback", { p_kind: kind.value, p_message: message.value, p_rating: rating.value ? Number(rating.value) : null }); if (error) return say(safeErr(error), true); message.value = ""; say("Thank you! Your feedback was sent."); } }, "Send"))),
      feedback.length ? card("Your recent messages", el("div", { class: "acc-list" }, feedback.map((f) => el("div", { class: "acc-row" }, el("div", {}, el("strong", { text: f.kind === "pro_request" ? "Pro request" : f.kind }), el("small", { text: `${fmt(f.created_at)} · ${f.status}` }), el("p", { text: f.message })))))) : null);
  };
  tabs.settings = () => card("Data & account",
    el("p", { text: "Download everything we store about your learning: profile name, lesson scores and certificates." }),
    el("p", {}, el("button", { class: "button ghost", type: "button", onclick: () => { const blob = new Blob([JSON.stringify({ exported_at: new Date().toISOString(), email: session.user.email, display_name: name, progress, certificates, settings }, null, 2)], { type: "application/json" }); const a = el("a", { href: URL.createObjectURL(blob), download: "techswebdev-my-data.json" }); document.body.append(a); a.click(); a.remove(); } }, "Download my data (JSON)")),
    el("hr"), el("h3", { text: "Delete account" }), el("p", { text: "This permanently removes your saved progress, drafts, tutor sessions and certificates." }),
    el("button", { class: "button danger", type: "button", onclick: async () => {
      if (!window.confirm("Permanently delete your TechsWebDev account and saved data? This cannot be undone.")) return;
      try { const { data } = await db.auth.getSession(); const r = await fetch("/api/delete-account", { method: "POST", headers: { Authorization: `Bearer ${data.session.access_token}` } }); const j = await r.json().catch(() => ({})); if (!r.ok) return say(j.error || "The account could not be deleted.", true); await db.auth.signOut(); location.href = "/"; } catch (_) { say("The account could not be deleted. Check your connection and try again.", true); } } }, "Delete my account"));

  const LABELS = { overview: "Overview", profile: "Profile", courses: "Courses & plan", certificates: "Certificates", invite: "Invite", notifications: "Notifications", feedback: "Feedback", settings: "Settings" };
  const panel = el("div", { class: "acc-panel", role: "tabpanel" }); const bar = el("div", { class: "acc-tabs", role: "tablist", "aria-label": "Account sections" });
  const open = (key) => { if (!tabs[key]) key = "overview"; panel.replaceChildren(tabs[key](), status); bar.querySelectorAll("button").forEach((b) => { const on = b.dataset.tab === key; b.setAttribute("aria-selected", String(on)); b.classList.toggle("is-active", on); }); try { history.replaceState(null, "", `#${key}`); } catch (_) {} };
  Object.entries(LABELS).forEach(([k, t]) => bar.append(el("button", { type: "button", role: "tab", "data-tab": k, text: t, onclick: () => open(k) })));
  const head = el("div", { class: "account-welcome" }, el("div", {}, el("p", { class: "eyebrow", text: profile.is_pro ? "PRO MEMBER" : "LEARNER ACCOUNT" }), el("h2", { class: "acc-name", text: name }), el("p", { text: session.user.email })), el("a", { class: "small-button", href: "/certificates/", text: "Certificates ↗" }));
  root.replaceChildren(head, bar, panel);
  if (ctx.referralError) say(`Invite points were not applied: ${ctx.referralError}`, true);
  const start = (location.hash || "").replace("#", "").replace("invite-rewards", "invite");
  open(start || "overview");
};
