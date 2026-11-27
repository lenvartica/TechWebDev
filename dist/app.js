const page = document.body.dataset.page || "home";
const courses = window.TWD_COURSES || [];
const lessons = window.TWD_LESSONS || [];
const config = window.SCHOOL_CONFIG || {};
const hasCloudConfig = Boolean(config.supabaseUrl && config.supabaseAnonKey && window.supabase?.createClient);
const progressKey = "techswebdev-local-progress";
const inviteFromUrl = () => {
  const pathInvite = location.pathname.match(/\/invite=([0-9a-f-]{36})\/?$/i)?.[1];
  const inviteId = new URLSearchParams(location.search).get("invite") || pathInvite || "";
  return /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(inviteId) ? inviteId : null;
};
let db = null;
let session = null;

const favicon = document.createElement("link");
favicon.rel = "icon";
favicon.type = "image/svg+xml";
favicon.href = "/favicon.svg";
document.head.append(favicon);

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
const courseFor = (slug) => courses.find((course) => course.slug === slug);
const lessonFor = (slug) => lessons.find((lesson) => lesson.slug === slug);
const courseCount = (slug) => lessons.filter((lesson) => lesson.courseSlug === slug).length;
const proLessonIndex = (lesson) => lessons.filter((item) => item.courseSlug === lesson.courseSlug).findIndex((item) => item.slug === lesson.slug) + 1;
const proLockStorageKey = "techswebdev-permanent-pro-locks";
const getPermanentProLocks = () => {
  try {
    return JSON.parse(localStorage.getItem(proLockStorageKey) || "{}");
  } catch {
    return {};
  }
};
const savePermanentProLocks = (locks) => {
  try {
    localStorage.setItem(proLockStorageKey, JSON.stringify(locks));
  } catch {
    /* Ignore storage failures in private browsing or restricted environments. */
  }
};
const showToast = (message, tone = "info") => {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove("is-visible");
  toast.dataset.tone = String(tone);
  void toast.offsetWidth;
  toast.classList.add("is-visible");
  clearTimeout(window.__techsWebDevToastTimer);
  window.__techsWebDevToastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3000);
};
const canAccessLesson = (lesson, profile) => {
  const course = courseFor(lesson.courseSlug);
  if (!course || course.category !== "professional") return true;
  const permanentLocks = getPermanentProLocks();
  if (permanentLocks[lesson.slug] && !profile?.is_pro) return false;
  if (profile?.is_pro) return true;
  return Number(profile?.invite_points || 0) >= proLessonIndex(lesson) * 100;
};
const getLocalProgress = () => {
  try { return JSON.parse(localStorage.getItem(progressKey) || "{}"); } catch { return {}; }
};
const setMessage = (element, text, error = false) => {
  if (!element) return;
  element.textContent = text;
  element.classList.toggle("is-error", error);
};

async function initCloud() {
  if (!hasCloudConfig) return null;
  try {
    db = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey);
    const result = await db.auth.getSession();
    session = result.data.session;
    db.auth.onAuthStateChange((_event, nextSession) => {
      session = nextSession;
      renderHeader();
      window.TWD_progress?.init(db, session);
      updateFooterContactLabels();
    });
    return db;
  } catch (error) {
    console.error("Supabase initialization failed:", error);
    return null;
  }
}

function renderHeader() {
  const header = document.querySelector(".app-header");
  if (!header) return;
  const accountLink = session
    ? `<a class="header-cta" href="/account/">My desk <span aria-hidden="true">↗</span></a>`
    : `<a class="header-cta" href="/login/">Sign in <span aria-hidden="true">↗</span></a>`;
  header.innerHTML = `<a class="brand" href="/" aria-label="TechsWebDev home"><img class="brand-mark" src="/favicon.svg" alt=""/><span>Techs<span class="brand-light">WebDev</span></span></a><nav class="main-nav" id="main-nav" aria-label="Main navigation"><a class="nav-link ${page === "courses" || page === "lesson" ? "is-current" : ""}" href="/courses/">Courses</a><a class="nav-link ${page === "challenges" ? "is-current" : ""}" href="/challenges/">Challenges</a><a class="nav-link ${page === "playground" ? "is-current" : ""}" href="/playground/">Playground</a><a class="nav-link ${page === "tutor" ? "is-current" : ""}" href="/tutor/">AI tutor</a><a class="nav-link ${page === "library" ? "is-current" : ""}" href="/library/">Library</a><a class="nav-link ${page === "blog" || page === "news" ? "is-current" : ""}" href="/blog/">Blog</a><a class="nav-link ${page === "references" ? "is-current" : ""}" href="/references/">References</a><a class="nav-link ${page === "faq" ? "is-current" : ""}" href="/faq/">FAQ</a></nav><div class="header-actions"><button class="nav-toggle" type="button" aria-label="Toggle navigation menu" aria-expanded="false" aria-controls="main-nav">☰</button>${accountLink}</div>`;
  const toggleBtn = header.querySelector(".nav-toggle");
  const navEl = header.querySelector("#main-nav");
  if (toggleBtn && navEl) {
    toggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = !navEl.classList.contains("is-open");
      navEl.classList.toggle("is-open", open);
      toggleBtn.setAttribute("aria-expanded", String(open));
      toggleBtn.textContent = open ? "✕" : "☰";
    });
    document.addEventListener("click", (e) => {
      if (navEl.classList.contains("is-open") && !header.contains(e.target)) {
        navEl.classList.remove("is-open");
        toggleBtn.setAttribute("aria-expanded", "false");
        toggleBtn.textContent = "☰";
      }
    });
  }
  const footer = document.querySelector(".app-footer");
  if (footer) footer.innerHTML = `<div class="footer-identity"><a class="brand footer-brand" href="/"><img class="brand-mark" src="/favicon.svg" alt=""/><span>Techs<span class="brand-light">WebDev</span></span></a><span>BUILT IN KENYA BY LENNY MURIUKI / DECAN KONNECT TECHNOLOGIES</span></div><section class="footer-contact" aria-label="Contact and support"><p class="eyebrow">CONTACT / LENNY MURIUKI</p><div class="footer-contact-links"><a href="mailto:lennymuriuki7@gmail.com"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>Email</a><a href="tel:+254758176628"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 16.4v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 1.1 3.7 2 2 0 0 1 3.1 1.5h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L7 9.5a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/></svg>Call Lenny</a><a href="https://lenny-decan-konnect.vercel.app/" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>Website</a><a href="https://lenny-muriuki.netlify.app/" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 9h8M8 13h5M8 17h8"/></svg>Portfolio</a><a href="https://chat.whatsapp.com/GEIVBf7Mx21EBqZn2FOaHF" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.7a8.5 8.5 0 1 1 16.3-3.8Z"/><path d="M8 8.2c.4-.7.8-.6 1.1-.6l.7 1.7-.8 1a7.2 7.2 0 0 0 2.8 2.8l1-.8 1.7.7c0 .3.1.7-.6 1.1-.7.5-1.6.5-2.5.2a9.8 9.8 0 0 1-3.6-2.7c-.9-1.1-1.3-2.2-.8-3.4Z"/></svg>WhatsApp group</a><a class="footer-report" href="mailto:lennymuriuki7@gmail.com?subject=TechsWebDev%20bug%20or%20abnormality"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6l1 3 3 1v6l-3 1-1 3H9l-1-3-3-1V7l3-1 1-3Z"/><path d="M12 8v4m0 3h.01"/></svg>Report bugs or abnormalities</a></div></section><nav class="footer-links" aria-label="Site information"><a href="/about/">About</a><a href="/contact/">Contact</a><a href="/faq/">FAQ</a><a href="/certificates/">Certificates</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/cookies/">Cookies</a><a href="/pro/">Pro</a><a href="/sitemap.xml">Sitemap</a></nav><a class="back-top" href="#top" onclick="window.scrollTo({top:0,behavior:'smooth'});return false;">BACK TO TOP ↑</a>`;
}

