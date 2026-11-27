# Testing report
`node tests/run.js` -> 18 passed. `node tests/admin.test.js` -> 15 passed. All offline with mocked fetch (no Vercel/Supabase/YouTube/network).
Covered: sitemap/robots/SSR/404/verification (run.js); admin auth (401/403/405), unknown actions, confirm-required destructive actions, YouTube-verified video saving, article validation, Markdown XSS escaping, article SSR + sitemap, migration seed integrity (every served lesson has in-range answer keys, RLS on new tables, no destructive SQL), admin page noindex/unlinked/no credentials.
## Must be verified on a real Preview deployment (NOT tested)
Vercel clean-URL/trailing-slash/rewrites/redirects and `includeFiles`; running both migrations; PostgREST calls (`verify_certificate`, `my_dashboard`, RLS behaviour); real oEmbed responses; admin sign-in with a real `is_admin` account; registration/login/reset/OAuth; quiz saving for the 50 lessons; XP/streak triggers; dashboard rendering; mobile layout; console errors; Core Web Vitals.
