// Generates 1200x630 social preview images into /og (needs Playwright + Chromium; run locally: node tools/make-og.js).
const fs = require("fs"), path = require("path"), vm = require("vm");
const { chromium } = require("playwright");
const root = path.join(__dirname, "..");
const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(root, "curriculum.js"), "utf8"), ctx);
const PAL = { lime: ["#d8fa66", "#17201d"], sky: ["#425de5", "#d8fa66"], violet: ["#7a55d6", "#f1d661"], amber: ["#f1c861", "#17201d"], rose: ["#c4506f", "#ffd9e4"], red: ["#c0452f", "#ffd9d4"], teal: ["#1f8a70", "#d8fa66"] };
const short = (d) => { if (d.length <= 100) return d; const cut = d.slice(0, 100); return cut.slice(0, cut.lastIndexOf(" ")) + "…"; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const card = (title, sub, tag, [bg, fg]) => `<html><body style="margin:0;width:1200px;height:630px;background:#17201d;font-family:Space Grotesk,system-ui,sans-serif;color:#f3f3ed;position:relative;overflow:hidden">
<div style="position:absolute;right:-140px;top:-140px;width:560px;height:560px;border-radius:50%;background:${bg};opacity:.95"></div>
<div style="position:absolute;right:120px;bottom:-200px;width:380px;height:380px;border-radius:50%;background:#d8fa66;opacity:.18"></div>
<div style="position:absolute;left:70px;top:64px;display:flex;align-items:center;gap:16px;font-size:34px;font-weight:700"><span style="display:inline-grid;place-items:center;width:58px;height:58px;border-radius:16px;background:#d8fa66;color:#17201d">T</span>Techs<span style="font-weight:400;opacity:.8">WebDev</span></div>
<div style="position:absolute;left:70px;top:210px;width:900px"><div style="display:inline-block;padding:8px 18px;border-radius:999px;background:${bg};color:${fg};font:600 22px monospace;letter-spacing:2px">${esc(tag)}</div>
<div style="font-size:${title.length > 38 ? 64 : 80}px;line-height:1.05;font-weight:700;margin-top:26px">${esc(title)}<span style="color:#d8fa66">.</span></div>
<div style="font-size:30px;line-height:1.35;margin-top:24px;opacity:.82;max-width:840px">${esc(sub)}</div></div>
<div style="position:absolute;left:70px;bottom:50px;font:500 24px monospace;opacity:.7">techswebdevs.decankonnect.co.ke · free courses</div></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  const jobs = [["default", "Learn web dev, cybersecurity and SQL", "Free courses, a live code playground, tech news, PDF library and certificates.", "FREE TECH SCHOOL", PAL.sky]];
  for (const c of ctx.window.TWD_COURSES) jobs.push([c.slug, c.title, short(c.description), String(c.label || "COURSE"), PAL[c.color] || PAL.sky]);
  for (const [name, t, s, tag, pal] of jobs) { await p.setContent(card(t, s, tag, pal)); await p.screenshot({ path: path.join(root, "og", name + ".png") }); }
  await b.close(); console.log("og images:", jobs.length);
})();
