# What this delivery does and does not cover
## Delivered in Phase 1 (code, tested offline)
Clean trailing-slash URLs and 301 redirects; real sitemap index (pages/courses/lessons) generated from the actual catalogue; corrected robots.txt;
server-rendered lesson and course pages with unique titles, canonicals, Course/LearningResource and breadcrumb JSON-LD, genuine 404s;
public certificate verification `/verify/DKS-YYYY-NNNNNN/` with revocation; additive migration (certificate numbers, revocation, audit log);
lesson video guard (no generic fallback video).
## Not done yet (requires real work, intentionally not faked)
- **Curriculum**: the catalogue has 5 HTML-only courses (50 lessons). The other ~20 departments need authored lessons. Not generated here to avoid thin/inaccurate content.
- **Videos**: all 50 lessons currently point to ONE video (`qz0aGYrrlhU`, an HTML crash course). That is unrelated for CSS/forms/advanced lessons and conflicts with the lesson-specific video requirement. Real IDs must be chosen and verified by a person with internet access; none were invented.
- **Admin centre** `/admindecankonnect/` with server-side role checks, CMS, job/video managers.
- **Dashboard charts, XP/streaks/achievements**, Monaco playground, execution sandboxes, labs, jobs centre, articles/tutorial CMS, referral hardening, discussion/community.
- Certificate PDF + QR and showing the verification URL on the certificate page (numbers and verify endpoint exist; the certificate page does not display them yet).
- README still describes the older 30-lesson/eight-path catalogue; the actual data is 5 courses/50 lessons.
## Suggested order
Admin + CMS -> real video mapping -> certificate PDF/QR -> dashboard/XP -> curriculum per department -> playground/labs -> jobs.
