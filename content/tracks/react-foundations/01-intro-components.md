---
title: Your First React Components
lesson_type: youtube_embed
video_id: SqcY0GlETPk
is_free: true
duration_mins: 18
challenge_prompt: Create a profile card that displays a name and a role. Keep its markup reusable and accessible.
sort_order: 1
---

React components are small, reusable functions that describe interface elements. Compose focused components to build pages that are easier to understand and maintain.

## Component basics

A component receives inputs through props and returns UI. Keep names capitalized and render data rather than duplicating markup.

```html
<main id="root">
  <h1>My first component</h1>
  <p>Build a reusable profile card.</p>
</main>
```

```css
body {
  font-family: system-ui, sans-serif;
  margin: 2rem;
}

.card {
  padding: 1rem;
  border: 1px solid #ccc;
  border-radius: 0.75rem;
}
```

```js
const learner = { name: "Amina", role: "Frontend learner" };
const root = document.querySelector("#root");
const card = document.createElement("section");
card.className = "card";
card.innerHTML = `<strong>${learner.name}</strong><p>${learner.role}</p>`;
root.append(card);
```
