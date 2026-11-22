// Old links: /lesson/?id=slug (and /lesson.html?id=slug) -> /lessons/slug/ ; anything else -> /courses/
// (Not named onRequest on purpose: this helper file must not become a public route.)
export function redirectLesson({ request }) {
  const url = new URL(request.url);
  const id = url.searchParams.get("id") || "";
  const destination = /^[a-z0-9-]+$/.test(id) ? `/lessons/${id}/` : "/courses/";
  return Response.redirect(new URL(destination, url).toString(), 301);
}
