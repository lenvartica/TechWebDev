// Public, cacheable site configuration: settings, live notifications, signatures and footer pages.
// Everything returned here is intentionally public. Fails soft so the site works before the migration is run.
const { rest } = require("../lib/supa");
const KEYS = ["general", "footer", "seo", "certificate"];

module.exports = async function siteHandler(request, response) {
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "public, max-age=30, s-maxage=60, stale-while-revalidate=300");
  const soft = (p, d) => p.catch(() => d);
  const now = encodeURIComponent(new Date().toISOString());
  const [rows, notes, sigs, pages] = await Promise.all([
    soft(rest("GET", "site_settings?select=key,value", { key: "anon" }), []),
    soft(rest("GET", `notifications?select=id,title,body,link_url,kind,audience,pinned,starts_at,ends_at&recipient_id=is.null&active=eq.true&starts_at=lte.${now}&order=pinned.desc,starts_at.desc&limit=30`, { key: "anon" }), []),
    soft(rest("GET", "signatures?select=signer_name,signer_title,image_path&active=eq.true&order=sort_order.asc&limit=4", { key: "anon" }), []),
    soft(rest("GET", "cms_pages?select=slug,title,show_in_footer&published=eq.true&show_in_footer=eq.true&order=title.asc&limit=20", { key: "anon" }), [])
  ]);
  const settings = {};
  for (const r of rows || []) if (KEYS.includes(r.key)) settings[r.key] = r.value;
  const base = process.env.SUPABASE_URL ? `${process.env.SUPABASE_URL}/storage/v1/object/public/site-assets/` : "";
  const t = Date.now();
  const notifications = (notes || []).filter((n) => !n.ends_at || Date.parse(n.ends_at) > t);
  const signatures = (sigs || []).map((s) => ({ name: s.signer_name, title: s.signer_title, url: base + s.image_path }));
  response.status(200).send(JSON.stringify({ settings, notifications, signatures, pages: pages || [] }));
};
