// Shared helpers for serverless functions. Single source of truth for the canonical origin.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const DEFAULT_ORIGIN = "https://techswebdevs.decankonnect.co.ke";

function siteOrigin() {
  const configured = process.env.PUBLIC_SITE_URL;
  if (!configured) return DEFAULT_ORIGIN;
  const url = new URL(configured);
  if (url.protocol !== "https:" && url.hostname !== "localhost") throw new Error("PUBLIC_SITE_URL must use HTTPS.");
  return url.origin;
}

let cached;
function loadCatalog() {
  if (cached) return cached;
  const source = fs.readFileSync(path.join(__dirname, "..", "curriculum.js"), "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(source, sandbox, { timeout: 2000 });
  let content = {};
  try {
    const contentSandbox = { window: {} };
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "lesson-content.js"), "utf8"), contentSandbox, { timeout: 2000 });
    content = contentSandbox.window.TWD_CONTENT || {};
  } catch (error) { content = {}; }
  cached = { courses: sandbox.window.TWD_COURSES || [], lessons: sandbox.window.TWD_LESSONS || [], content };
  return cached;
}

const escapeHtml = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const escapeXml = escapeHtml;
const isSlug = (v) => typeof v === "string" && /^[a-z0-9][a-z0-9-]{0,80}$/.test(v);
const isCertificateNumber = (v) => typeof v === "string" && /^DKS-\d{4}-\d{6}$/.test(v);

module.exports = { siteOrigin, loadCatalog, escapeHtml, escapeXml, isSlug, isCertificateNumber, DEFAULT_ORIGIN };
