# Deployment (Phase 1)

1. Back up the Supabase database (Dashboard -> Database -> Backups) before migrating.
2. SQL Editor: confirm `supabase/schema.sql` has already been applied, then run
   `supabase/migrations/20261031_phase1_certificates_audit.sql`. It is additive and re-runnable; it only adds columns, a sequence,
   a trigger, one function, an audit table, and backfills `certificate_number` on existing certificates.
3. Vercel environment variables: see `.env.example`. `PUBLIC_SITE_URL` must be `https://techswebdevs.decankonnect.co.ke`.
   `SUPABASE_URL` and `SUPABASE_ANON_KEY` are now also needed by `/api/verify`.
4. Deploy to a **Preview** first and run the checks in `docs/TESTING_REPORT.md` section "Needs a real deployment".
5. Promote to production. Keep the two `google*.html` files; they are Search Console HTML-file verification tokens.
6. Supabase Auth: confirm redirect URLs use `/account/` (clean URL) as well as the old path during transition.

## Environment variables
| Name | Where | Purpose |
|---|---|---|
| SUPABASE_URL, SUPABASE_ANON_KEY | server | tutor, account deletion, certificate verification |
| SUPABASE_SERVICE_ROLE_KEY | server only | account deletion (and future admin APIs) |
| GEMINI_API_KEY, GEMINI_MODEL | server only | AI tutor |
| PUBLIC_SITE_URL | server | canonical origin for sitemap, robots, canonicals |
| CONTENT_LASTMOD | server, optional | sitemap lastmod |
