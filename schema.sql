PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS tracks (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  is_premium INTEGER NOT NULL DEFAULT 0 CHECK (is_premium IN (0, 1)),
  price_kes INTEGER NOT NULL DEFAULT 0 CHECK (price_kes >= 0),
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_tracks_sort ON tracks(sort_order, title);

CREATE TABLE IF NOT EXISTS lessons (
  id TEXT PRIMARY KEY,
  track_id TEXT NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  lesson_type TEXT NOT NULL CHECK (lesson_type IN ('youtube_embed', 'original_video', 'reading')),
  video_id TEXT,
  reading_html TEXT NOT NULL DEFAULT '',
  starter_html TEXT NOT NULL DEFAULT '',
  starter_css TEXT NOT NULL DEFAULT '',
  starter_js TEXT NOT NULL DEFAULT '',
  challenge_prompt TEXT NOT NULL DEFAULT '',
  is_free INTEGER NOT NULL DEFAULT 1 CHECK (is_free IN (0, 1)),
  duration_mins INTEGER NOT NULL DEFAULT 0 CHECK (duration_mins >= 0),
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_lessons_track_sort ON lessons(track_id, sort_order);

CREATE TABLE IF NOT EXISTS enrollments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  track_id TEXT REFERENCES tracks(id) ON DELETE CASCADE,
  plan_type TEXT NOT NULL CHECK (plan_type IN ('one_time', 'subscription')),
  status TEXT NOT NULL CHECK (status IN ('active', 'expired')),
  payment_ref TEXT NOT NULL UNIQUE,
  expires_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  CHECK ((plan_type = 'subscription' AND track_id IS NULL) OR
         (plan_type = 'one_time' AND track_id IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS idx_enrollments_user_track_status
  ON enrollments(user_id, track_id, status, expires_at);

CREATE TABLE IF NOT EXISTS progress (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  saved_html TEXT NOT NULL DEFAULT '',
  saved_css TEXT NOT NULL DEFAULT '',
  saved_js TEXT NOT NULL DEFAULT '',
  completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS books (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  r2_key TEXT,
  external_url TEXT,
  pages INTEGER CHECK (pages IS NULL OR pages >= 0),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  CHECK (r2_key IS NOT NULL OR external_url IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS opportunities (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  organization TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT 'Nairobi / Remote',
  opp_type TEXT NOT NULL CHECK (opp_type IN ('gig', 'internship', 'job', 'hackathon')),
  apply_url TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX IF NOT EXISTS idx_opportunities_active_type
  ON opportunities(is_active, opp_type, created_at);

CREATE TABLE IF NOT EXISTS payment_attempts (
  reference TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  track_id TEXT REFERENCES tracks(id) ON DELETE CASCADE,
  plan_type TEXT NOT NULL CHECK (plan_type IN ('one_time', 'subscription')),
  provider TEXT NOT NULL CHECK (provider IN ('paystack', 'mpesa', 'mock')),
  amount_kes INTEGER NOT NULL CHECK (amount_kes > 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed')),
  provider_checkout_id TEXT UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  CHECK ((plan_type = 'subscription' AND track_id IS NULL) OR
         (plan_type = 'one_time' AND track_id IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS idx_payment_attempts_user_status
  ON payment_attempts(user_id, status, created_at);

INSERT INTO tracks (id, slug, title, subtitle, description, category, is_premium, price_kes, sort_order)
VALUES
  ('track-react-foundations', 'react-foundations', 'React Foundations',
   'Build your first component-driven interfaces',
   'A free, practical introduction to React components, JSX, and reusable UI.',
   'Frontend', 0, 0, 1),
  ('track-fullstack-hono-mpesa', 'fullstack-hono-mpesa', 'Full-Stack Hono + M-Pesa APIs',
   'Ship a production-minded edge application',
   'Build and deploy an API with Hono, Cloudflare D1, and an M-Pesa payment workflow.',
   'Backend', 1, 2500, 2)
ON CONFLICT(slug) DO UPDATE SET
  title = excluded.title, subtitle = excluded.subtitle, description = excluded.description,
  category = excluded.category, is_premium = excluded.is_premium, price_kes = excluded.price_kes,
  sort_order = excluded.sort_order;

INSERT INTO lessons
  (id, track_id, slug, title, lesson_type, video_id, reading_html, starter_html, starter_css, starter_js, challenge_prompt, is_free, duration_mins, sort_order)
VALUES
  ('lesson-react-foundations-intro-components', 'track-react-foundations', 'react-foundations-intro-components',
   'Your First React Components', 'youtube_embed', 'SqcY0GlETPk',
   '<p>React components are small, reusable functions that describe interface elements. Compose focused components to build pages that are easier to understand and maintain.</p><h2>Component basics</h2><p>A component receives inputs through props and returns UI. Keep names capitalized and render data rather than duplicating markup.</p>',
   '<main id="root"><h1>My first component</h1><p>Build a reusable profile card.</p></main>',
   'body { font-family: system-ui, sans-serif; margin: 2rem; } .card { padding: 1rem; border: 1px solid #ccc; border-radius: .75rem; }',
   'const learner = { name: "Amina", role: "Frontend learner" };\ndocument.querySelector("#root").innerHTML += `<section class="card"><strong>${learner.name}</strong><p>${learner.role}</p></section>`;',
   'Create a profile card that displays a name and a role. Keep its markup reusable and accessible.',
   1, 18, 1),
  ('lesson-react-jsx', 'track-react-foundations', 'react-jsx',
   'JSX and Rendering Data', 'reading', NULL,
   '<p>JSX lets you describe UI with a familiar HTML-like syntax inside JavaScript. Expressions in curly braces connect the view to application data.</p><h2>Render a list</h2><p>Use stable keys when rendering collections, and keep user-provided text separate from raw HTML.</p>',
   '<ul id="topics"></ul>',
   'li { margin-block: .5rem; }',
   'const topics = ["JSX", "Props", "Components"];\ndocument.querySelector("#topics").innerHTML = topics.map((topic) => `<li>${topic}</li>`).join("");',
   'Render a short list of learning topics and add a visual style for the list items.',
   1, 12, 2),
  ('lesson-hono-mpesa-checkout', 'track-fullstack-hono-mpesa', 'hono-mpesa-checkout',
   'Designing an M-Pesa Checkout API', 'reading', NULL,
   '<p>Payment APIs should create a server-side pending payment, initiate a provider transaction, and grant access only after a verified provider callback.</p><h2>Trust boundaries</h2><p>Never trust a browser success redirect as proof of payment. Validate callbacks, amounts, currency, and idempotency before granting entitlements.</p>',
   '<form id="checkout"><label>Phone number <input name="phone" inputmode="tel" required></label><button>Request payment</button></form><p id="result" aria-live="polite"></p>',
   'body { font-family: system-ui, sans-serif; max-width: 32rem; margin: 2rem auto; } label, input { display: block; margin-block: .75rem; }',
   'document.querySelector("#checkout").addEventListener("submit", (event) => { event.preventDefault(); document.querySelector("#result").textContent = "Send the phone number to your authenticated checkout API."; });',
   'Sketch a safe checkout flow: validate a Kenyan phone number, submit it to a server endpoint, and show a pending state without marking payment complete.',
   0, 25, 1)
ON CONFLICT(slug) DO UPDATE SET
  track_id = excluded.track_id, title = excluded.title, lesson_type = excluded.lesson_type,
  video_id = excluded.video_id, reading_html = excluded.reading_html,
  starter_html = excluded.starter_html, starter_css = excluded.starter_css,
  starter_js = excluded.starter_js, challenge_prompt = excluded.challenge_prompt,
  is_free = excluded.is_free, duration_mins = excluded.duration_mins, sort_order = excluded.sort_order;

INSERT INTO books (id, title, author, category, description, r2_key, external_url, pages)
VALUES
  ('book-eloquent-javascript', 'Eloquent JavaScript', 'Marijn Haverbeke', 'JavaScript',
   'A freely available book about modern JavaScript, programming, and the browser.', NULL,
   'https://eloquentjavascript.net/Eloquent_JavaScript.pdf', NULL),
  ('book-pro-git', 'Pro Git', 'Scott Chacon and Ben Straub', 'Git',
   'A free book covering Git fundamentals and collaboration workflows.', NULL,
   'https://github.com/progit/progit2/releases/download/2.1.474/progit.pdf', NULL)
ON CONFLICT(id) DO UPDATE SET
  title = excluded.title, author = excluded.author, category = excluded.category,
  description = excluded.description, external_url = excluded.external_url, pages = excluded.pages;

INSERT INTO opportunities (id, title, organization, location, opp_type, apply_url, is_active)
VALUES
  ('opp-nairobi-devfest', 'Nairobi DevFest Community Hackathon', 'GDG Nairobi',
   'Nairobi, Kenya', 'hackathon', 'https://gdg.community.dev/', 1),
  ('opp-kenya-internship', 'Junior Web Developer Internship', 'Africa''s Talking',
   'Nairobi / Hybrid', 'internship', 'https://africastalking.com/careers', 1)
ON CONFLICT(id) DO UPDATE SET
  title = excluded.title, organization = excluded.organization, location = excluded.location,
  opp_type = excluded.opp_type, apply_url = excluded.apply_url, is_active = excluded.is_active;
