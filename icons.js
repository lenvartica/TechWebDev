// Inline SVG icon set + generated course cover art. All icons use currentColor so they follow the theme.
(function () {
  const P = {
    flame: '<path d="M12 2c1 4-3 5-3 9a3 3 0 0 0 6 0c0-1-.5-2-1-3 3 1 5 4 5 7a7 7 0 0 1-14 0c0-6 5-8 7-13z"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>',
    code: '<path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z"/><path d="M8 7h7M8 11h5"/>',
    rocket: '<path d="M5 19c0-3 1-4 3-5l-2-2c1-4 5-8 13-8 0 8-4 12-8 13l-2-2c-1 2-2 3-4 4z"/><circle cx="15" cy="9" r="1.5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
    crown: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5L3 8z"/>',
    medal: '<circle cx="12" cy="15" r="5"/><path d="M8 3l4 6 4-6M12 12v6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    lock2: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    db: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
    terminal: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 10l3 2-3 2M13 15h4"/>',
    news: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2V5zM17 8h3v9a2 2 0 0 1-2 2M8 9h6M8 13h6"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l6-3.5-6-3.5z"/>'
  };
  const svg = (name, cls = "", size = 20) => `<svg class="ico-svg ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[name] || P.star}</svg>`;
  const ICON_FOR = (slug = "") => /cyber|secur|hack/.test(slug) ? "shield" : /sql|data/.test(slug) ? "db" : /javascript|js|react|node/.test(slug) ? "bolt" : /ai|ml|llm/.test(slug) ? "star" : /cloud|git|devops/.test(slug) ? "rocket" : /mobile|flutter|dart/.test(slug) ? "play" : /python/.test(slug) ? "terminal" : /css/.test(slug) ? "target" : /html|layout/.test(slug) ? "globe" : /professional|pro/.test(slug) ? "crown" : "code";
  const PALETTE = { lime: ["#d8fa66", "#17201d"], sky: ["#425de5", "#d8fa66"], violet: ["#7a55d6", "#f1d661"], amber: ["#f1c861", "#17201d"], rose: ["#c4506f", "#ffd9e4"], red: ["#c0452f", "#ffd9d4"], teal: ["#1f8a70", "#d8fa66"] };
  // Course cover: gradient + large faint icon + dots. Pure SVG, no network, scales to any card.
  function cover(course) {
    const [bg, fg] = PALETTE[course.color] || PALETTE.lime; const id = "g" + String(course.slug).replace(/[^a-z0-9]/gi, "");
    const dots = Array.from({ length: 18 }, (_, i) => `<circle cx="${14 + (i % 6) * 26}" cy="${14 + Math.floor(i / 6) * 26}" r="1.6" fill="${fg}" opacity=".22"/>`).join("");
    return `<svg class="course-cover" viewBox="0 0 320 120" role="img" aria-label="${String(course.title).replace(/"/g, "")} cover art" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="#17201d"/></linearGradient></defs><rect width="320" height="120" fill="url(#${id})"/>${dots}<g transform="translate(200 -6) scale(5)" color="${fg}" opacity=".9">${svgInner(ICON_FOR(course.slug + " " + (course.category || "")))}</g></svg>`;
  }
  const svgInner = (name) => `<g fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">${P[name] || P.star}</g>`;
  // Social media SVG icons (standard brand icons, fill-based)
  const SOCIAL = {
    whatsapp: '<path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.7a8.5 8.5 0 1 1 16.3-3.8Z"/><path d="M8 8.2c.4-.7.8-.6 1.1-.6l.7 1.7-.8 1a7.2 7.2 0 0 0 2.8 2.8l1-.8 1.7.7c0 .3.1.7-.6 1.1-.7.5-1.6.5-2.5.2a9.8 9.8 0 0 1-3.6-2.7c-.9-1.1-1.3-2.2-.8-3.4Z"/>',
    youtube: '<path d="M19.6 5.6c.9.2 1.5.9 1.8 1.8C22 9 22 12 22 12s0 3-.6 4.6c-.3.9-.9 1.5-1.8 1.8C18 19 12 19 12 19s-6 0-7.6-.6c-.9-.3-1.5-.9-1.8-1.8C2 15 2 12 2 12s0-3 .6-4.6c.3-.9.9-1.6 1.8-1.8C6 5 12 5 12 5s6 0 7.6.6Z"/><path d="m10 9 5 3-5 3V9Z"/>',
    x: '<path d="M18.9 2h3.3l-7.2 8.2L23.5 22h-6.6l-5.2-6.8L5.8 22H2.5l7.7-8.8L2 2h6.8l4.7 6.2L18.9 2ZM17.7 20h1.8L7.9 3.9H5.9L17.7 20Z"/>',
    twitter: '<path d="M18.9 2h3.3l-7.2 8.2L23.5 22h-6.6l-5.2-6.8L5.8 22H2.5l7.7-8.8L2 2h6.8l4.7 6.2L18.9 2ZM17.7 20h1.8L7.9 3.9H5.9L17.7 20Z"/>',
    facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3V2Z"/>',
    instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="5"/><circle cx="17.5" cy="6.5" r="1.5"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
    github: '<path d="M12 2C6.5 2 2 6.5 2 12c0 4.4 2.9 8.2 6.8 9.5.5.1.7-.2.7-.5v-1.7C6.7 20 6.1 18 6.1 18c-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.8.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.5-1.3.1-2.7 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .6 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10 10 0 0 0 22 12c0-5.5-4.5-10-10-10Z"/>',
    telegram: '<path d="m22 2-11 11M22 2 15 22l-4-9-9-4 20-7Z"/>',
    tiktok: '<path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/>',
    email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
    phone: '<path d="M21 16.4v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 1.1 3.7 2 2 0 0 1 3.1 1.5h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L7 9.5a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/>',
    website: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
    discord: '<path d="M9.1 9.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Zm5.8 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z"/><path d="M18.3 5a16.6 16.6 0 0 0-4.1-1.3l-.5 1a15 15 0 0 0-3.4 0 10.7 10.7 0 0 0-.5-1A16.5 16.5 0 0 0 5.7 5 17.4 17.4 0 0 0 2.6 16a16.7 16.7 0 0 0 5 2.5 12 12 0 0 0 1-1.7 10.8 10.8 0 0 1-1.7-.8l.4-.3a11.9 11.9 0 0 0 10.2 0l.4.3c-.5.3-1.1.6-1.7.8a12 12 0 0 0 1 1.7 16.6 16.6 0 0 0 5.1-2.5A17.3 17.3 0 0 0 18.3 5Z"/>'
  };
  const SOCIAL_NAMES = Object.keys(SOCIAL);
  const socialSvg = (name, size = 20) => `<svg class="ico-svg ico-social" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${SOCIAL[name] || SOCIAL.website}</svg>`;
  window.TWD_ICONS = { svg, cover, names: Object.keys(P), forSlug: ICON_FOR, socialSvg, socialNames: SOCIAL_NAMES, SOCIAL };
})();
