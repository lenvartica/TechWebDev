PRAGMA foreign_keys = ON;
BEGIN TRANSACTION;
INSERT INTO tracks (id, slug, title, subtitle, description, category, is_premium, price_kes, sort_order) VALUES ('track-react-foundations', 'react-foundations', 'React Foundations', 'Build your first component-driven interfaces', 'A free, practical introduction to React components, JSX, and reusable UI.', 'Frontend', 0, 0, 1) ON CONFLICT(slug) DO UPDATE SET title = excluded.title, subtitle = excluded.subtitle, description = excluded.description, category = excluded.category, is_premium = excluded.is_premium, price_kes = excluded.price_kes, sort_order = excluded.sort_order;
INSERT INTO lessons (id, track_id, slug, title, lesson_type, video_id, reading_html, starter_html, starter_css, starter_js, challenge_prompt, is_free, duration_mins, sort_order) VALUES ('lesson-react-foundations-intro-components', 'track-react-foundations', 'react-foundations-intro-components', 'Your First React Components', 'youtube_embed', 'SqcY0GlETPk', '<p>React components are small, reusable functions that describe interface elements. Compose focused components to build pages that are easier to understand and maintain.</p>
<h2>Component basics</h2>
<p>A component receives inputs through props and returns UI. Keep names capitalized and render data rather than duplicating markup.</p>
', '<main id="root">
  <h1>My first component</h1>
  <p>Build a reusable profile card.</p>
</main>', 'body {
  font-family: system-ui, sans-serif;
  margin: 2rem;
}

.card {
  padding: 1rem;
  border: 1px solid #ccc;
  border-radius: 0.75rem;
}', 'const learner = { name: "Amina", role: "Frontend learner" };
const root = document.querySelector("#root");
const card = document.createElement("section");
card.className = "card";
card.innerHTML = `<strong>${learner.name}</strong><p>${learner.role}</p>`;
root.append(card);', 'Create a profile card that displays a name and a role. Keep its markup reusable and accessible.', 1, 18, 1) ON CONFLICT(slug) DO UPDATE SET track_id = excluded.track_id, title = excluded.title, lesson_type = excluded.lesson_type, video_id = excluded.video_id, reading_html = excluded.reading_html, starter_html = excluded.starter_html, starter_css = excluded.starter_css, starter_js = excluded.starter_js, challenge_prompt = excluded.challenge_prompt, is_free = excluded.is_free, duration_mins = excluded.duration_mins, sort_order = excluded.sort_order;
COMMIT;
