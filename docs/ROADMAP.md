# Status and known limits
## Implemented (code written, offline-tested)
Clean trailing-slash URLs + 301s; sitemap index (pages/courses/lessons/articles) from real data; robots.txt; server-rendered lesson, course and article pages (unique titles, canonicals, JSON-LD, genuine 404s);
public certificate verification with revocation and certificate numbers; **admin control centre** at `/admindecankonnect/` (server-side `is_admin` check on every call: lessons/videos with YouTube oEmbed verification, article CMS, announcements, certificate revoke/restore, student list without emails, audit log);
**student dashboard** (XP, level, streaks in Africa/Nairobi, 12-week activity calendar, course completion, average score — all from `my_dashboard()`), one-XP-per-lesson anti-farming; quiz options shuffled with keys re-seeded; the 50 served lessons seeded into `lesson_catalog` (they were missing, so quiz saving could not work).
## NOT implemented (cannot honestly be produced or verified in this environment)
- **Curriculum for ~20 more departments** (cybersecurity, DevOps, cloud, AI, languages, etc.). The CMS lets you publish articles now, but authoring accurate lessons/labs/exams is content work; none was auto-generated to avoid thin or incorrect material.
- **Real lesson-specific videos**: every lesson still defaults to one HTML crash course until you assign IDs in the admin Videos tab (each ID is verified against YouTube when saved). No IDs were invented.
- **Monaco IDE, multi-language execution sandbox, simulated labs, jobs centre, certificate PDF + QR, community/discussions, referral hardening, weekly challenges/leaderboards/badges, support centre, email verification flows beyond Supabase defaults.** These are each substantial features; none are present, and nothing in the UI claims otherwise.
- **Server-side Pro gating**: `complete_lesson` only gates the legacy `professional-practice` course; the new `html-pro-lab` lessons are gated in the browser only. Add the course slug to that check before relying on Pro enforcement.
- Question `html-typography-patterns` #2 ("Which element marks a definition?") is ambiguous (<dd> vs <dt>); review it.