function updateFooterContactLabels() {
  const footer = document.querySelector(".app-footer");
  if (!footer) return;
  const labels = [
    ['a[href="mailto:lennymuriuki7@gmail.com"]', "lennymuriuki7@gmail.com"],
    ['a[href="tel:+254758176628"]', "0758176628"],
    ['a[href="https://lenny-decan-konnect.vercel.app/"]', "lenny-decan-konnect.vercel.app"],
    ['a[href="https://lenny-muriuki.netlify.app/"]', "lenny-muriuki.netlify.app"]
  ];
  labels.forEach(([selector, label]) => {
    const link = footer.querySelector(selector);
    if (link?.lastChild?.nodeType === Node.TEXT_NODE) link.lastChild.textContent = ` ${label}`;
  });
}

async function readProgress() {
  if (db && session) {
    const { data, error } = await db.from("lesson_progress").select("lesson_slug,best_score,completed").eq("user_id", session.user.id);
    if (!error && data) return Object.fromEntries(data.map((entry) => [entry.lesson_slug, entry]));
  }
  return getLocalProgress();
}

async function renderCourses() {
  const grid = document.querySelector("#course-grid");
  if (!grid) return;
  const progress = await readProgress();
  const profileResult = db && session ? await db.from("profiles").select("is_pro,invite_points").eq("id", session.user.id).maybeSingle() : { data: null };
  const profile = profileResult.data;
  document.querySelector(".page-intro .eyebrow").textContent = `THE CLASSROOM / ${courses.length} LEARNING PATHS`;
  const filterRoot = document.querySelector("#course-filters");
  const search = document.querySelector("#catalog-search");
  const empty = document.querySelector("#catalog-empty");
  const pathsPanel = document.querySelector("#learning-paths-panel");
  const LEARNING_PATHS = [
    { title: "01. Frontend Developer", level: "Beginner → Pro", color: "lime", steps: "HTML → CSS → JavaScript → Git → React & TypeScript → Projects", href: "/courses/html-foundations/" },
    { title: "02. Backend Developer", level: "Beginner → Advanced", color: "sky", steps: "Python / Node.js → REST APIs → SQL → Authentication → Cloud Deployment", href: "/courses/python-essentials/" },
    { title: "03. Full-Stack Developer", level: "Complete Track", color: "violet", steps: "HTML → CSS → JS → React & TS → Node.js → SQL → Security → Cloudflare", href: "/courses/javascript-essentials/" },
    { title: "04. Mobile App Developer", level: "Cross-Platform", color: "sky", steps: "Dart → Flutter Widgets → State Management → REST APIs → Deployment", href: "/courses/flutter-mobile/" },
    { title: "05. AI Engineer", level: "Modern AI Stack", color: "amber", steps: "Python → Data Science → LLMs & Prompt Engineering → RAG → AI Agents", href: "/courses/ai-engineering/" },
    { title: "06. Cybersecurity Specialist", level: "Defender-First", color: "red", steps: "Networking → Passwords & Auth → XSS & Injection → HTTPS → Ethical Hacking", href: "/courses/cybersecurity-fundamentals/" }
  ];
  const filters = [
    { key: "all", label: "All courses" },
    { key: "paths", label: "Learning Paths" },
    { key: "foundations", label: "HTML" },
    { key: "css", label: "CSS" },
    { key: "javascript", label: "JavaScript" },
    { key: "frontend", label: "React & TS" },
    { key: "backend", label: "Python & Node" },
    { key: "sql", label: "Databases & SQL" },
    { key: "mobile", label: "Mobile (Flutter)" },
    { key: "ai", label: "AI & ML" },
    { key: "cybersecurity", label: "Cybersecurity" },
    { key: "cloud", label: "Cloud & Git" },
    { key: "data", label: "Data Science" },
    { key: "vibe", label: "Vibe coding" },
    { key: "projects", label: "Projects" },
    { key: "advanced", label: "Advanced" },
    { key: "professional", label: "Pro" }
  ];
  let selected = "all";
  filterRoot.innerHTML = filters.map((filter, index) => `<button class="filter-button ${index === 0 ? "is-active" : ""}" type="button" data-course-filter="${filter.key}" aria-pressed="${index === 0}">${filter.label}</button>`).join("");

  const draw = () => {
    const query = search.value.trim().toLowerCase();
    if (pathsPanel) {
      pathsPanel.hidden = selected !== "paths" && selected !== "all";
      if (!pathsPanel.hidden) {
        pathsPanel.innerHTML = LEARNING_PATHS.map((p) => `<article class="course-card">${window.TWD_ICONS ? window.TWD_ICONS.cover({ slug: p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"), title: p.title, color: p.color }) : ""}<div class="course-card-top"><span class="lesson-tag ${p.color}">CAREER PATH</span><span class="course-count">${escapeHtml(p.level)}</span></div><h2>${escapeHtml(p.title)}</h2><p>${escapeHtml(p.steps)}</p><a class="button button-lime" href="${p.href}">Start path ↗</a></article>`).join("");
      }
    }
    if (selected === "paths") {
      grid.innerHTML = "";
      empty.hidden = true;
      return;
    }
    const visibleCourses = courses.map((course) => ({ ...course, matchingLessons: course.lessons.filter((lesson) => `${lesson.title} ${lesson.description} ${lesson.task}`.toLowerCase().includes(query)) }))
      .filter((course) => (selected === "all" || course.category === selected) && (query === "" || course.title.toLowerCase().includes(query) || course.description.toLowerCase().includes(query) || course.matchingLessons.length > 0));
    grid.innerHTML = visibleCourses.map((course) => {
      const displayLessons = query ? course.matchingLessons : course.lessons;
      const completedCount = course.lessons.filter((lesson) => progress[lesson.slug]?.completed).length;
      return `<article class="course-card">${window.TWD_ICONS ? window.TWD_ICONS.cover(course) : ""}<div class="course-card-top"><span class="lesson-tag ${course.color}">${course.label}</span><span class="course-count">${course.level ? `${course.level} · ` : ""}${completedCount}/${courseCount(course.slug)} DONE</span></div><h2>${escapeHtml(course.title)}</h2><p>${escapeHtml(course.description)}</p><ol class="course-lesson-links">${displayLessons.map((lesson) => {
        const unlocked = canAccessLesson(lesson, profile);
        const state = progress[lesson.slug]?.completed ? "DONE ✓" : unlocked ? "OPEN ↗" : `LOCKED · ${proLessonIndex(lesson) * 100} PTS`;
        return `<li><a class="${unlocked ? "" : "is-locked"}" href="/lessons/${encodeURIComponent(lesson.slug)}/"><span>${escapeHtml(lesson.title)}</span><span class="course-lesson-state">${state}</span></a></li>`;
      }).join("")}</ol></article>`;
    }).join("");
    empty.hidden = visibleCourses.length > 0;
  };

  filterRoot.addEventListener("click", (event) => {
    const button = event.target.closest("[data-course-filter]");
    if (!button) return;
    selected = button.dataset.courseFilter;
    filterRoot.querySelectorAll("button").forEach((filterButton) => {
      const active = filterButton === button;
      filterButton.classList.toggle("is-active", active);
      filterButton.setAttribute("aria-pressed", String(active));
    });
    draw();
  });
  search.addEventListener("input", draw);
  draw();
}

