# Deploying on Cloudflare Pages

The static site is served by Pages; everything that used to be a Vercel `api/*.js` function now runs as a Pages Function
(`functions/`), wrapping the SAME handler code through `functions/_shared/adapt.js`. `vercel.json` is no longer used.

## 1. Create the project
Cloudflare dashboard -> Workers & Pages -> Create -> Pages -> Connect to Git -> pick the repo.

| Setting | Value |
|---|---|
| Framework preset | None |
| Build command | `node tools/cf-build.js` |
| Build output directory | `dist` |
| Root directory | (leave empty) |

## 2. Environment variables  (Settings -> Variables and Secrets, add them to Production AND Preview)
| Name | Type | Used by |
|---|---|---|
| `SUPABASE_URL` | Text | browser (written into `public-config.js` at build) + server functions |
| `SUPABASE_ANON_KEY` | Text | browser (written into `public-config.js` at build) + server functions |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secret** | admin API, tutor, delete-account. Never put it in `public-config.js`. |
| `GEMINI_API_KEY` | **Secret** | AI tutor |
| `GEMINI_MODEL` | Text, optional | defaults to `gemini-2.5-flash` |
| `PUBLIC_SITE_URL` | Text | `https://techswebdevs.decankonnect.co.ke` (canonical URLs, sitemap, robots) |

If you do not set `SUPABASE_URL` / `SUPABASE_ANON_KEY`, the build keeps the values already in `public-config.js`.
Variables are read at build time for the browser file, so **redeploy after changing them**.

## 3. Supabase
Authentication -> URL Configuration: set Site URL to your live domain and add these Redirect URLs:
`https://techswebdevs.decankonnect.co.ke/**` and `https://<your-project>.pages.dev/**`.
The SQL migrations in `supabase/` are unchanged; the database is the same.

## 4. Custom domain
Pages project -> Custom domains -> add `techswebdevs.decankonnect.co.ke` (or your domain), then update DNS as Cloudflare shows.

## 5. After editing lessons
`curriculum.js` and `lesson-content.js` are snapshotted into `lib/generated.js`. The Cloudflare build regenerates it
automatically; to refresh it locally run `node tools/cf-generate.js`.

## Checks after the first deploy
- `/` , `/courses/`, `/login/`, `/signup/` load and the footer/header appear
- `/lessons/<any-slug>/` and `/courses/<any-slug>/` load (server-rendered)
- `/api/site` returns JSON; `/robots.txt` and `/sitemap.xml` show your domain
- Sign up, sign in, complete a lesson, open `/certificates/`
- `/admindecankonnect/` signs in with an admin account; `/blog/`, `/news/`, `/verify/DKS-2026-000001/`
- Share a signup invite link: `/invite=<uuid>` opens the sign-up page

## Hono learning API

The existing site routes remain in place. The Hono API is mounted at `/api/v2` from `worker/index.js` and uses the D1 and R2 bindings in `wrangler.toml` (the legacy `wrangler.jsonc` has matching bindings for the current Worker). Set the D1 ID in both configs, create the R2 bucket, and configure `JWT_SECRET` plus the payment provider secrets before enabling account or checkout flows. See [LEARNING_API.md](./LEARNING_API.md) for the complete endpoint contract and setup commands.

## Limits to know (free plan)
Pages Functions: 100,000 requests/day and ~10 ms CPU per request. Static pages and assets are unlimited. Public GET responses are cached at
the edge using their `s-maxage`, which keeps `/news` (11 feeds) light. If you ever see Cloudflare error 1102 on `/api/news`, that is the CPU limit; the Workers Paid plan removes it.
