// Cloudflare Worker entry (Workers + static assets). Routes dynamic URLs to the same handlers used by functions/,
// and serves everything else from the static site built into dist/.
import { onRequest as middleware } from "../functions/_middleware.js";
import { onRequest as admin } from "../functions/api/admin.js";
import { onRequest as tutor } from "../functions/api/tutor.js";
import { onRequest as news } from "../functions/api/news.js";
import { onRequest as site } from "../functions/api/site.js";
import { onRequest as del } from "../functions/api/delete-account.js";
import { onRequest as lessonPage } from "../functions/lessons/[slug].js";
import { onRequest as coursePage } from "../functions/courses/[slug].js";
import { onRequest as cmsPage } from "../functions/p/[slug].js";
import { onRequest as blogList } from "../functions/blog/index.js";
import { onRequest as blogItem } from "../functions/blog/[slug].js";
import { onRequest as artList } from "../functions/articles/index.js";
import { onRequest as artItem } from "../functions/articles/[slug].js";
import { onRequest as inviteCode } from "../functions/i/[code].js";
import { onRequest as verify } from "../functions/verify/[id].js";
import { onRequest as robots } from "../functions/robots.txt.js";
import { onRequest as sitemap } from "../functions/sitemap.xml.js";
import { redirectLesson } from "../functions/_shared/lesson-redirect.js";
import learningApi from "../src/index.ts";

const exact = { "/api/admin": admin, "/api/tutor": tutor, "/api/news": news, "/api/site": site, "/api/delete-account": del, "/robots.txt": robots, "/sitemap.xml": sitemap,
  "/lesson": redirectLesson, "/lesson.html": redirectLesson, "/blog": blogList, "/articles": artList };
const dynamic = [["lessons", lessonPage], ["courses", coursePage], ["p", cmsPage], ["blog", blogItem], ["articles", artItem], ["verify", verify], ["i", inviteCode]];

async function route(context) {
  const url = new URL(context.request.url);
  const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
  const handler = exact[path];
  if (handler) return handler(context);
  const m = path.match(/^\/([a-z]+)\/([^/]+)$/);
  if (m) for (const [prefix, h] of dynamic) if (m[1] === prefix) return h({ ...context, params: { slug: decodeURIComponent(m[2]), id: decodeURIComponent(m[2]), code: decodeURIComponent(m[2]) } });
  return context.env.ASSETS.fetch(context.request);
}

export default {
  fetch(request, env, ctx) {
    const pathname = new URL(request.url).pathname;
    if (pathname === "/api/v2" || pathname.startsWith("/api/v2/")) {
      return learningApi.fetch(request, env, ctx);
    }
    const context = { request, env, waitUntil: (p) => ctx.waitUntil(p), params: {} };
    context.next = () => route(context);
    return middleware(context);
  }
};
