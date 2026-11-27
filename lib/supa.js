// Minimal Supabase REST helpers for serverless functions (no dependencies).
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }

const env = () => ({ url: process.env.SUPABASE_URL, anon: process.env.SUPABASE_ANON_KEY, service: process.env.SUPABASE_SERVICE_ROLE_KEY });

async function rest(method, pathAndQuery, { body, key = "service", prefer, count } = {}) {
  const { url, anon, service } = env();
  const token = key === "anon" ? anon : service;
  if (!url || !token) throw new HttpError(503, "Server is not configured.");
  const headers = { apikey: token, Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  if (prefer) headers.Prefer = prefer;
  if (count) { headers.Prefer = "count=exact"; headers.Range = "0-0"; }
  const response = await fetch(`${url}/rest/v1/${pathAndQuery}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!response.ok) { console.error("Supabase REST error", response.status, String(await response.text()).slice(0, 200)); throw new HttpError(502, "Database request failed."); }
  if (count) return Number((response.headers.get("content-range") || "*/0").split("/")[1]) || 0;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

// Verifies the caller's Supabase session, then checks profiles.is_admin with the service role.
// Authorisation is decided here on the server; nothing the browser sends can grant admin rights.
async function requireAdmin(request) {
  const header = request.headers?.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) throw new HttpError(401, "Sign in required.");
  const { url, anon } = env();
  if (!url || !anon) throw new HttpError(503, "Server is not configured.");
  const auth = await fetch(`${url}/auth/v1/user`, { headers: { apikey: anon, Authorization: `Bearer ${token}` } });
  if (!auth.ok) throw new HttpError(401, "Session expired. Sign in again.");
  const user = await auth.json();
  if (!user || !UUID.test(user.id || "")) throw new HttpError(401, "Invalid session.");
  const rows = await rest("GET", `profiles?id=eq.${user.id}&select=id,is_admin`);
  if (!rows || !rows[0] || rows[0].is_admin !== true) throw new HttpError(403, "Not authorised.");
  return { id: user.id };
}

module.exports = { rest, requireAdmin, HttpError, UUID };
