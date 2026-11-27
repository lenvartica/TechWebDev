// Short invite links: /i/UP5EJT -> looks the code up (public RPC, anon key) and sends the visitor to /invite=<inviter id>,
// which opens the sign-up page exactly like the older long links.
const { rest, UUID } = require("../lib/supa");
const { read } = require("../lib/html");

module.exports = async function inviteHandler(request, response) {
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("X-Robots-Tag", "noindex");
  const notFound = () => response.status(404).setHeader("Content-Type", "text/html; charset=utf-8").send(read("404.html"));
  const code = String(request.query?.code || "").trim().toUpperCase();
  if (!/^[A-Z0-9]{4,12}$/.test(code)) return notFound();
  try {
    const id = await rest("POST", "rpc/resolve_invite_code", { key: "anon", body: { p_code: code } });
    if (typeof id === "string" && UUID.test(id)) {
      response.setHeader("Location", `/invite=${id}`);
      return response.status(302).send("");
    }
  } catch (error) {
    console.error("Invite lookup failed:", error.message);
  }
  return notFound();
};
