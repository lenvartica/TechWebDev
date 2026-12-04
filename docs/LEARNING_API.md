# Learning API (Hono / Cloudflare Workers)

The new learning-platform API runs beside the current site backend under `/api/v2`. Existing Supabase-powered pages and routes are unchanged. Responses use `{ "success": true, "data": ... }`; errors use `{ "success": false, "error": { "code": "...", "message": "..." } }`.

## Local setup

1. Install dependencies: `npm install`.
2. Create the D1 database and R2 bucket:
   ```sh
   npx wrangler d1 create techwebdev-learning
   npx wrangler r2 bucket create techwebdev-books
   ```
3. Replace the sample D1 ID in `wrangler.toml` and `wrangler.jsonc` with the ID from the first command.
4. Create `.dev.vars` with a random `JWT_SECRET` of at least 32 characters and, for local payment testing, `PAYMENTS_MOCK_MODE=true`. Do not commit `.dev.vars`.
5. Apply schema and seed data: `npx wrangler d1 execute techwebdev-learning --local --file=schema.sql --config wrangler.toml`.
6. Run `npm run sync:courses` to produce `sync.sql`; optionally use `npm run sync:courses:local` to also run it against local D1.
7. Start the existing site and API together: `npx wrangler dev --config wrangler.toml`.

Use `npx wrangler secret put JWT_SECRET --config wrangler.toml` and `npx wrangler secret put PAYSTACK_SECRET_KEY --config wrangler.toml` for deployment secrets. Paystack is selected automatically when its key is set. For M-Pesa, set `PAYMENT_PROVIDER=mpesa`, `MPESA_ENVIRONMENT=sandbox` or `production`, and store `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_SHORTCODE`, `MPESA_PASSKEY`, and a random `MPESA_CALLBACK_TOKEN` (at least 32 characters) as Worker secrets/variables. Register the HTTPS callback URL `/api/v2/payments/webhooks/mpesa?token=<MPESA_CALLBACK_TOKEN>` with Safaricom; protect and rotate the token because callback URLs can appear in infrastructure logs. Set `PAYMENTS_MOCK_MODE=false` in production. To deploy with the new config use `npx wrangler deploy --config wrangler.toml`.

## API contract

All routes below are prefixed with `/api/v2`. Cookie-based auth uses an HttpOnly, Secure, SameSite=Lax cookie. Send `credentials: "include"` from a browser. `Authorization: Bearer <JWT>` is also accepted.

| Method | Path | Auth | Request/query | Success data |
|---|---|---|---|---|
| POST | `/auth/register` | No | `{ "name", "email", "username", "password" }` | `{ "user": { "id", "name", "email", "username", "role" } }` |
| POST | `/auth/login` | No | `{ "email", "password" }` | `{ "user": ... }` |
| POST | `/auth/logout` | No | No body | `{ "loggedOut": true }` |
| GET | `/auth/me` | Yes | — | `{ "user": ... }` |
| GET | `/tracks` | Optional | `?category=Frontend` | `{ "tracks": [{ "id", "slug", "title", "is_premium", "price_kes", "lesson_count", "completed_count", ... }] }` |
| GET | `/tracks/:slug` | Optional | — | `{ "track": ..., "lessons": [...] }` (lesson list includes completion state) |
| GET | `/lessons/:slug` | Optional | — | `{ "locked": false, "lesson": { "video_id", "reading_html", "starter_html", "starter_css", "starter_js", "challenge_prompt", ... }, "progress": ... }`; locked lessons return title, challenge preview, track price, and null video/reading fields |
| POST | `/lessons/:slug/progress` | Yes | `{ "saved_html": "", "saved_css": "", "saved_js": "", "completed": false }` | `{ "progress": ... }` |
| GET | `/books` | No | `?category=HTML` | `{ "books": [...] }` |
| GET | `/books/:id/download` | No | — | Redirect to a curated HTTPS URL or stream the PDF from R2 |
| GET | `/opportunities` | No | `?type=gig&location=Nairobi` | `{ "opportunities": [...] }` |
| POST | `/payments/checkout/init` | Yes | `{ "planType": "one_time", "trackId": "...", "phoneNumber": "0712345678" }` or `{ "planType": "subscription", "phoneNumber": "0712345678" }` (`phoneNumber` is required for M-Pesa) | `{ "provider", "reference", "amount_kes", "currency", "authorization_url" }`; M-Pesa also returns `checkout_request_id` and `customer_message` |
| POST | `/payments/webhooks/paystack` | Paystack signature | Paystack `charge.success` payload | `{ "received": true, "processed": true, "reference": "..." }` |
| POST | `/payments/webhooks/mpesa?token=...` | Callback token | Safaricom STK callback | `{ "received": true, "processed": true, "reference": "...", "receipt": "..." }` |
| POST | `/payments/mock/confirm` | Yes, local mock mode only | `{ "reference": "..." }` | `{ "reference", "status": "paid", "enrollment_status": "active" }` |

Register requires a password of 10–128 characters. Progress saves are limited to 100 KB per editor field. Checkout amounts are always read from D1; enrollment is granted only after a signature-verified Paystack webhook, a token-authenticated M-Pesa callback with matching amount and receipt, or the explicitly enabled local mock flow. Subscription access lasts 30 days.

## Course authoring

Add a folder at `content/tracks/<track-slug>/` with a validated `track.json` and one or more Markdown lessons. Lesson frontmatter requires `title`, `lesson_type`, `is_free`, `challenge_prompt`, and `sort_order`; `video_id` and `duration_mins` are optional. Fenced `html`, `css`, and `js` blocks become editor starter code; the rest of the Markdown body is rendered to lesson HTML. Run `npm run sync:courses` to generate root-level `sync.sql`, then apply with Wrangler as needed.
