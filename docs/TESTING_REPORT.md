# Testing report (Phase 1)
Run: `node tests/run.js` -> **18 passed, 0 failed** (offline, mocked fetch).
Covers: catalogue integrity; sitemap index/children, lesson URLs match real slugs, no private routes, no fake lastmod; robots; SSR for every lesson (unique title, canonical, JSON-LD) and course; 404 for unknown/malformed slugs; certificate verify input validation, HTML escaping, revoked and not-found paths; vercel.json rewrite targets exist; no `.html` links or relative assets left; Search Console files preserved; no service-role key in frontend.
## Needs a real deployment (NOT tested here: no network, no Vercel, no Supabase)
- `cleanUrls` + `trailingSlash` behaviour with `/api/*` rewrites, redirect loops, `/invite=:id`, `has`-query redirects.
- `includeFiles` bundling `curriculum.js`/HTML templates into functions.
- Migration execution on the live DB; `verify_certificate` through PostgREST as `anon`.
- Registration, login, password reset, progress, certificates issuing, tutor, playground sync, Google OAuth redirect URLs (`/account/`).
- Mobile layout, browser console errors, Core Web Vitals, YouTube playback.
Do not treat these as passed until checked on a Preview deployment.