async function renderLesson() {
  const root = document.querySelector("#lesson-content");
  if (!root || /^\/(articles|blog|p)\//.test(location.pathname)) return;
  const pathMatch = location.pathname.match(/^\/lessons\/([a-z0-9-]+)\/?$/);
  const lesson = lessonFor(document.body.dataset.lesson || (pathMatch && pathMatch[1]) || new URLSearchParams(location.search).get("id"));
  if (!lesson) {
    root.innerHTML = `<section class="page-intro"><p class="eyebrow">LESSON NOT FOUND</p><h1>Let's find your next step<span class="hero-period">.</span></h1><p>Choose a course to browse the full learning path.</p><a class="button button-lime" href="/courses/">Browse courses ↗</a></section>`;
    return;
  }
  const course = courseFor(lesson.courseSlug);
  let profile = null;
  if (course.category === "professional" && db && session) {
    const { data } = await db.from("profiles").select("is_pro,invite_points").eq("id", session.user.id).maybeSingle();
    profile = data;
  }
  if (!canAccessLesson(lesson, profile)) {
    const points = Number(profile?.invite_points || 0);
    const requiredPoints = proLessonIndex(lesson) * 100;
    const permanentLock = getPermanentProLocks()[lesson.slug];
    const inviteHref = session ? "/account/#invite-rewards" : "/signup/";
    root.innerHTML = `<section class="pro-gate"><p class="eyebrow">PRO COURSE / INVITE REWARD</p><h1>Unlock this lesson<span class="hero-period">.</span></h1><p>${permanentLock ? "This lesson is locked after completion until Pro access is active again." : `Each confirmed invite earns 100 points. This lesson unlocks at ${requiredPoints} points; your current balance is ${points}.`}</p><a class="button button-lime" href="${inviteHref}">${session ? "Get your invite link" : "Create an account"} <span aria-hidden="true">↗</span></a><a class="text-link" href="/courses/">Back to all courses</a></section>`;
    showToast(permanentLock ? "This pro lesson is locked until Pro is active again." : "Pro lesson locked. Earn more invite points or activate Pro.", "error");
    return;
  }
  document.title = `${lesson.title} | ${course.title} | TECHS WEB DEV SCHOOL`;
  const descriptionMeta = document.querySelector('meta[name="description"]');
  if (descriptionMeta) descriptionMeta.content = `${lesson.description} A web development lesson in ${course.title} at TechsWebDev, Kenya.`;
  const order = lessons.filter((item) => item.courseSlug === lesson.courseSlug);
  const previous = order[order.findIndex((item) => item.slug === lesson.slug) - 1];
  const next = order[order.findIndex((item) => item.slug === lesson.slug) + 1];
  let override = null;
  if (db) { const { data } = await db.from("lesson_video_overrides").select("video_id,video_title,video_channel").eq("lesson_slug", lesson.slug).maybeSingle(); override = data; }
  const videoSource = override ? { videoId: override.video_id, videoTitle: override.video_title, videoChannel: override.video_channel } : lesson;
  const videoId = /^[A-Za-z0-9_-]{11}$/.test(videoSource.videoId || "") ? videoSource.videoId : "";
  const videoTitle = videoSource.videoTitle || "";
  const videoChannel = videoSource.videoChannel || "";
  const video = videoId ? `<iframe class="video-frame" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?rel=0" title="${escapeHtml(videoTitle)} by ${escapeHtml(videoChannel)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe><p class="video-credit">Reference: <a href="https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}" target="_blank" rel="noopener noreferrer">${escapeHtml(videoTitle)} · ${escapeHtml(videoChannel)}</a></p>` : `<p class="video-credit">A lesson-specific video has not been assigned to this lesson yet.</p>`;
  root.innerHTML = `<a class="back-link" href="/courses/">← All courses</a><section class="lesson-heading"><p class="eyebrow">${escapeHtml(lesson.label)} / ${lesson.duration} MIN / ${escapeHtml(lesson.level)}</p><h1>${escapeHtml(lesson.title)}<span class="hero-period">.</span></h1><p>${escapeHtml(lesson.description)}</p></section><div class="lesson-layout"><article class="lesson-content-column"><section class="lesson-block"><p class="eyebrow">THE IDEA</p><h2>Learn it by trying it.</h2><p>${escapeHtml(lesson.description)} Make a small version first. You can always add polish once the idea works.</p></section><section class="lesson-block task-block"><p class="eyebrow">YOUR BUILD CHALLENGE</p><h2>Give it a go<span class="hero-period">.</span></h2><p>${escapeHtml(lesson.task)}</p><a class="text-link" href="/playground/?lesson=${encodeURIComponent(lesson.slug)}">Open the code playground ↗</a></section><section class="lesson-block quiz-block"><p class="eyebrow">QUICK CHECK / ${lesson.quiz.length} QUESTIONS</p><h2>Check what stuck<span class="hero-period">.</span></h2><form id="lesson-quiz" data-lesson="${escapeHtml(lesson.slug)}">${lesson.quiz.map((question, index) => `<fieldset class="quiz-question"><legend>${index + 1}. ${escapeHtml(question.question)}</legend>${question.options.map((option, optionIndex) => `<label class="quiz-option"><input type="radio" name="answer-${index}" value="${optionIndex}" required/><span>${escapeHtml(option)}</span></label>`).join("")}</fieldset>`).join("")}<button class="button button-lime" type="submit">Check my answers <span aria-hidden="true">↗</span></button><p class="form-status" id="quiz-status" role="status"></p></form></section><nav class="lesson-pagination" aria-label="Course lessons">${previous ? `<a href="/lessons/${encodeURIComponent(previous.slug)}/">← ${escapeHtml(previous.title)}</a>` : `<a href="/courses/">← ${escapeHtml(course.title)}</a>`}${next ? `<a href="/lessons/${encodeURIComponent(next.slug)}/">Next: ${escapeHtml(next.title)} →</a>` : `<a href="/courses/">Course complete →</a>`}</nav></article><aside class="lesson-aside"><p class="eyebrow">A HELPFUL REFERENCE</p>${video}<div class="lesson-progress-box"><span class="progress-mark">✳</span><p>Pass the check to save progress. You need 70% to complete this lesson.</p></div><a class="pro-inline-link" href="/tutor/">Want a hint? Ask the AI tutor ↗</a></aside></div>`;
  root.innerHTML = `<a class="back-link" href="/courses/">← All courses</a><section class="lesson-heading"><p class="eyebrow">${escapeHtml(lesson.label)} / ${lesson.duration} MIN / ${escapeHtml(lesson.level)}</p><h1>${escapeHtml(lesson.title)}<span class="hero-period">.</span></h1><p>${escapeHtml(lesson.description)}</p></section><div class="lesson-layout"><article class="lesson-content-column"><section class="lesson-block"><p class="eyebrow">THE IDEA</p><h2>Learn it by trying it.</h2><p>${escapeHtml(lesson.description)} Make a small version first. You can always add polish once the idea works.</p></section><section class="lesson-block task-block"><p class="eyebrow">YOUR BUILD CHALLENGE</p><h2>Give it a go<span class="hero-period">.</span></h2><p>${escapeHtml(lesson.task)}</p><a class="text-link" href="/playground/?lesson=${encodeURIComponent(lesson.slug)}">Open the code playground ↗</a></section><section class="lesson-block quiz-block"><p class="eyebrow">QUICK CHECK / ${lesson.quiz.length} QUESTIONS</p><h2>Check what stuck<span class="hero-period">.</span></h2><form id="lesson-quiz" data-lesson="${escapeHtml(lesson.slug)}">${lesson.quiz.map((question, index) => `<fieldset class="quiz-question"><legend>${index + 1}. ${escapeHtml(question.question)}</legend>${question.options.map((option, optionIndex) => `<label class="quiz-option"><input type="radio" name="answer-${index}" value="${optionIndex}" required/><span>${escapeHtml(option)}</span></label>`).join("")}</fieldset>`).join("")}<button class="button button-lime" type="submit">Check my answers <span aria-hidden="true">↗</span></button><p class="form-status" id="quiz-status" role="status"></p></form></section><nav class="lesson-pagination" aria-label="Course lessons">${previous ? `<a href="/lessons/${encodeURIComponent(previous.slug)}/">← ${escapeHtml(previous.title)}</a>` : `<a href="/courses/">← ${escapeHtml(course.title)}</a>`}${next ? `<a href="/lessons/${encodeURIComponent(next.slug)}/">Next: ${escapeHtml(next.title)} →</a>` : `<a href="/courses/">Course complete →</a>`}</nav></article><aside class="lesson-aside"><p class="eyebrow">A HELPFUL REFERENCE</p>${video}<div class="lesson-progress-box"><span class="progress-mark">✳</span><p>Pass the check to save progress. You need 70% to complete this lesson.</p></div><a class="pro-inline-link" href="/tutor/">Want a hint? Ask the AI tutor ↗</a></aside></div>`;
  const teachingBlock = document.createElement("section");
  teachingBlock.className = "lesson-block teaching-block";
  const lessonNotes = typeof course.lessonNotes === "string" ? course.lessonNotes : "";
  const exampleBlock = typeof course.example === "string" && course.example.trim()
    ? `<pre class="lesson-example"><code>${escapeHtml(course.example)}</code></pre>`
    : "";
  teachingBlock.innerHTML = `<p class="eyebrow">LESSON NOTES</p><h2>Here's the idea to carry forward.</h2>${lessonNotes ? `<p>${escapeHtml(lessonNotes)}</p>` : ""}${exampleBlock}`;
  root.querySelector(".lesson-content-column > .lesson-block").after(teachingBlock);
  try { window.TWD_enhanceLesson?.(lesson, course, root); } catch (error) { console.warn("Lesson extras unavailable:", error); }
  document.querySelector("#lesson-quiz").addEventListener("submit", submitQuiz);
  const savedProgress = (await readProgress())[lesson.slug];
  if (savedProgress?.completed) document.querySelector(".lesson-progress-box p").textContent = `Lesson complete. Your best mark is ${savedProgress.best_score}%. Your progress is saved.`;
}

function markQuiz(form, results) {
  [...form.querySelectorAll(".quiz-question")].forEach((fieldset, index) => {
    const ok = results[index];
    fieldset.classList.toggle("is-right", ok === true);
    fieldset.classList.toggle("is-wrong", ok === false);
    fieldset.querySelector(".quiz-verdict")?.remove();
    const note = document.createElement("p");
    note.className = "quiz-verdict";
    note.textContent = ok ? "✓ Correct" : "✗ Not quite. Re-read the lesson notes above and try this one again.";
    fieldset.append(note);
  });
}

async function submitQuiz(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const slug = form.dataset.lesson;
  const lesson = lessonFor(slug);
  const answers = lesson.quiz.map((_question, index) => Number(new FormData(form).get(`answer-${index}`)));
  const status = document.querySelector("#quiz-status");
  const button = form.querySelector("button[type=submit]");
  if (!db) {
    setMessage(status, "Marking needs Supabase setup. Your answers are not sent anywhere yet.", true);
    return;
  }
  button.disabled = true;
  setMessage(status, "Checking your answers…");
  // 1) Practice marks for everyone, with a tick or cross per question (the answer key never leaves the server).
  let practice = null;
  const preview = await db.rpc("grade_preview", { p_lesson_slug: slug, p_answers: answers });
  if (!preview.error) { practice = Array.isArray(preview.data) ? preview.data[0] : preview.data; markQuiz(form, practice.results || []); }
  // 2) Signed-in learners also save progress.
  if (!session) {
    button.disabled = false;
    if (practice) setMessage(status, `You scored ${practice.score}%. ${practice.score >= 70 ? "That is a pass!" : "Review the ✗ questions and try again."} Sign in to save your progress and earn certificates.`);
    else setMessage(status, hasCloudConfig ? "Sign in to save marks and course progress." : "Cloud progress needs Supabase setup.", true);
    if (practice && practice.score >= 70) showToast("Nice work! Sign in to save this lesson.", "success");
    return;
  }
  const { data, error } = await db.rpc("complete_lesson", { p_lesson_slug: slug, p_answers: answers });
  button.disabled = false;
  if (error) {
    setMessage(status, error.message, true);
    showToast(error.message, "error");
    return;
  }
  const result = Array.isArray(data) ? data[0] : data;
  if (result.passed) {
    window.TWD_progress?.record(slug, result.score);
    const locks = getPermanentProLocks();
    if (courseFor(lesson.courseSlug)?.category === "professional") {
      locks[lesson.slug] = true;
      savePermanentProLocks(locks);
      showToast("Lesson complete. This Pro lesson is now locked until Pro access is active again.", "info");
    } else {
      showToast("Lesson complete. Progress saved.", "success");
    }
  } else {
    showToast(`You scored ${result.score}%. Try again for a pass mark.`, "info");
  }
  setMessage(status, result.passed ? `You scored ${result.score}%. Lesson complete. Your progress is saved.` : `You scored ${result.score}%. Review the ✗ questions and try again; 70% is needed to pass.`);
}

async function initPlayground() {
  const htmlEditor = document.querySelector("#editor-html");
  if (!htmlEditor) return;
  const cssEditor = document.querySelector("#editor-css");
  const jsEditor = document.querySelector("#editor-js");
  const frame = document.querySelector("#code-preview");
  const status = document.querySelector(".playground-footnote");
  status?.setAttribute("role", "status");
  const key = "techswebdev-playground-code";
  const sample = { html: "<main>\n  <p class=\"eyebrow\">A SMALL IDEA</p>\n  <h1>Hello, web.</h1>\n  <p>Change something and make it yours.</p>\n  <button id=\"try-it\">Try me</button>\n</main>", css: "body { font-family: system-ui, sans-serif; padding: 2rem; color: #17201d; }\nmain { max-width: 32rem; margin: 3rem auto; }\nbutton { padding: .7rem 1rem; border: 0; background: #d8fa66; cursor: pointer; }", js: "document.querySelector('#try-it').addEventListener('click', () => {\n  document.querySelector('h1').textContent = 'You made this.';\n});" };
  const render = (values) => {
    const source = `<!doctype html><html><head><meta charset="utf-8"><script>(function(){var s=function(t,a){try{parent.postMessage({twd:1,type:t,text:Array.prototype.map.call(a,function(x){try{return typeof x===\"object\"?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(\" \")},\"*\")}catch(e){}};[\"log\",\"info\",\"warn\",\"error\"].forEach(function(k){var o=console[k];console[k]=function(){s(k,arguments);o.apply(console,arguments)}});addEventListener(\"error\",function(e){s(\"error\",[e.message])})})();<\/script><style>${values.css.replace(/<\/style/gi, "<\\/style")}</style></head><body>${values.html}<script>try { ${values.js.replace(/<\/script/gi, "<\\/script")} } catch (error) { document.body.insertAdjacentHTML('beforeend', '<pre></pre>'); document.querySelector('pre').textContent = error.message; }<\/script></body></html>`;
    frame.srcdoc = source;
    try { localStorage.setItem(key, JSON.stringify(values)); } catch { /* The preview still runs without storage. */ }
    if (db && session) {
      db.from("playground_projects").upsert({ user_id: session.user.id, html_code: values.html, css_code: values.css, javascript_code: values.js, updated_at: new Date().toISOString() }, { onConflict: "user_id" })
        .then(({ error }) => { if (status) status.textContent = error ? "Draft saved here, but account sync failed. Try again after checking your connection." : "Draft saved to your account. The preview is sandboxed."; });
    }
  };
  let saved = sample;
  try { saved = { ...sample, ...JSON.parse(localStorage.getItem(key) || "{}") }; } catch { /* Use the starter code when saved data is invalid. */ }
  if (db && session) {
    const { data } = await db.from("playground_projects").select("html_code,css_code,javascript_code").eq("user_id", session.user.id).maybeSingle();
    if (data) saved = { html: data.html_code, css: data.css_code, js: data.javascript_code };
    if (status) status.textContent = data ? "Your draft syncs to your account when you run it. The preview is sandboxed." : "Run the preview to save this draft to your account. The preview is sandboxed.";
  } else if (status) {
    status.textContent = "Drafts are saved in this browser. Sign in to sync them across devices. The preview is sandboxed.";
  }
  htmlEditor.value = saved.html;
  cssEditor.value = saved.css;
  jsEditor.value = saved.js;
  const run = () => render({ html: htmlEditor.value, css: cssEditor.value, js: jsEditor.value });
  document.querySelector("#run-code").addEventListener("click", run);
  document.querySelector("#reset-code").addEventListener("click", () => {
    htmlEditor.value = sample.html;
    cssEditor.value = sample.css;
    jsEditor.value = sample.js;
    run();
  });
  const requestedLesson = lessonFor(new URLSearchParams(location.search).get("lesson"));
  if (requestedLesson) {
    const message = document.createElement("p");
    message.className = "playground-task";
    message.textContent = `Challenge: ${requestedLesson.task}`;
    document.querySelector(".playground-shell").prepend(message);
  }
  run();
}

async function initAuthForms() {
  const signup = document.querySelector("#signup-form");
  const login = document.querySelector("#login-form");
  const addGoogleSignIn = (form, statusId) => {
    if (!form) return;
    const googleButton = document.createElement("button");
    googleButton.className = "button google-button";
    googleButton.type = "button";
    googleButton.innerHTML = `<svg class="google-mark" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6v5h6.6c3.9-3.6 6.1-8.8 6.1-14.7Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.2A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.6 27.8a12 12 0 0 1 0-7.6V15H5.8a20 20 0 0 0 0 18Z"/><path fill="#EA4335" d="M24 11.8c3 0 5.7 1 7.8 3l5.8-5.8C34.1 5.7 29.5 4 24 4A20 20 0 0 0 5.8 15l6.8 5.2c1.6-4.8 6.1-8.4 11.4-8.4Z"/></svg><span>Continue with Google</span>`;
    const divider = document.createElement("p");
    divider.className = "auth-separator";
    divider.textContent = "OR USE EMAIL AND PASSWORD";
    form.before(googleButton, divider);
    googleButton.addEventListener("click", async () => {
      const status = document.querySelector(statusId);
      if (!db) return setMessage(status, "Google sign-in needs Supabase setup. See the deployment guide.", true);
      googleButton.disabled = true;
      setMessage(status, "Connecting to Google…");
      const redirectTo = new URL("/account/", location.href);
      const invitedBy = inviteFromUrl();
      if (invitedBy) redirectTo.searchParams.set("invite", invitedBy);
      const { error } = await db.auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirectTo.href } });
      if (error) {
        googleButton.disabled = false;
        setMessage(status, error.message, true);
      }
    });
  };
  addGoogleSignIn(signup, "#signup-status");
  addGoogleSignIn(login, "#login-status");
  if (signup) signup.addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = document.querySelector("#signup-status");
    if (!db) return setMessage(status, "Accounts need Supabase setup. Follow the deployment guide to connect authentication.", true);
    const form = new FormData(signup);
    const invitedBy = inviteFromUrl();
    const userMetadata = { display_name: String(form.get("name")).trim() };
    if (invitedBy) userMetadata.invited_by = invitedBy;
    const emailRedirectTo = new URL("/account/", location.href);
    if (invitedBy) emailRedirectTo.searchParams.set("invite", invitedBy);
    const { data, error } = await db.auth.signUp({ email: String(form.get("email")).trim(), password: String(form.get("password")), options: { data: userMetadata, emailRedirectTo: emailRedirectTo.href } });
    if (!error && data.session) {
      location.href = emailRedirectTo.href;
      return;
    }
    setMessage(status, error ? error.message : "Check your email to confirm your account, then sign in.", Boolean(error));
  });
  if (login) login.addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = document.querySelector("#login-status");
    if (!db) return setMessage(status, "Accounts need Supabase setup. Follow the deployment guide to connect authentication.", true);
    const form = new FormData(login);
    const { error } = await db.auth.signInWithPassword({ email: String(form.get("email")).trim(), password: String(form.get("password")) });
    if (error) {
      const isInvalidCredentials = error.message.toLowerCase().includes("invalid login credentials");
      return setMessage(status, isInvalidCredentials ? "We couldn't sign you in. If you're new here, create an account; otherwise check your password and try again." : error.message, true);
    }
    location.href = "/account/";
  });
}

