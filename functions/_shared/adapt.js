// Runs the existing Vercel-style handlers (api/*.js: `(request, response) => ...`) as Cloudflare Pages Functions.
// No handler logic is duplicated: this file only translates between the two request/response shapes.

// Handlers read secrets from process.env. Workers pass them in `env`, so copy them across (no nodejs_compat flag needed).
function syncEnv(env) {
  const g = globalThis;
  if (!g.process) g.process = { env: {} };
  if (!g.process.env) g.process.env = {};
  for (const [key, value] of Object.entries(env || {})) if (typeof value === "string") g.process.env[key] = value;
}

const NO_BODY = new Set([101, 204, 205, 304]);

export function adapt(handler, mapQuery) {
  return async function onRequest(context) {
    const { request, env, params } = context;
    syncEnv(env);
    const url = new URL(request.url);
    const method = request.method.toUpperCase();

    // Edge cache, standing in for Vercel's s-maxage caching (keeps news/pages fast and CPU use low). Safe: GET only, public responses only.
    const cache = method === "GET" && typeof caches !== "undefined" ? caches.default : null;
    const cacheKey = cache ? new Request(url.toString(), { method: "GET" }) : null;
    if (cache) { try { const hit = await cache.match(cacheKey); if (hit) return hit; } catch (_) { /* cache unavailable: carry on */ } }

    const query = Object.fromEntries(url.searchParams.entries());
    if (mapQuery) Object.assign(query, mapQuery(params || {}, url));

    const headers = {};
    request.headers.forEach((value, key) => { headers[key.toLowerCase()] = value; });

    let body;
    if (method !== "GET" && method !== "HEAD") {
      const text = await request.text();
      body = text;
      if ((headers["content-type"] || "").includes("json")) { try { body = JSON.parse(text); } catch (_) { body = text; } } // invalid JSON stays a string; handlers return a 400 for it
    }
    const req = { method, headers, query, body, url: request.url };

    const out = { status: 200, headers: new Headers(), body: "" };
    const res = {
      status(code) { out.status = code; return res; },
      setHeader(key, value) { out.headers.set(key, String(value)); return res; },
      getHeader(key) { return out.headers.get(key); },
      send(payload) {
        if (payload !== null && payload !== undefined && typeof payload === "object" && !(payload instanceof Uint8Array)) { if (!out.headers.has("content-type")) out.headers.set("content-type", "application/json; charset=utf-8"); out.body = JSON.stringify(payload); }
        else out.body = payload === undefined || payload === null ? "" : payload;
        return res;
      },
      json(payload) { if (!out.headers.has("content-type")) out.headers.set("content-type", "application/json; charset=utf-8"); out.body = JSON.stringify(payload); return res; },
      end(payload) { if (payload !== undefined) res.send(payload); return res; },
      redirect(code, to) { if (typeof code === "string") { to = code; code = 307; } out.status = code; out.headers.set("location", to); return res; }
    };

    await handler(req, res);

    const response = new Response(NO_BODY.has(out.status) || method === "HEAD" ? null : out.body, { status: out.status, headers: out.headers });
    // Mirror Vercel: cache successful public responses at the edge for as long as s-maxage says.
    if (cache && out.status === 200 && /s-maxage=\d+/.test(out.headers.get("cache-control") || "")) {
      try { context.waitUntil(cache.put(cacheKey, response.clone())); } catch (_) { /* ignore */ }
    }
    return response;
  };
}
