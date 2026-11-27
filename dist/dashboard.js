// Learner Portal Dashboard — arranged like the Admin Control Centre with grouped sidebar tabs,
// personalized greeting, real Supabase progress, and personal Admin-to-User Inbox notifications.
(function () {
  const $ = (tag, props = {}, ...kids) => {
    const el = document.createElement(tag);
    Object.entries(props).forEach(([k, v]) => {
      if (k === "onclick" || k === "onsubmit" || k === "onchange" || k === "oninput") el[k] = v;
      else if (k === "class") el.className = v;
      else if (k === "style") el.style.cssText = v;
      else if (v !== undefined && v !== null) el.setAttribute(k, v);
    });
    kids.flat().forEach((c) => {
      if (c !== null && c !== undefined && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    });
    return el;
  };

  const setChildren = (el, ...kids) => {
    const clean = kids.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false);
    el.replaceChildren(...clean);
  };

  const NAV_GROUPS = [
    {
      label: "MAIN MENU",
      items: [
        ["Overview", "◎"],
        ["Explore Courses", "🧭"],
        ["My Learning", "📚"],
        ["Code Playground", "⌨"],
        ["Assignments", "📝"],
        ["Quizzes & Tests", "✔"],
        ["Achievements", "🏆"],
        ["Certificates", "🎓"]
      ]
    },
    {
      label: "COMMUNITY",
      items: [
        ["Community", "💬"],
        ["Leaderboard", "📊"],
        ["Notifications", "🔔"]
      ]
    },
    {
      label: "PERSONAL",
      items: [
        ["Saved Lessons", "🔖"],
        ["Learning History", "🕒"],
        ["My Profile", "👤"],
        ["Settings", "⚙"],
        ["Help & Support", "❓"]
      ]
    }
  ];

  const BADGES = [
    { id: "first", title: "First Lesson", desc: "Complete your first lesson", check: (d) => d.lessons_completed >= 1 },
    { id: "five", title: "HTML & Web Explorer", desc: "Complete 5 lessons", check: (d) => d.lessons_completed >= 5 },
    { id: "ten", title: "CSS & Layout Builder", desc: "Complete 10 lessons", check: (d) => d.lessons_completed >= 10 },
    { id: "twenty5", title: "JavaScript Developer", desc: "Complete 25 lessons", check: (d) => d.lessons_completed >= 25 },
    { id: "streak3", title: "3-Day Streak", desc: "Learn 3 days in a row", check: (d) => d.streak_longest >= 3 },
    { id: "streak7", title: "7-Day Streak", desc: "Learn 7 days in a row", check: (d) => d.streak_longest >= 7 },
    { id: "quiz90", title: "High Achiever", desc: "Average 85%+ across quizzes", check: (d) => d.average_best_score >= 85 },
    { id: "cert1", title: "Certified Builder", desc: "Earn your first certificate", check: (d) => d.certificates >= 1 }
  ];

  const DAILY_CHALLENGES = [
    { title: "Semantic Card Challenge", lang: "HTML/CSS", prompt: "Create an accessible <article> card with an <h2> heading, <p> summary, and a styled button.", starter: "<article class=\"card\">\n  <h2>Hello TechsWebDev</h2>\n  <p>Build something real today.</p>\n  <button type=\"button\">Start</button>\n</article>" },
    { title: "Array Filter Challenge", lang: "JavaScript", prompt: "Write a JS snippet that filters scores >= 70 and logs the passing count.", starter: "<script>\nconst scores = [55, 72, 88, 64, 91];\nconst passing = scores.filter((s) => s >= 70);\ndocument.body.textContent = 'Passing: ' + passing.length;\n</script>" },
    { title: "Flexbox Centering", lang: "CSS", prompt: "Center a badge inside a 200px tall container using display: flex.", starter: "<style>.box{display:flex;justify-content:center;align-items:center;height:200px;background:#17201d;color:#d8fa66;border-radius:12px;font-family:sans-serif}</style>\n<div class=\"box\">Centered with Flexbox!</div>" }
  ];

  window.renderLearnerPortal = async function renderLearnerPortal(ctx) {
    const { db, session, profile, progress, certificates, courses, lessons, referralError, inviteLink } = ctx;
    const savedTheme = (() => { try { return localStorage.getItem("lp-theme") || "light"; } catch { return "light"; } })();
    document.documentElement.dataset.theme = savedTheme;
    document.body.classList.add("lp-active");

    const userName = profile?.display_name || session.user.user_metadata?.display_name || session.user.user_metadata?.full_name || session.user.user_metadata?.name || (session.user.email || "Learner").split("@")[0];
    const firstName = String(userName).split(/\s+/)[0] || "Learner";

    let dash = { lessons_completed: 0, xp: 0, level: 1, xp_into_level: 0, xp_per_level: 500, streak_current: 0, streak_longest: 0, average_best_score: 0, certificates: (certificates || []).length, daily: [], courses: [] };
    const { data: rpcData } = await db.rpc("my_dashboard");
    if (rpcData) dash = rpcData;

    const progressMap = new Map((progress || []).map((r) => [r.lesson_slug, r]));
    const completedSlugs = new Set((progress || []).filter((r) => r.completed).map((r) => r.lesson_slug));

    // Load notifications (broadcast + personal inbox) and read receipts
    let inboxNotes = [];
    let readIds = new Set();
    try {
      const [{ data: notes }, { data: reads }] = await Promise.all([
        db.from("notifications").select("id,title,body,link_url,kind,audience,recipient_id,starts_at,ends_at,created_at").eq("active", true).order("created_at", { ascending: false }).limit(50),
        db.from("notification_reads").select("notification_id").eq("user_id", session.user.id)
      ]);
      const now = Date.now();
      inboxNotes = (notes || []).filter((n) => (!n.ends_at || Date.parse(n.ends_at) > now) && (n.recipient_id === session.user.id || n.recipient_id === null));
      readIds = new Set((reads || []).map((r) => r.notification_id));
    } catch (_) {
      inboxNotes = (window.TWD_SITE && window.TWD_SITE.notifications) || [];
    }
    try {
      const localSeen = JSON.parse(localStorage.getItem("twd-notif-seen") || "[]");
      localSeen.forEach((id) => readIds.add(id));
    } catch (_) {}

    let bookmarks = [];
    try {
      const { data: bm } = await db.from("user_bookmarks").select("item_type,item_slug,note,created_at").eq("user_id", session.user.id).order("created_at", { ascending: false });
      bookmarks = bm || [];
    } catch (_) {}

    const unreadCount = () => inboxNotes.filter((n) => !readIds.has(n.id)).length;
    const markRead = async (id) => {
      readIds.add(id);
      try {
        const seen = JSON.parse(localStorage.getItem("twd-notif-seen") || "[]");
        localStorage.setItem("twd-notif-seen", JSON.stringify([...new Set([...seen, id])]));
      } catch (_) {}
      try { await db.from("notification_reads").upsert({ user_id: session.user.id, notification_id: id }); } catch (_) {}
    };

    const enrolledCourses = courses.filter((c) => c.lessons.some((l) => progressMap.has(l.slug)));
    const nextLesson = lessons.find((l) => !completedSlugs.has(l.slug)) || lessons[0];
    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

    // Create or reuse shell
    let portalRoot = document.querySelector(".lp-shell");
    if (!portalRoot) {
      portalRoot = $("div", { class: "lp-shell" });
      document.body.append(portalRoot);
    }

    let activeTab = new URLSearchParams(location.search).get("tab") || "Overview";
    const validTabs = new Set(NAV_GROUPS.flatMap((g) => g.items.map(([name]) => name)));
    if (!validTabs.has(activeTab)) activeTab = "Overview";

    const renderTabContent = {};

    const renderShell = () => {
      const unread = unreadCount();
      const navSections = NAV_GROUPS.map((grp) =>
        $("div", { class: "lp-nav-group" },
          $("div", { class: "lp-nav-label" }, grp.label),
          $("nav", { class: "lp-nav", "aria-label": grp.label },
            grp.items.map(([name, ico]) =>
              $("button", {
                type: "button",
                "aria-current": String(name === activeTab),
                onclick: () => {
                  document.body.classList.remove("lp-nav-open");
                  activeTab = name;
                  renderShell();
                }
              },
                $("span", { class: "lp-ico", "aria-hidden": "true" }, ico),
                name,
                name === "Notifications" && unread > 0 ? $("span", { class: "lp-pill" }, String(unread)) : null
              )
            )
          )
        )
      );

      const side = $("aside", { class: "lp-side" },
        $("a", { class: "lp-brand", href: "/" },
          $("span", { class: "lp-brand-mark", "aria-hidden": "true" }, "TW"),
          $("span", {}, $("strong", {}, "TECHS WEB DEV"), $("small", {}, "LEARNER PORTAL"))
        ),
        ...navSections,
        $("div", { class: "lp-side-foot" },
          $("a", { href: "/" }, "Public Home ↗"),
          $("a", { href: "/challenges/" }, "Coding Challenges ↗"),
          $("a", { href: "/tutor/" }, "AI Tutor ↗"),
          $("button", { type: "button", onclick: async () => { await db.auth.signOut(); location.href = "/"; } }, "Sign out")
        )
      );

      const topbar = $("header", { class: "lp-topbar" },
        $("button", { type: "button", class: "lp-menu-btn", "aria-label": "Open menu", onclick: () => document.body.classList.toggle("lp-nav-open") }, "☰"),
        $("h1", {}, activeTab),
        $("span", { class: "lp-grow" }),
        $("span", { class: "lp-hello" }, `Welcome, ${firstName}`),
        $("button", { type: "button", class: "lp-top-btn", onclick: () => { activeTab = "Notifications"; renderShell(); } }, `🔔 Inbox${unread ? ` (${unread})` : ""}`),
        $("button", {
          type: "button",
          class: "lp-top-btn",
          "aria-label": "Toggle theme",
          onclick: () => {
            const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
            document.documentElement.dataset.theme = next;
            try { localStorage.setItem("lp-theme", next); } catch {}
          }
        }, "☾ / ☀")
      );

      const view = $("main", { class: "lp-view", id: "lp-view" });
      const mobileBar = $("nav", { class: "lp-bottom-nav", "aria-label": "Mobile navigation" },
        [["Overview", "◎", "Home"], ["Explore Courses", "🧭", "Explore"], ["My Learning", "📚", "Learning"], ["Code Playground", "⌨", "Playground"], ["My Profile", "👤", "Profile"]].map(([tab, ico, lbl]) =>
          $("button", { type: "button", "aria-current": String(activeTab === tab), onclick: () => { activeTab = tab; renderShell(); } },
            $("span", { "aria-hidden": "true" }, ico),
            $("span", {}, lbl)
          )
        )
      );

      setChildren(portalRoot,
        side,
        $("div", { class: "lp-main" }, topbar, view),
        $("div", { class: "lp-scrim", onclick: () => document.body.classList.remove("lp-nav-open") }),
        mobileBar
      );

      if (renderTabContent[activeTab]) renderTabContent[activeTab](view);
    };

    // 1. Overview
    renderTabContent["Overview"] = (v) => {
      const challenge = DAILY_CHALLENGES[new Date().getDate() % DAILY_CHALLENGES.length];
      const welcome = $("section", { class: "lp-welcome" },
        $("div", {},
          $("p", { class: "eyebrow" }, `${profile?.is_pro ? "PRO LEARNER" : "LEARNER"} · LEVEL ${dash.level} · ${dash.streak_current} DAY STREAK 🔥`),
          $("h2", {}, `${greeting}, ${userName}! 👋`),
          $("p", {}, "Ready to build something real today? Pick up right where you left off.")
        ),
        $("div", { class: "lp-quick" },
          nextLesson ? $("a", { href: `/lessons/${nextLesson.slug}/` }, "Continue learning ↗") : null,
          $("button", { type: "button", onclick: () => { activeTab = "Code Playground"; renderShell(); } }, "Open Playground"),
          $("button", { type: "button", onclick: () => { activeTab = "Notifications"; renderShell(); } }, `Inbox (${unreadCount()})`)
        )
      );

      const stats = $("div", { class: "lp-stat-grid" },
        [
          ["Courses started", enrolledCourses.length, "📚", "My Learning"],
          ["Lessons completed", dash.lessons_completed, "✔", "Learning History"],
          ["Day streak", `${dash.streak_current}d`, "🔥", "Achievements"],
          ["XP points", dash.xp, "⚡", "Achievements"],
          ["Quiz average", `${dash.average_best_score}%`, "🎯", "Quizzes & Tests"],
          ["Certificates", dash.certificates, "🎓", "Certificates"]
        ].map(([lbl, val, ico, go]) =>
          $("button", { type: "button", class: "lp-stat", onclick: () => { activeTab = go; renderShell(); } },
            $("span", { class: "lp-stat-ico", "aria-hidden": "true" }, ico),
            $("strong", {}, String(val)),
            $("span", {}, lbl)
          )
        )
      );

      // Continue Learning + Daily Challenge
      const continueCard = $("div", { class: "lp-card" },
        $("h4", {}, "Continue learning"),
        nextLesson
          ? [$("p", {}, `Next up: ${nextLesson.title} (${nextLesson.courseTitle})`), $("a", { class: "lp-btn", href: `/lessons/${nextLesson.slug}/` }, "Resume lesson ↗")]
          : $("p", {}, "You have completed all available lessons!")
      );

      const challengeCard = $("div", { class: "lp-card" },
        $("h4", {}, `Daily challenge · ${challenge.lang}`),
        $("p", {}, `${challenge.title}: ${challenge.prompt}`),
        $("a", { class: "lp-btn ghost", href: "/challenges/" }, "Solve in Challenges ↗")
      );

      // 12-week Activity Calendar
      const counts = new Map((dash.daily || []).map((d) => [d.date, d.count]));
      const cal = $("div", {
        role: "img",
        "aria-label": `Learning activity over the last 12 weeks: ${(dash.daily || []).reduce((n, d) => n + d.count, 0)} lessons completed.`,
        style: "display:grid;grid-template-rows:repeat(7,14px);grid-auto-flow:column;gap:3px;overflow-x:auto;padding:6px 0"
      });
      const todayNairobi = new Date(new Date().toLocaleString("en-US", { timeZone: "Africa/Nairobi" }));
      for (let i = 83; i >= 0; i--) {
        const d = new Date(todayNairobi); d.setDate(d.getDate() - i);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        const n = counts.get(key) || 0;
        const cell = $("span", { title: `${key}: ${n} lesson${n === 1 ? "" : "s"}`, style: `width:14px;height:14px;border-radius:3px;background:${n === 0 ? "#e2e2d8" : n === 1 ? "#b9dd4c" : "#6d9a14"}` });
        cal.append(cell);
      }

      const calPanel = $("section", { class: "lp-panel" }, $("h3", {}, "Learning activity (last 12 weeks)"), cal);

      // Recent Inbox Notifications
      const recentNotes = inboxNotes.slice(0, 3);
      const notePanel = $("section", { class: "lp-panel" },
        $("h3", {}, "Recent inbox & announcements"),
        recentNotes.length
          ? recentNotes.map((n) => $("div", { class: `lp-inbox-item${readIds.has(n.id) ? "" : " is-unread"}${n.recipient_id ? " is-personal" : ""}` },
              $("div", {}, $("span", { class: `lp-badge${n.recipient_id ? " personal" : ""}` }, n.recipient_id ? "Direct from Admin" : "Announcement"), " ", $("strong", {}, n.title)),
              n.body ? $("p", {}, n.body) : null
            ))
          : $("p", {}, "No notifications right now."),
        $("button", { type: "button", class: "lp-btn ghost", onclick: () => { activeTab = "Notifications"; renderShell(); } }, "Open Inbox →")
      );

      setChildren(v,
        referralError ? $("p", { style: "color:#c0452f;font-weight:600" }, `Invite note: ${referralError}`) : null,
        welcome,
        stats,
        $("div", { class: "lp-grid-2" }, continueCard, challengeCard),
        calPanel,
        notePanel
      );
    };

    // 2. Explore Courses
    renderTabContent["Explore Courses"] = (v) => {
      let filter = "all";
      let query = "";
      const cats = [["all", "All"], ...Array.from(new Map(courses.map((c) => [c.category, c.label])).entries())];
      const tabsBar = $("div", { class: "lp-tabs" });
      const search = $("input", { class: "lp-input", type: "search", placeholder: "Search courses and topics…" });
      const grid = $("div", { class: "lp-grid-2" });

      const draw = () => {
        tabsBar.replaceChildren(...cats.map(([k, lbl]) => $("button", { type: "button", "aria-pressed": String(filter === k), onclick: () => { filter = k; draw(); } }, lbl)));
        const q = query.toLowerCase();
        const shown = courses.filter((c) => (filter === "all" || c.category === filter) && (!q || `${c.title} ${c.description} ${c.label}`.toLowerCase().includes(q)));
        grid.replaceChildren(...(shown.length ? shown.map((c) => {
          const doneCount = c.lessons.filter((l) => completedSlugs.has(l.slug)).length;
          return $("article", { class: "lp-card" },
            $("span", { class: "lp-badge" }, c.label),
            $("h4", {}, c.title),
            $("p", {}, c.description),
            $("small", {}, `${c.lessons.length} lessons · ${doneCount} completed`),
            $("a", { class: "lp-btn", href: `/courses/${c.slug}/` }, doneCount ? "Continue course ↗" : "Start course ↗")
          );
        }) : [$("p", {}, "No courses match that search.")]));
      };
      search.oninput = () => { query = search.value; draw(); };
      draw();
      v.replaceChildren(tabsBar, search, grid);
    };

    // 3. My Learning
    renderTabContent["My Learning"] = (v) => {
      let sub = "in-progress";
      const tabsBar = $("div", { class: "lp-tabs" });
      const list = $("div", { class: "lp-grid-2" });
      const draw = () => {
        tabsBar.replaceChildren(...[["in-progress", "In progress"], ["completed", "Completed"], ["all", "All courses"]].map(([k, lbl]) =>
          $("button", { type: "button", "aria-pressed": String(sub === k), onclick: () => { sub = k; draw(); } }, lbl)
        ));
        const items = courses.map((c) => {
          const total = c.lessons.length;
          const done = c.lessons.filter((l) => completedSlugs.has(l.slug)).length;
          const pct = total ? Math.round((done / total) * 100) : 0;
          const next = c.lessons.find((l) => !completedSlugs.has(l.slug)) || c.lessons[0];
          return { c, total, done, pct, next };
        }).filter(({ done, total }) => sub === "all" ? true : sub === "completed" ? total > 0 && done === total : done > 0 && done < total);

        list.replaceChildren(...(items.length ? items.map(({ c, total, done, pct, next }) =>
          $("article", { class: "lp-card" },
            $("span", { class: "lp-badge" }, `${pct}% COMPLETE`),
            $("h4", {}, c.title),
            $("div", { class: "lp-progress" }, $("b", { style: `width:${pct}%` })),
            $("p", {}, `${done} of ${total} lessons completed`),
            next ? $("a", { class: "lp-btn", href: `/lessons/${next.slug}/` }, done === total ? "Review course ↗" : "Continue ↗") : null
          )
        ) : [$("div", { class: "lp-panel" }, $("p", {}, "No courses in this view yet."), $("button", { type: "button", class: "lp-btn", onclick: () => { activeTab = "Explore Courses"; renderShell(); } }, "Explore courses →"))]));
      };
      draw();
      setChildren(v, tabsBar, list);
    };

    // 4. Code Playground
    renderTabContent["Code Playground"] = (v) => {
      const codeIn = $("textarea", { class: "lp-textarea", rows: "10", "aria-label": "HTML, CSS, and JavaScript code" });
      codeIn.value = "<!doctype html>\n<html>\n<style>body{font-family:system-ui;padding:1.5rem;background:#f3f3ed}h2{color:#425de5}</style>\n<body>\n  <h2>Hello from your Portal Playground!</h2>\n  <p>Edit this HTML, CSS, or JS and click Run.</p>\n</body>\n</html>";
      const frame = $("iframe", { title: "Live preview", sandbox: "allow-scripts", style: "width:100%;height:320px;border:1px solid var(--lp-line);border-radius:12px;background:#fff" });
      const runCode = () => { frame.srcdoc = codeIn.value; };
      runCode();
      v.replaceChildren(
        $("div", { class: "lp-panel" },
          $("h3", {}, "Quick Code Playground"),
          $("p", {}, "Write HTML, CSS, and JS right here, or open the full multi-pane playground."),
          codeIn,
          $("div", { style: "display:flex;gap:.5rem;margin:.75rem 0;flex-wrap:wrap" },
            $("button", { type: "button", class: "lp-btn", onclick: runCode }, "▶ Run code"),
            $("a", { class: "lp-btn ghost", href: "/playground/" }, "Open Full Playground ↗")
          ),
          frame
        )
      );
    };

    // 5. Assignments
    renderTabContent["Assignments"] = (v) => {
      const pending = lessons.filter((l) => !completedSlugs.has(l.slug)).slice(0, 8);
      const done = lessons.filter((l) => completedSlugs.has(l.slug)).slice(0, 8);
      setChildren(v,
        $("div", { class: "lp-panel" },
          $("h3", {}, "Pending lesson tasks & assignments"),
          $("p", {}, "Every lesson includes a practical hands-on task. Complete the lesson and pass its quiz to mark it done."),
          $("div", { class: "lp-grid-2" }, ...pending.map((l) =>
            $("article", { class: "lp-card" },
              $("span", { class: "lp-badge" }, l.courseTitle),
              $("h4", {}, l.title),
              $("p", {}, l.task),
              $("a", { class: "lp-btn", href: `/lessons/${l.slug}/` }, "Open task ↗")
            )
          ))
        ),
        done.length ? $("div", { class: "lp-panel" }, $("h3", {}, "Recently completed tasks"), $("ul", {}, ...done.map((l) => $("li", {}, `${l.title} (${l.courseTitle})`)))) : null
      );
    };

    // 6. Quizzes & Tests
    renderTabContent["Quizzes & Tests"] = (v) => {
      const attempted = (progress || []).map((p) => {
        const l = lessons.find((x) => x.slug === p.lesson_slug);
        return l ? { ...p, title: l.title, course: l.courseTitle } : null;
      }).filter(Boolean);
      v.replaceChildren(
        $("div", { class: "lp-panel" },
          $("h3", {}, `Your quiz history (Average: ${dash.average_best_score}%)`),
          attempted.length
            ? $("div", { class: "lp-grid-2" }, ...attempted.map((a) =>
                $("article", { class: "lp-card" },
                  $("span", { class: "lp-badge" }, a.completed ? "PASSED" : "IN PROGRESS"),
                  $("h4", {}, a.title),
                  $("p", {}, `${a.course} · Best score: ${a.best_score}%`),
                  $("a", { class: "lp-btn ghost", href: `/lessons/${a.lesson_slug}/#quiz` }, "Retry / Review ↗")
                )
              ))
            : $("p", {}, "Complete your first lesson quiz to see your score history here.")
        )
      );
    };

    // 7. Achievements
    renderTabContent["Achievements"] = (v) => {
      v.replaceChildren(
        $("div", { class: "lp-panel" },
          $("h3", {}, `Level ${dash.level} · ${dash.xp} XP`),
          $("p", {}, `${dash.xp_into_level} / ${dash.xp_per_level} XP toward Level ${dash.level + 1} · Longest streak: ${dash.streak_longest} days`),
          $("div", { class: "lp-progress" }, $("b", { style: `width:${Math.min(100, Math.round((dash.xp_into_level / Math.max(1, dash.xp_per_level)) * 100))}%` }))
        ),
        $("div", { class: "lp-grid-2" }, ...BADGES.map((b) => {
          const unlocked = b.check(dash);
          return $("article", { class: "lp-card", style: unlocked ? "border-color:#6d9a14" : "opacity:.68" },
            $("span", { class: `lp-badge${unlocked ? " personal" : ""}` }, unlocked ? "UNLOCKED ✔" : "LOCKED"),
            $("h4", {}, b.title),
            $("p", {}, b.desc)
          );
        }))
      );
    };

    // 8. Certificates
    renderTabContent["Certificates"] = (v) => {
      v.replaceChildren(
        $("div", { class: "lp-panel" },
          $("h3", {}, "Your certificates"),
          (certificates || []).length
            ? $("div", { class: "lp-grid-2" }, ...certificates.map((c) =>
                $("article", { class: "lp-card" },
                  $("h4", {}, c.course_title),
                  $("p", {}, `Issued ${new Date(c.issued_at).toLocaleDateString()}`),
                  $("a", { class: "lp-btn", href: `/certificates/?id=${encodeURIComponent(c.id)}` }, "View & Print PDF ↗")
                )
              ))
            : $("p", {}, "Complete all lessons in a course to unlock your verifiable certificate."),
          $("p", { style: "margin-top:1rem" }, $("a", { class: "lp-btn ghost", href: "/certificates/" }, "Open Certificate Center ↗"))
        )
      );
    };

    // 9. Community
    renderTabContent["Community"] = (v) => {
      v.replaceChildren(
        $("div", { class: "lp-grid-2" },
          $("article", { class: "lp-card" },
            $("h4", {}, "WhatsApp Study Group"),
            $("p", {}, "Join fellow TechsWebDev learners, share projects, and ask coding questions."),
            $("a", { class: "lp-btn", href: "https://chat.whatsapp.com/GEIVBf7Mx21EBqZn2FOaHF", target: "_blank", rel: "noopener noreferrer" }, "Join WhatsApp Group ↗")
          ),
          $("article", { class: "lp-card" },
            $("h4", {}, "Invite Friends & Earn Pro"),
            $("p", {}, `You have ${Number(profile?.invite_points || 0)} invite points. Share your referral link to unlock Pro lessons.`),
            $("input", { class: "lp-input", value: inviteLink, readonly: "" }),
            $("button", { type: "button", class: "lp-btn ghost", onclick: async () => { try { await navigator.clipboard.writeText(inviteLink); alert("Invite link copied!"); } catch {} } }, "Copy invite link")
          )
        )
      );
    };

    // 10. Leaderboard
    renderTabContent["Leaderboard"] = (v) => {
      v.replaceChildren(
        $("div", { class: "lp-panel" },
          $("h3", {}, "Your standing"),
          $("p", {}, `You are currently at Level ${dash.level} with ${dash.xp} XP and a ${dash.streak_current}-day streak.`),
          $("p", {}, "Keep completing lessons and daily challenges to climb the school rankings!")
        )
      );
    };

    // 11. Notifications (Inbox!)
    renderTabContent["Notifications"] = (v) => {
      const markAllBtn = $("button", {
        type: "button",
        class: "lp-btn ghost",
        onclick: async () => {
          for (const n of inboxNotes) await markRead(n.id);
          renderShell();
        }
      }, "Mark all as read");

      const list = inboxNotes.length
        ? inboxNotes.map((n) => {
            const isRead = readIds.has(n.id);
            return $("div", { class: `lp-inbox-item${isRead ? "" : " is-unread"}${n.recipient_id ? " is-personal" : ""}` },
              $("div", { style: "display:flex;align-items:center;gap:.5rem;flex-wrap:wrap" },
                $("span", { class: `lp-badge${n.recipient_id ? " personal" : ""}` }, n.recipient_id ? "✉ Personal Inbox" : "📢 Broadcast"),
                $("strong", {}, n.title),
                !isRead ? $("span", { class: "lp-badge" }, "NEW") : null
              ),
              n.body ? $("p", {}, n.body) : null,
              $("div", { style: "display:flex;gap:.5rem;align-items:center;margin-top:.25rem" },
                n.link_url ? $("a", { class: "lp-btn", href: n.link_url }, "Open ↗") : null,
                !isRead ? $("button", { type: "button", class: "lp-btn ghost", onclick: async () => { await markRead(n.id); renderShell(); } }, "Mark read") : null,
                $("small", { style: "margin-left:auto;color:var(--lp-muted)" }, new Date(n.starts_at || n.created_at).toLocaleString())
              )
            );
          })
        : [$("p", {}, "Your inbox is empty. Messages from instructors and admins will appear here.")];

      v.replaceChildren($("div", { class: "lp-panel" }, $("div", { style: "display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem" }, $("h3", { style: "margin:0" }, "Inbox & Notifications"), markAllBtn), ...list));
    };

    // 12. Saved Lessons
    renderTabContent["Saved Lessons"] = (v) => {
      v.replaceChildren(
        $("div", { class: "lp-panel" },
          $("h3", {}, "Saved lessons & notes"),
          bookmarks.length
            ? $("div", { class: "lp-grid-2" }, ...bookmarks.map((b) =>
                $("article", { class: "lp-card" },
                  $("span", { class: "lp-badge" }, b.item_type.toUpperCase()),
                  $("h4", {}, b.item_slug),
                  b.note ? $("p", {}, b.note) : null,
                  $("a", { class: "lp-btn ghost", href: `/lessons/${encodeURIComponent(b.item_slug)}/` }, "Open ↗")
                )
              ))
            : $("p", {}, "No saved lessons yet. Open any lesson or browse the catalog to save items.")
        )
      );
    };

    // 13. Learning History
    renderTabContent["Learning History"] = (v) => {
      const doneList = (progress || []).filter((r) => r.completed);
      v.replaceChildren(
        $("div", { class: "lp-panel" },
          $("h3", {}, `Completed lessons (${doneList.length})`),
          doneList.length
            ? $("ul", {}, ...doneList.map((r) => {
                const l = lessons.find((x) => x.slug === r.lesson_slug);
                return $("li", { style: "margin:.4rem 0" }, $("a", { href: `/lessons/${r.lesson_slug}/` }, l ? `${l.title} (${l.courseTitle})` : r.lesson_slug), ` — Best score: ${r.best_score}%`);
              }))
            : $("p", {}, "No completed lessons yet.")
        )
      );
    };

    // 14. My Profile
    renderTabContent["My Profile"] = (v) => {
      const nameIn = $("input", { class: "lp-input", value: userName, maxlength: "80" });
      const status = $("p", { style: "margin:.5rem 0 0" });
      v.replaceChildren(
        $("div", { class: "lp-panel" },
          $("h3", {}, "Your profile"),
          $("p", {}, `Email: ${session.user.email}`),
          $("label", {}, "Display name (shown on your dashboard and certificates)"),
          nameIn,
          $("p", { style: "margin-top:.8rem" },
            $("button", {
              type: "button",
              class: "lp-btn",
              onclick: async () => {
                const val = nameIn.value.trim();
                if (!val) { status.textContent = "Please enter a name."; return; }
                const { error } = await db.from("profiles").update({ display_name: val }).eq("id", session.user.id);
                status.textContent = error ? error.message : "Profile updated! Reloading…";
                if (!error) setTimeout(() => location.reload(), 600);
              }
            }, "Save profile")
          ),
          status
        )
      );
    };

    // 15. Settings
    renderTabContent["Settings"] = (v) => {
      v.replaceChildren(
        $("div", { class: "lp-panel" },
          $("h3", {}, "Appearance & account"),
          $("p", {}, "Switch between light and dark theme, or manage your account."),
          $("div", { style: "display:flex;gap:.6rem;flex-wrap:wrap" },
            $("button", {
              type: "button",
              class: "lp-btn ghost",
              onclick: () => {
                const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
                document.documentElement.dataset.theme = next;
                try { localStorage.setItem("lp-theme", next); } catch {}
              }
            }, "Toggle Dark / Light Mode"),
            $("button", {
              type: "button",
              class: "lp-btn danger",
              onclick: async () => {
                if (!confirm("Permanently delete your TechsWebDev account and saved data? This cannot be undone.")) return;
                const { data } = await db.auth.getSession();
                const res = await fetch("/api/delete-account", { method: "POST", headers: { Authorization: `Bearer ${data.session.access_token}` } });
                if (res.ok) { await db.auth.signOut(); location.href = "/"; }
                else alert("Could not delete account right now.");
              }
            }, "Delete my account")
          )
        )
      );
    };

    // 16. Help & Support
    renderTabContent["Help & Support"] = (v) => {
      v.replaceChildren(
        $("div", { class: "lp-grid-2" },
          $("article", { class: "lp-card" },
            $("h4", {}, "FAQs & Help Center"),
            $("p", {}, "Find answers about courses, certificates, streaks, and Pro access."),
            $("a", { class: "lp-btn", href: "/faq/" }, "Open FAQs ↗")
          ),
          $("article", { class: "lp-card" },
            $("h4", {}, "Contact Support"),
            $("p", {}, "Need help from Lenny Muriuki or the TechsWebDev team?"),
            $("a", { class: "lp-btn ghost", href: "/contact/" }, "Contact Form ↗")
          )
        )
      );
    };

    renderShell();
  };
})();
