// Free tech news aggregator: GET /api/news?cat=all|web|security|tutorials|tech&limit=30
// Cached at the edge for 15 minutes (stale-while-revalidate), so the site stays fast and polite to the sources.
const { CATS, fetchAll } = require("../lib/feeds");
module.exports = async function newsHandler(request, response) {
  const cat = CATS.includes(String(request.query?.cat)) ? String(request.query.cat) : "all";
  const limit = Math.max(1, Math.min(60, Number(request.query?.limit) || 30));
  try {
    const { items, ok, total } = await fetchAll();
    const list = (cat === "all" ? items : items.filter((i) => i.cat === cat)).slice(0, limit);
    response.setHeader("Cache-Control", "public, s-maxage=900, stale-while-revalidate=3600");
    return response.status(200).json({ items: list, sources: { ok, total }, updated: new Date().toISOString() });
  } catch (error) {
    console.error("News fetch failed:", error.message);
    response.setHeader("Cache-Control", "public, s-maxage=60");
    return response.status(200).json({ items: [], sources: { ok: 0, total: 0 }, updated: new Date().toISOString() });
  }
};
