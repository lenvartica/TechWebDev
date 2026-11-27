// Single source of truth for library categories (shared by the admin API; mirrored in library.js / admin.js for the browser).
const CATEGORIES = [
  ["cybersecurity", "Cybersecurity"], ["ethical-hacking", "Ethical hacking"], ["networking", "Networking"], ["linux", "Linux & servers"],
  ["web-development", "Web development"], ["programming", "Programming"], ["digital-forensics", "Digital forensics"], ["cloud-devops", "Cloud & DevOps"], ["ai-data", "AI & data"], ["other", "Other"]
];
module.exports = { CATEGORIES };