async function renderAccount() {
  const root = document.querySelector("#account-content");
  if (!root) return;
  if (!db || !session) {
    root.innerHTML = `<section class="account-empty"><p>Sign in to view synced progress. Accounts require Supabase configuration.</p><a class="button button-lime" href="/login/">Sign in ↗</a></section>`;
    return;
  }
  document.querySelector("#account-email").textContent = session.user.email;
  const invitedBy = inviteFromUrl();
  let referralError = null;
  if (invitedBy && invitedBy !== session.user.id) {
    const { error } = await db.rpc("claim_referral", { p_inviter_id: invitedBy });
    referralError = error?.message || null;
  }
  const [{ data: profile }, { data: progress }, { data: certificates }] = await Promise.all([
    db.from("profiles").select("display_name,is_pro,invite_points").eq("id", session.user.id).maybeSingle(),
    db.from("lesson_progress").select("lesson_slug,best_score,completed").eq("user_id", session.user.id),
    db.from("certificates").select("id,course_title,issued_at").eq("user_id", session.user.id)
  ]);
  const inviteLink = `${location.origin}/invite=${session.user.id}`;
  if (window.renderLearnerPortal) {
    await window.renderLearnerPortal({ root, db, session, profile, progress, certificates, courses, lessons, referralError, inviteLink });
    return;
  }
  const done = (progress || []).filter((row) => row.completed).length;
  const name = profile?.display_name || session.user.user_metadata?.display_name || session.user.user_metadata?.full_name || session.user.user_metadata?.name || session.user.email;
  const invitePoints = Number(profile?.invite_points || 0);
  const unlockedProLessons = Math.min(3, Math.floor(invitePoints / 100));
  root.innerHTML = `<div class="account-welcome"><div><p class="eyebrow">SIGNED IN AS</p><h2>${escapeHtml(name)}</h2><p>${profile?.is_pro ? "PRO MEMBER" : "LEARNER ACCOUNT"}</p></div><button class="small-button" id="sign-out" type="button">Sign out</button></div><div class="account-stats"><div><strong>${done}</strong><span>LESSONS PASSED</span></div><div><strong>${lessons.length ? Math.round(done / lessons.length * 100) : 0}%</strong><span>OVERALL PROGRESS</span></div><div><strong>${(certificates || []).length}</strong><span>CERTIFICATES</span></div></div><div class="account-links"><a href="/courses/">Keep learning <span>↗</span></a><a href="/certificates/">Your certificates <span>↗</span></a><a href="/pro/">${profile?.is_pro ? "Pro access active" : "Explore Pro"} <span>↗</span></a></div><section class="account-danger"><div><h3>Delete account</h3><p>This permanently removes your saved progress, drafts, tutor sessions, and certificates.</p></div><button class="small-button" id="delete-account" type="button">Delete my account</button></section><p class="form-status" id="account-action-status" role="status"></p>`;
  root.querySelector(".account-links").insertAdjacentHTML("afterend", `<section class="account-invite" id="invite-rewards"><div><h3>Invite friends, earn Pro access</h3><p>${invitePoints} points · ${Math.floor(invitePoints / 100)} confirmed invites · ${unlockedProLessons} of 3 Pro lessons unlocked</p><p>Earn 100 points for every new account that confirms its email. Each 100 points unlocks another Pro lesson.</p><input class="invite-link" id="invite-link" value="${escapeHtml(inviteLink)}" readonly aria-label="Your personal invite link"/></div><button class="small-button" id="share-invite" type="button">Copy invite link</button></section>`);
  if (location.hash === "#invite-rewards") root.querySelector("#invite-rewards").scrollIntoView({ block: "center" });
  if (window.renderDashboard) window.renderDashboard(root, db);
  if (referralError) setMessage(document.querySelector("#account-action-status"), `Invite points were not applied: ${referralError}`, true);
  document.querySelector("#sign-out").addEventListener("click", async () => { await db.auth.signOut(); location.href = "/"; });
  document.querySelector("#share-invite").addEventListener("click", async () => {
    const status = document.querySelector("#account-action-status");
    try {
      await navigator.clipboard.writeText(inviteLink);
      setMessage(status, "Invite link copied.");
    } catch {
      const inviteInput = document.querySelector("#invite-link");
      inviteInput.select();
      const copied = document.execCommand("copy");
      setMessage(status, copied ? "Invite link copied." : "Select and copy your invite link above.", !copied);
    }
  });
  document.querySelector("#delete-account").addEventListener("click", async () => {
    if (!window.confirm("Permanently delete your TechsWebDev account and saved data? This cannot be undone.")) return;
    const status = document.querySelector("#account-action-status");
    const { data } = await db.auth.getSession();
    try {
      const result = await fetch("/api/delete-account", { method: "POST", headers: { Authorization: `Bearer ${data.session.access_token}` } });
      const payload = await result.json();
      if (!result.ok) return setMessage(status, payload.error || "The account could not be deleted.", true);
      await db.auth.signOut();
      location.href = "/";
    } catch {
      setMessage(status, "The account could not be deleted. Check your connection and try again.", true);
    }
  });
}

