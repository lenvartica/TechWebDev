// Runs before every Function (see _routes.json for which paths reach it).
//  - /invite=<uuid>        -> serves the sign-up page at that URL (the page reads the invite id from the path)
//  - /sitemap-<type>.xml   -> sitemap handler (Pages routes cannot match part of a filename)
//  - /google<token>.html   -> Search Console verification files, served at the exact .html URL (Pages would 308 them)
//  - security headers on every dynamic response (static files get theirs from _headers)
import sitemap from "../api/sitemap.js";
import { adapt } from "./_shared/adapt.js";

const SECURITY = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()"
};

export async function onRequest(context) {
  const url = new URL(context.request.url);
  let response;

  const invite = url.pathname.match(/^\/invite=([0-9a-fA-F-]{36})\/?$/);
  const map = url.pathname.match(/^\/sitemap-(pages|courses|lessons|articles)\.xml$/);
  const google = url.pathname.match(/^\/(google[0-9a-zA-Z]+)\.html$/);

  if (invite) {
    response = await context.env.ASSETS.fetch(new Request(new URL("/signup/", url).toString()));
  } else if (map) {
    response = await adapt(sitemap, () => ({ type: map[1] }))(context);
  } else if (google) {
    const file = await context.env.ASSETS.fetch(new Request(new URL("/" + google[1], url).toString()));
    response = file.ok ? new Response(file.body, { status: 200, headers: { "content-type": "text/html; charset=utf-8" } }) : file;
  } else {
    response = await context.next();
  }

  response = new Response(response.body, response); // make headers mutable
  for (const [key, value] of Object.entries(SECURITY)) response.headers.set(key, value);
  return response;
}
