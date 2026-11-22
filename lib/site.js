// Shared helpers for serverless functions. Single source of truth for the canonical origin.
const DEFAULT_ORIGIN = "https://techswebdevs.decankonnect.co.ke";

function siteOrigin() {
  const configured = process.env.PUBLIC_SITE_URL;
  if (!configured) return DEFAULT_ORIGIN;
  const url = new URL(configured);
  if (url.protocol !== "https:" && url.hostname !== "localhost") throw new Error("PUBLIC_SITE_URL must use HTTPS.");
  return url.origin;
}

// The catalogue is a build-time snapshot (lib/generated.js, made by tools/cf-generate.js) so this works on Cloudflare Workers too.
function loadCatalog() { return require("./generated").catalog; }

const escapeHtml = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const escapeXml = escapeHtml;
const isSlug = (v) => typeof v === "string" && /^[a-z0-9][a-z0-9-]{0,80}$/.test(v);
const isCertificateNumber = (v) => typeof v === "string" && /^DKS-\d{4}-\d{6}$/.test(v);

module.exports = { siteOrigin, loadCatalog, escapeHtml, escapeXml, isSlug, isCertificateNumber, DEFAULT_ORIGIN };