async function renderCertificates() {
  const root = document.querySelector("#certificate-content");
  if (!root) return;
  if (!db || !session) {
    root.innerHTML = `<section class="account-empty"><p>Sign in to generate or view your certificates.</p><a class="button button-lime" href="/login/">Sign in ↗</a></section>`;
    return;
  }
  const [{ data: profile }, { data: certificates }] = await Promise.all([
    db.from("profiles").select("display_name,is_pro").eq("id", session.user.id).maybeSingle(),
    db.from("certificates").select("id,course_slug,course_title,issued_at,certificate_number,revoked_at").eq("user_id", session.user.id).order("issued_at", { ascending: false })
  ]);
  if (!profile?.is_pro) {
    root.innerHTML = `<section class="account-empty"><p class="eyebrow">PRO ACCESS REQUIRED</p><h2>Certificates unlock with Pro.</h2><p>Complete a course and Pro access will let you generate a printable certificate. Checkout is not active yet.</p><a class="button button-lime" href="/pro/">See the Pro plan ↗</a></section>`;
    return;
  }
  root.innerHTML = `<div class="certificate-grid">${courses.map((course) => {
    const certificate = (certificates || []).find((item) => item.course_slug === course.slug);
    return `<article class="certificate-card"><span class="lesson-tag ${course.color}">${course.label}</span><h2>${escapeHtml(course.title)}</h2>${certificate ? `<p>Issued ${new Date(certificate.issued_at).toLocaleDateString()}</p><a class="button button-lime" href="/certificates/?id=${encodeURIComponent(certificate.id)}">View certificate ↗</a>` : `<button class="small-button issue-certificate" data-course="${course.slug}" type="button">Check course & issue</button>`}</article>`;
  }).join("")}</div><p class="form-status" id="certificate-status" role="status"></p>`;
  root.querySelectorAll(".issue-certificate").forEach((button) => button.addEventListener("click", async () => {
    button.disabled = true;
    const { error } = await db.rpc("issue_certificate", { p_course_slug: button.dataset.course });
    if (error) {
      setMessage(document.querySelector("#certificate-status"), error.message, true);
      button.disabled = false;
      return;
    }
    renderCertificates();
  }));
  const certId = new URLSearchParams(location.search).get("id");
  if (certId) {
    const certificate = (certificates || []).find((item) => item.id === certId);
    if (!certificate) return;
    const name = profile.display_name || session.user.email;
    const site = await (window.TWD_SITE_READY || Promise.resolve({}));
    const certCfg = (site.settings && site.settings.certificate) || {};
    const sigs = certCfg.show_signatures === false ? [] : (site.signatures || []).filter((x) => /^https:\/\//.test(x.url)).slice(0, 2);
    const signBlock = sigs.length ? sigs.map((x) => `<span class="cert-sign"><img src="${escapeHtml(x.url)}" alt="Signature of ${escapeHtml(x.name)}" loading="lazy"/><br/>${escapeHtml(x.name)}<br/><small>${escapeHtml(x.title || "")}</small></span>`).join("") : `<span>LENNY MURIUKI<br/><small>DECAN KONNECT TECHNOLOGIES · KENYA</small></span>`;
    root.innerHTML = `<article class="certificate-paper"><p class="eyebrow">TECHSWEBDEV / COURSE COMPLETION</p><div class="certificate-mark">TW.</div><h2>Certificate of<br/>Completion</h2><p class="certificate-presented">This recognizes</p><h3>${escapeHtml(name)}</h3><p class="certificate-presented">for completing the learning path</p><h4>${escapeHtml(certificate.course_title)}</h4><div class="certificate-footer">${signBlock}<span>CERTIFICATE NO.<br/><small>${escapeHtml(certificate.certificate_number || certificate.id)}</small></span></div>${certificate.certificate_number ? `<p class="certificate-presented">Verify at ${escapeHtml(location.origin)}/verify/${escapeHtml(certificate.certificate_number)}/ · Course-completion certificate issued by TECHS WEB DEV SCHOOL; not an accredited qualification.${certCfg.note ? " " + escapeHtml(certCfg.note) : ""}</p>` : ""}${certificate.revoked_at ? `<p><strong>This certificate has been revoked.</strong></p>` : ""}<button class="button button-lime no-print" type="button" onclick="window.print()">Print / save PDF ↗</button></article>`;
  }
}

async function initTutor() {
  const form = document.querySelector("#tutor-form");
  if (!form) return;
  await initTutorResources();
  const topicSelect = document.querySelector("#tutor-topic");
  topicSelect.innerHTML = courses.map((course) => `<option value="${course.slug}">${escapeHtml(course.title)}</option>`).join("");
  try {
    const wanted = new URLSearchParams(location.search).get("lesson");
    const owner = courses.find((c) => c.lessons.some((l) => l.slug === wanted));
    if (owner) topicSelect.value = owner.slug;
  } catch (_) {}
  const status = document.querySelector("#tutor-status");
  const chat = document.querySelector("#chat-log");
  if (!db || !session) {
    status.textContent = hasCloudConfig ? "Sign in to save tutor sessions and ask questions." : "Configure Supabase and the Gemini API in Vercel to enable tutoring.";
  } else {
    const privacyNote = document.createElement("p");
    privacyNote.className = "tutor-disclaimer tutor-privacy-note";
    privacyNote.textContent = "Tutor messages are sent to Google Gemini and saved to your account. Please do not include passwords or sensitive personal information.";
    document.querySelector(".tutor-disclaimer")?.after(privacyNote);
    const { data } = await db.from("tutor_messages").select("role,content,score,created_at").eq("user_id", session.user.id).order("created_at", { ascending: true }).limit(24);
    if (data?.length) {
      chat.innerHTML = data.map((item) => `<article class="chat-message ${item.role === "user" ? "learner-message" : "tutor-message"}"><span class="message-label">${item.role === "user" ? "YOU" : `TUTOR${item.score === null ? "" : ` / ${item.score} MARK`}`}</span><p>${escapeHtml(item.content)}</p></article>`).join("");
      chat.scrollTop = chat.scrollHeight;
    }
    status.textContent = "Up to 30 questions each day. Your session is saved.";
  }
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!db || !session) {
      status.textContent = "Sign in, then configure Supabase and Gemini to use the tutor.";
      return;
    }
    if (location.protocol === "file:") {
      status.textContent = "AI tutor needs the Vercel API to run. Open the site with `vercel dev` or deploy it to Vercel so the /api/tutor route is available.";
      return;
    }
    const input = document.querySelector("#tutor-question");
    const question = input.value.trim();
    if (!question) return;
    const course = courseFor(topicSelect.value);
    const lessonSlug = lessonFor(new URLSearchParams(location.search).get("lesson"))?.slug || null;
    const lessonContext = lessonSlug ? `${lessonFor(lessonSlug).title}. ${(window.TWD_CONTENT || {})[lessonSlug]?.concept || ""}` : "";
    const userMessage = document.createElement("article");
    userMessage.className = "chat-message learner-message";
    userMessage.innerHTML = `<span class="message-label">YOU</span><p></p>`;
    userMessage.querySelector("p").textContent = question;
    chat.append(userMessage);
    input.value = "";
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    status.textContent = "Your tutor is thinking…";
    try {
      const { data: sessionData } = await db.auth.getSession();
      const response = await fetch("/api/tutor", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${sessionData.session.access_token}` }, body: JSON.stringify({ question, topic: course?.title || "web development", context: lessonContext, lessonSlug }) });
      let payload = {};
      try {
        payload = await response.json();
      } catch {
        payload = { error: "The tutor API is not available. Run the app with Vercel or `vercel dev` so /api/tutor is served." };
      }
      if (!response.ok) {
        throw new Error(payload.error || "The tutor could not reply. Check the Vercel environment and Supabase setup.");
      }
      const reply = document.createElement("article");
      reply.className = "chat-message tutor-message";
      reply.innerHTML = `<span class="message-label">TECHSWEBDEV TUTOR / ${payload.score}/100</span><p></p>`;
      reply.querySelector("p").textContent = `${payload.feedback}\n\nHint: ${payload.hint}\n\nNext question: ${payload.nextQuestion}`;
      chat.append(reply);
      status.textContent = payload.historySaved === false
        ? "Your tutor replied, but this message could not be saved to your session. You can still ask a follow-up."
        : "Session saved. You can ask a follow-up.";
      chat.scrollTop = chat.scrollHeight;
    } catch (error) {
      status.textContent = error.message || "The tutor is unavailable right now.";
    } finally {
      button.disabled = false;
    }
  });
}

async function initTutorResources() {
  const main = document.querySelector("main.inner-page");
  if (!main) return;
  main.insertAdjacentHTML("beforeend", `<section class="tutor-library" aria-labelledby="resource-heading"><div class="resource-heading"><div><p class="eyebrow">LEARNING LIBRARY</p><h2 id="resource-heading">Videos &amp; documents</h2></div><p id="resource-status" class="form-status" role="status">Loading learning resources...</p></div><div class="resource-player" id="resource-player"><p>Select a video to start watching, or open a document from the library.</p></div><div class="resource-list" id="resource-list" aria-live="polite"></div></section><section class="tutor-admin" id="tutor-admin" hidden aria-labelledby="admin-heading"><div class="resource-heading"><div><p class="eyebrow">ADMINISTRATION</p><h2 id="admin-heading">Publish a resource</h2></div></div><form id="resource-upload-form" class="resource-upload-form"><label>Title<input name="title" maxlength="160" required/></label><label>Description<textarea name="description" maxlength="1200" rows="3"></textarea></label><label>Resource type<select name="resource_type" id="resource-type"><option value="video">Video</option><option value="document">Document</option></select></label><label>Video or document<input name="file" id="resource-file" type="file" accept="video/mp4,video/webm,video/quicktime,.pdf,.doc,.docx,.ppt,.pptx" required/></label><label id="thumbnail-field">Video thumbnail (optional)<input name="thumbnail" id="resource-thumbnail" type="file" accept="image/jpeg,image/png,image/webp"/></label><button class="button button-lime" type="submit">Upload resource</button><p id="resource-upload-status" class="form-status" role="status"></p></form></section>`);

  const status = document.querySelector("#resource-status");
  const resourceList = document.querySelector("#resource-list");
  const player = document.querySelector("#resource-player");
  const adminPanel = document.querySelector("#tutor-admin");
  const uploadForm = document.querySelector("#resource-upload-form");
  const uploadStatus = document.querySelector("#resource-upload-status");
  const typeSelect = document.querySelector("#resource-type");
  let isAdmin = false;
  let resources = [];

  const publicUrl = (path) => path ? db?.storage.from("tutor-resources").getPublicUrl(path).data.publicUrl || "" : "";
  const renderResources = () => {
    if (!resources.length) {
      resourceList.innerHTML = `<p class="resource-empty">No learning resources have been published yet.</p>`;
      return;
    }
    resourceList.innerHTML = resources.map((resource) => {
      const imageUrl = publicUrl(resource.thumbnail_path);
      const fileUrl = publicUrl(resource.file_path);
      const content = resource.resource_type === "video"
        ? `<button class="resource-thumb" type="button" data-play-resource="${escapeHtml(resource.id)}" aria-label="Play ${escapeHtml(resource.title)}">${imageUrl ? `<img src="${escapeHtml(imageUrl)}" alt="" loading="lazy"/>` : `<span aria-hidden="true">PLAY</span>`}<span class="resource-play-icon" aria-hidden="true">▶</span></button>`
        : `<a class="resource-thumb resource-document-thumb" href="${escapeHtml(fileUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeHtml(resource.title)}"><span aria-hidden="true">DOC</span></a>`;
      return `<article class="resource-item">${content}<div class="resource-copy"><span class="message-label">${resource.resource_type === "video" ? "VIDEO" : "DOCUMENT"}</span><h3>${escapeHtml(resource.title)}</h3><p>${escapeHtml(resource.description || "")}</p></div>${resource.resource_type === "document" ? `<a class="resource-open" href="${escapeHtml(fileUrl)}" target="_blank" rel="noopener noreferrer">Open document ↗</a>` : ""}${isAdmin ? `<button class="small-button resource-delete" type="button" data-delete-resource="${escapeHtml(resource.id)}">Delete</button>` : ""}</article>`;
    }).join("");
  };

  const loadResources = async () => {
    if (!db) {
      status.textContent = "Learning resources need Supabase setup.";
      resourceList.innerHTML = "";
      return;
    }
    const { data, error } = await db.from("tutor_resources").select("id,title,description,resource_type,file_path,thumbnail_path,created_at").order("created_at", { ascending: false });
    if (error) {
      status.textContent = "Could not load resources. Run the latest Supabase schema setup.";
      resourceList.innerHTML = "";
      return;
    }
    resources = data || [];
    status.textContent = resources.length ? `${resources.length} resource${resources.length === 1 ? "" : "s"} available.` : "New videos and documents will appear here.";
    renderResources();
  };

  if (db && session) {
    const { data: profile } = await db.from("profiles").select("is_admin").eq("id", session.user.id).maybeSingle();
    isAdmin = Boolean(profile?.is_admin);
    adminPanel.hidden = !isAdmin;
  }
  await loadResources();

  typeSelect.addEventListener("change", () => {
    const video = typeSelect.value === "video";
    document.querySelector("#resource-file").accept = video ? "video/mp4,video/webm,video/quicktime" : ".pdf,.doc,.docx,.ppt,.pptx";
    document.querySelector("#thumbnail-field").hidden = !video;
    document.querySelector("#resource-thumbnail").required = false;
  });

  uploadForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!db || !session || !isAdmin) {
      uploadStatus.textContent = "An administrator account is required to publish resources.";
      return;
    }
    const values = new FormData(uploadForm);
    const file = values.get("file");
    const thumbnail = values.get("thumbnail");
    const resourceType = String(values.get("resource_type"));
    const maxBytes = resourceType === "video" ? 250 * 1024 * 1024 : 25 * 1024 * 1024;
    if (!(file instanceof File) || file.size > maxBytes) {
      uploadStatus.textContent = `Choose a file smaller than ${resourceType === "video" ? "250 MB" : "25 MB"}.`;
      return;
    }
    if (thumbnail instanceof File && thumbnail.size > 8 * 1024 * 1024) {
      uploadStatus.textContent = "Choose a thumbnail smaller than 8 MB.";
      return;
    }
    const safeName = (item) => item.name.toLowerCase().replace(/[^a-z0-9._-]/g, "-");
    const filePath = `${session.user.id}/${crypto.randomUUID()}-${safeName(file)}`;
    const thumbnailPath = resourceType === "video" && thumbnail instanceof File && thumbnail.size
      ? `${session.user.id}/${crypto.randomUUID()}-${safeName(thumbnail)}`
      : null;
    const submitButton = uploadForm.querySelector("button[type=submit]");
    submitButton.disabled = true;
    uploadStatus.classList.remove("is-error");
    uploadStatus.textContent = "Uploading resource...";
    try {
      const storage = db.storage.from("tutor-resources");
      const { error: fileError } = await storage.upload(filePath, file, { contentType: file.type, upsert: false });
      if (fileError) throw fileError;
      if (thumbnailPath) {
        const { error: thumbnailError } = await storage.upload(thumbnailPath, thumbnail, { contentType: thumbnail.type, upsert: false });
        if (thumbnailError) {
          await storage.remove([filePath]);
          throw thumbnailError;
        }
      }
      const { error: insertError } = await db.from("tutor_resources").insert({
        title: String(values.get("title")).trim(),
        description: String(values.get("description") || "").trim(),
        resource_type: resourceType,
        file_path: filePath,
        thumbnail_path: thumbnailPath,
        created_by: session.user.id
      });
      if (insertError) {
        await storage.remove([filePath, ...(thumbnailPath ? [thumbnailPath] : [])]);
        throw insertError;
      }
      uploadForm.reset();
      typeSelect.dispatchEvent(new Event("change"));
      uploadStatus.textContent = "Resource published for learners.";
      await loadResources();
    } catch (error) {
      uploadStatus.textContent = error.message || "Upload failed. Check the file type and Supabase storage setup.";
      uploadStatus.classList.add("is-error");
    } finally {
      submitButton.disabled = false;
    }
  });

  resourceList.addEventListener("click", async (event) => {
    const playButton = event.target.closest("[data-play-resource]");
    if (playButton) {
      const resource = resources.find((item) => item.id === playButton.dataset.playResource);
      if (!resource) return;
      const video = document.createElement("video");
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.src = publicUrl(resource.file_path);
      if (resource.thumbnail_path) video.poster = publicUrl(resource.thumbnail_path);
      video.setAttribute("aria-label", resource.title);
      player.replaceChildren(video);
      player.scrollIntoView({ behavior: "smooth", block: "nearest" });
      video.play().catch(() => {});
      return;
    }
    const deleteButton = event.target.closest("[data-delete-resource]");
    if (deleteButton && isAdmin && confirm("Delete this resource for all learners?")) {
      const resource = resources.find((item) => item.id === deleteButton.dataset.deleteResource);
      if (!resource) return;
      const { error } = await db.from("tutor_resources").delete().eq("id", resource.id);
      if (error) {
        status.textContent = "Could not delete this resource.";
        return;
      }
      const paths = [resource.file_path, resource.thumbnail_path].filter(Boolean);
      if (paths.length) await db.storage.from("tutor-resources").remove(paths);
      status.textContent = "Resource deleted.";
      await loadResources();
    }
  });
}

function initHome() {
  const oldIds = { "first-page": "html-structure", "make-it-yours": "css-type-color", "prompt-prototype": "vibe-idea-prompt", "page-respond": "js-events", "mini-portfolio": "project-portfolio", "debug-sidekick": "vibe-debug" };
  document.querySelectorAll(".lesson-open[data-lesson]").forEach((button) => {
    const nextSlug = oldIds[button.dataset.lesson];
    if (nextSlug) button.addEventListener("click", () => { location.href = `/lessons/${encodeURIComponent(nextSlug)}/`; });
  });
  const main = document.querySelector("main");
  if (main && !document.querySelector(".home-path-links")) {
    const section = document.createElement("section");
    section.className = "home-path-links";
    const pathCard = (slug, step, blurb) => { const c = courses.find((x) => x.slug === slug); return c ? `<a class="path-card" href="/courses/${c.slug}/"><span class="path-step">STEP ${step}</span><h3>${escapeHtml(c.title)}</h3><p>${escapeHtml(blurb)}</p><span class="path-meta">${c.lessons.length} lessons ↗</span></a>` : ""; };
    section.innerHTML = `<p class="eyebrow">YOUR LEARNING DESK</p><h2>Every lesson has a next step<span class="hero-period">.</span></h2><p>Pick up where you are: follow the path from structure to style to behaviour, experiment in the code playground, or ask the tutor to help you reason through a challenge.</p><div class="path-cards">${pathCard("html-foundations", 1, "Structure: the skeleton of every page.")}${pathCard("css-essentials", 2, "Style: layout, colour, responsive design.")}${pathCard("javascript-essentials", 3, "Behaviour: events, data and real apps.")}</div><div class="home-path-actions"><a class="button button-lime" href="/courses/">Browse all ${lessons.length} lessons ↗</a><a class="text-link" href="/playground/">Open playground ↗</a><a class="text-link" href="/references/">Reference library ↗</a><a class="text-link" href="/tutor/">Meet your tutor ↗</a></div><p class="school-byline">A learning project by Lenny Muriuki · Decan Konnect Technologies · Kenya</p>`;
    main.append(section);
  }
}

function syncSeo() {
  const upsertMeta = (selector, content) => {
    let element = document.querySelector(selector);
    if (!element) {
      element = document.createElement("meta");
      const [, attribute, name] = selector.match(/^meta\[(name|property)="([^"]+)"\]$/);
      element.setAttribute(attribute, name);
      document.head.append(element);
    }
    element.content = content;
  };
  const description = document.querySelector('meta[name="description"]')?.content || "Learn web development by making things at TechsWebDev.";
  upsertMeta('meta[property="og:title"]', document.title);
  upsertMeta('meta[property="og:description"]', description);
  const privatePage = ["account", "certificate", "login", "signup"].includes(page);
  upsertMeta('meta[name="robots"]', privatePage ? "noindex, nofollow" : "index, follow");
  if (location.protocol !== "https:" && location.protocol !== "http:") return;
  const canonical = new URL(location.href);
  canonical.hash = "";
  if (canonical.pathname.endsWith("/index.html")) canonical.pathname = canonical.pathname.slice(0, -"index.html".length);
  if (!/\.[a-z0-9]+$/i.test(canonical.pathname) && !canonical.pathname.endsWith("/")) canonical.pathname += "/";
  canonical.search = page === "lesson" ? "" : canonical.search;
  let canonicalLink = document.querySelector('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement("link");
    canonicalLink.rel = "canonical";
    document.head.append(canonicalLink);
  }
  canonicalLink.href = canonical.href;
  upsertMeta('meta[property="og:url"]', canonical.href);
}

async function showAnnouncements() {
  if (!db || ["account", "login", "signup", "certificate"].includes(page)) return;
  const { data } = await db.from("announcements").select("id,message").eq("active", true).order("created_at", { ascending: false }).limit(1);
  if (!data || !data.length) return;
  const bar = document.createElement("p");
  bar.className = "announcement-bar";
  bar.setAttribute("role", "status");
  bar.style.cssText = "margin:0;padding:.6rem 1rem;text-align:center;background:#d8fa66;color:#17201d;font-size:.9rem";
  bar.textContent = data[0].message;
  document.body.prepend(bar);
}

async function start() {
  await initCloud();
  renderHeader();
  window.TWD_progress?.init(db, session);
  showAnnouncements().catch(() => {});
  updateFooterContactLabels();
  await initAuthForms();
  if (page === "home") initHome();
  if (page === "courses") await renderCourses();
  if (page === "lesson") await renderLesson();
  if (page === "playground") await initPlayground();
  if (page === "tutor") await initTutor();
  if (page === "account") await renderAccount();
  if (page === "certificate") await renderCertificates();
  if (page === "pro") {
    const status = document.querySelector("#pro-status");
    if (db && session) {
      const { data } = await db.from("profiles").select("is_pro").eq("id", session.user.id).maybeSingle();
      status.textContent = data?.is_pro ? "Pro access is active on your account." : "You are signed in. Checkout will be enabled when payment setup is complete.";
    }
  }
  syncSeo();
}

start().catch((error) => console.error("TechsWebDev could not start:", error));
