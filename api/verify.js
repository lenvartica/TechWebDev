// Public certificate verification. Calls a SECURITY DEFINER database function that returns
// only non-sensitive fields (name, course, dates, status). No user ids or emails are exposed.
const { siteOrigin, escapeHtml, isCertificateNumber } = require("../lib/site");

const page = (status, title, inner) => ({ status, html: `<!doctype html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><meta name="robots" content="noindex, nofollow"/><title>${escapeHtml(title)}</title><link rel="stylesheet" href="/styles.css"/></head><body data-page="verify"><main class="inner-page"><section class="page-intro">${inner}</section></main></body></html>` });

module.exports = async function verifyHandler(request, response) {
  response.setHeader("Content-Type", "text/html; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  const id = String(request.query?.id || "").toUpperCase();
  const send = ({ status, html }) => response.status(status).send(html);
  if (!isCertificateNumber(id)) return send(page(404, "Certificate not found | TECHS WEB DEV SCHOOL", `<p class="eyebrow">NOT FOUND</p><h1>Invalid certificate number.</h1><p>Certificate numbers look like DKS-2026-000001.</p>`));
  const supabaseUrl = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!supabaseUrl || !anonKey) return send(page(503, "Verification unavailable | TECHS WEB DEV SCHOOL", `<p class="eyebrow">UNAVAILABLE</p><h1>Verification is not configured.</h1>`));
  try {
    const result = await fetch(`${supabaseUrl}/rest/v1/rpc/verify_certificate`, { method: "POST", headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}`, "Content-Type": "application/json" }, body: JSON.stringify({ p_number: id }) });
    if (!result.ok) return send(page(502, "Verification error | TECHS WEB DEV SCHOOL", `<p class="eyebrow">ERROR</p><h1>Could not verify right now.</h1><p>Please try again shortly.</p>`));
    const rows = await result.json();
    const row = Array.isArray(rows) ? rows[0] : null;
    if (!row) return send(page(404, "Certificate not found | TECHS WEB DEV SCHOOL", `<p class="eyebrow">NOT FOUND</p><h1>No certificate matches ${escapeHtml(id)}.</h1>`));
    const issued = new Date(row.issued_at).toISOString().slice(0, 10);
    const revoked = row.status === "revoked";
    return send(page(200, `Certificate ${id} | TECHS WEB DEV SCHOOL`, `<p class="eyebrow">${revoked ? "REVOKED" : "VALID"} CERTIFICATE</p><h1>${escapeHtml(row.holder_name || "Certificate holder")}</h1><p>Completed <strong>${escapeHtml(row.course_title)}</strong> on ${issued}.</p><p>Certificate number: ${escapeHtml(id)}</p>${revoked ? `<p><strong>This certificate has been revoked${row.revoked_reason ? `: ${escapeHtml(row.revoked_reason)}` : ""}.</strong></p>` : ""}<p>Issued by TECHS WEB DEV SCHOOL (Decan Konnect). This is a course-completion certificate, not an accredited qualification or professional licence.</p><p><small>Verified against ${escapeHtml(siteOrigin())}.</small></p>`));
  } catch (error) {
    console.error("Certificate verification failed:", error.message);
    return send(page(502, "Verification error | TECHS WEB DEV SCHOOL", `<p class="eyebrow">ERROR</p><h1>Could not verify right now.</h1>`));
  }
};
