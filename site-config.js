// Applies admin-managed site settings: maintenance banner, footer extras, notification bell.
// All text is inserted with textContent / setAttribute (never innerHTML) and links must be http(s) or site-relative.
(function () {
  const safeUrl = (u) => typeof u === "string" && (/^\/(?!\/)/.test(u) || /^https:\/\//i.test(u));
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} } };
  const el = (tag, attrs, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(attrs || {})) { if (k === "text") n.textContent = v; else n.setAttribute(k, v); } kids.flat().forEach((c) => c && n.append(c)); return n; };
  const ext = (href) => (/^https:/i.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {});
  const a = (label, href, cls) => el("a", { href, text: label, ...(cls ? { class: cls } : {}), ...ext(href) });

  const data = { settings: {}, notifications: [], signatures: [], pages: [] };
  window.TWD_SITE = data;
  window.TWD_SITE_READY = (async () => {
    try {
      const c = new AbortController(); const t = setTimeout(() => c.abort(), 6000);
      const r = await fetch("/api/site", { signal: c.signal }); clearTimeout(t);
      if (r.ok) Object.assign(data, await r.json());
    } catch (_) { /* site works with defaults */ }
    return data;
  })();

  function maintenance() {
    const m = data.settings.general && data.settings.general.maintenance;
    if (!m || !m.on || document.querySelector(".twd-maint")) return;
    document.body.prepend(el("div", { class: "twd-maint", role: "status", text: m.message || "We are doing some maintenance. Some features may be unavailable for a while." }));
  }

  // Build an inline SVG icon node for a social platform
  const socialSvgNode = (platform) => {
    const icons = window.TWD_ICONS && window.TWD_ICONS.SOCIAL;
    if (!icons) return null;
    const inner = icons[platform] || icons.website;
    if (!inner) return null;
    const wrap = el("span", {});
    wrap.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`;
    return wrap.firstChild;
  };

  // Best-effort guess of platform from label/url (for old-format socials without .platform)
  const guessPlat = (label, url) => {
    const t = ((label || "") + " " + (url || "")).toLowerCase();
    if (/whatsapp|wa\.me|chat\.whatsapp/.test(t)) return "whatsapp";
    if (/youtube|youtu\.be/.test(t)) return "youtube";
    if (/twitter|x\.com/.test(t)) return "x";
    if (/facebook|fb\.com/.test(t)) return "facebook";
    if (/instagram/.test(t)) return "instagram";
    if (/linkedin/.test(t)) return "linkedin";
    if (/github/.test(t)) return "github";
    if (/telegram|t\.me/.test(t)) return "telegram";
    if (/tiktok/.test(t)) return "tiktok";
    if (/discord/.test(t)) return "discord";
    if (/mailto:/.test(t)) return "email";
    if (/tel:/.test(t)) return "phone";
    return "website";
  };

  function footer() {
    const f = document.querySelector(".app-footer"); if (!f || f.querySelector(".twd-footer-extra")) return;
    const cfg = data.settings.footer || {}; const links = (cfg.links || []).filter((l) => safeUrl(l.url)); const socials = (cfg.socials || []).filter((l) => safeUrl(l.url));
    const pages = (data.pages || []).map((p) => ({ label: p.title, url: `/p/${p.slug}/` }));
    if (!cfg.text && !links.length && !socials.length && !pages.length) return;
    const box = el("div", { class: "twd-footer-extra" });
    if (cfg.text) box.append(el("p", { text: cfg.text }));
    if (links.length || pages.length) box.append(el("nav", { "aria-label": "More links" }, [...links, ...pages].map((l) => a(l.label, l.url))));
    if (socials.length) {
      const socialNav = el("nav", { class: "twd-socials", "aria-label": "Follow us" });
      socials.forEach((s) => {
        const platform = s.platform || guessPlat(s.label, s.url);
        const link = document.createElement("a");
        link.href = s.url;
        link.className = "twd-social-link";
        if (/^https:/i.test(s.url)) { link.target = "_blank"; link.rel = "noopener noreferrer"; }
        const ico = socialSvgNode(platform);
        if (ico) link.appendChild(ico);
        link.appendChild(document.createTextNode(s.label || platform));
        socialNav.appendChild(link);
      });
      box.append(socialNav);
    }
    f.append(box);
  }

  const audienceOk = (n) => {
    if (n.audience === "all") return true;
    let signedIn = false; try { signedIn = typeof session !== "undefined" && !!session; } catch (_) {}
    return n.audience === "guests" ? !signedIn : signedIn;
  };
  const seen = () => { try { return JSON.parse(store.get("twd-notif-seen") || "[]"); } catch (_) { return []; } };

  function bell() {
    const header = document.querySelector(".app-header"); if (!header || header.querySelector(".twd-bell")) return;
    const list = (data.notifications || []).filter(audienceOk); if (!list.length) return;
    const read = new Set(seen()); const unread = list.filter((n) => !read.has(n.id)).length;
    const panel = el("div", { class: "twd-notif-panel", role: "dialog", "aria-label": "Notifications", hidden: "" });
    const btn = el("button", { type: "button", class: "twd-bell", "aria-label": `Notifications${unread ? `, ${unread} unread` : ""}`, "aria-expanded": "false" }, el("span", { "aria-hidden": "true", text: "🔔" }), unread ? el("span", { class: "twd-badge", text: String(unread) }) : null);
    panel.append(el("div", { class: "twd-notif-head" }, el("strong", { text: "Notifications" }), el("button", { type: "button", class: "twd-mark", text: "Mark all read" })));
    list.forEach((n) => {
      const item = el("div", { class: `twd-notif twd-${["info", "success", "warning", "promo"].includes(n.kind) ? n.kind : "info"}${read.has(n.id) ? "" : " is-new"}` }, el("strong", { text: n.title }), n.body ? el("p", { text: n.body }) : null, n.link_url && safeUrl(n.link_url) ? a("Open ↗", n.link_url, "text-link") : null);
      panel.append(item);
    });
    const wrap = el("div", { class: "twd-bell-wrap" }, btn, panel);
    const nav = header.querySelector("nav") || header; nav.append(wrap);
    const toggle = (open) => { panel.hidden = !open; btn.setAttribute("aria-expanded", String(open)); };
    btn.addEventListener("click", (e) => { e.stopPropagation(); toggle(panel.hidden); });
    panel.querySelector(".twd-mark").addEventListener("click", () => { store.set("twd-notif-seen", JSON.stringify(list.map((n) => n.id))); btn.querySelector(".twd-badge")?.remove(); panel.querySelectorAll(".is-new").forEach((x) => x.classList.remove("is-new")); });
    document.addEventListener("click", (e) => { if (!wrap.contains(e.target)) toggle(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") toggle(false); });
    // One pinned, unread notification also shows as a dismissible strip.
    const pin = list.find((n) => n.pinned && !read.has(n.id));
    if (pin && !document.querySelector(".twd-strip")) {
      const strip = el("div", { class: "twd-strip", role: "status" }, el("span", { text: `${pin.title}${pin.body ? " — " + pin.body : ""}` }), pin.link_url && safeUrl(pin.link_url) ? a("Open ↗", pin.link_url) : null, el("button", { type: "button", "aria-label": "Dismiss", text: "×" }));
      strip.querySelector("button").addEventListener("click", () => { store.set("twd-notif-seen", JSON.stringify([...new Set([...seen(), pin.id])])); strip.remove(); });
      document.body.prepend(strip);
    }
  }

  function cookieConsent() {
    if (store.get("twd-cookie-ok") || document.querySelector(".twd-cookie")) return;
    const bar = el("div", { class: "twd-cookie", role: "region", "aria-label": "Cookie notice", style: "position:fixed;left:1rem;bottom:1rem;z-index:75;max-width:360px;padding:.85rem 1rem;border-radius:12px;background:#17201d;color:#f3f3ed;font-size:.84rem;box-shadow:0 14px 30px -12px rgba(0,0,0,.5);display:flex;flex-direction:column;gap:.5rem" },
      el("span", { text: "We use essential browser storage for sign-in, theme, and saved progress." }),
      el("div", { style: "display:flex;gap:.5rem;align-items:center" },
        el("button", { type: "button", style: "background:#d8fa66;color:#17201d;border:0;border-radius:8px;padding:.35rem .75rem;font-weight:700;cursor:pointer", text: "Got it" }),
        a("Cookie Policy", "/cookies/", "text-link")
      )
    );
    bar.querySelector("a").style.color = "#d8fa66";
    bar.querySelector("button").addEventListener("click", () => { store.set("twd-cookie-ok", "1"); bar.remove(); });
    document.body.append(bar);
  }

  const apply = () => { maintenance(); footer(); bell(); cookieConsent(); };
  window.TWD_SITE_READY.then(() => {
    apply();
    let t; new MutationObserver(() => { clearTimeout(t); t = setTimeout(apply, 80); }).observe(document.body, { childList: true, subtree: true });
  });
})();
