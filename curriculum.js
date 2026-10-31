const foundationLessons = [
  { slug: 'html-introduction-websites', title: 'Introduction to websites and HTML', duration: 15, level: 'BEGINNER', description: 'Understand what a website is and what HTML does.', task: 'Create a folder and make an index.html page with a title and heading.', quiz: [{ question: 'What does HTML stand for?', options: ["HighText Machine Language", "HyperText Markup Language", "Hyperlink Text Model"] }, { question: 'What is HTML mainly for?', options: ["Storing data", "Structuring a webpage", "Animating the page"] }] },
  { slug: 'html-documents-and-structure', title: 'HTML documents and basic structure', duration: 20, level: 'BEGINNER', description: 'Use the document skeleton, metadata, and body tags.', task: 'Create a page showing your name, school, course, and country.', quiz: [{ question: 'Which tag holds page metadata?', options: ["<h1>", "<head>", "<body>"] }, { question: 'What does <!DOCTYPE html> do?', options: ["Adds styling", "Tells the browser it is HTML5", "Creates a form"] }] },
  { slug: 'html-tags-elements-attributes', title: 'Tags, elements, and attributes', duration: 18, level: 'BEGINNER', description: 'Learn the difference between tags, elements, and attributes.', task: 'Identify each one in an example and write your own element with an attribute.', quiz: [{ question: 'What is an HTML element?', options: ["A browser feature", "An image source", "A complete tag pair with content"] }, { question: 'What does an attribute do?', options: ["Adds extra information", "Creates a list", "Changes the page language"] }] },
  { slug: 'html-headings-and-paragraphs', title: 'Headings and paragraphs', duration: 20, level: 'BEGINNER', description: 'Use headings and paragraphs to organize content.', task: 'Create six headings and five paragraphs.', quiz: [{ question: 'Which heading is usually main?', options: ["<h1>", "<h2>", "<h6>"] }, { question: 'Why use a logical heading order?', options: ["To add images", "To make text bold", "For clarity and structure"] }] },
  { slug: 'html-text-formatting', title: 'Text formatting', duration: 18, level: 'BEGINNER', description: 'Apply emphasis and highlight key ideas.', task: 'Create a formatted school announcement.', quiz: [{ question: 'Which tag makes text bold?', options: ["<strong>", "<label>", "<small>"] }, { question: 'What does <mark> do?', options: ["Highlights text", "Shows an image", "Adds a link"] }] },
  { slug: 'html-links', title: 'Links', duration: 20, level: 'BEGINNER', description: 'Connect pages and websites with clear links.', task: 'Create navigation links for Home, About, Contact, and an external website.', quiz: [{ question: 'Which attribute gives a link a destination?', options: ["href", "alt", "src"] }, { question: 'What does target="_blank" do?', options: ["Makes it bold", "Opens in a new tab", "Changes background color"] }] },
  { slug: 'html-internal-navigation', title: 'Internal page navigation', duration: 18, level: 'BEGINNER', description: 'Jump between sections with anchors and relative links.', task: 'Build a page with a working nav and section anchors.', quiz: [{ question: 'What is a relative link?', options: ["A link inside the same project", "A link that changes the title", "A link to a remote website"] }, { question: 'What does href="#contact" target?', options: ["The CSS file", "The section with id=\"contact\"", "The browser home page"] }] },
  { slug: 'html-images', title: 'Images', duration: 20, level: 'BEGINNER', description: 'Add images with useful alt text and sizing.', task: 'Create an image gallery with five images.', quiz: [{ question: 'What does alt text do?', options: ["Describes the image for screen readers", "Changes the image size", "Adds a link"] }, { question: 'Which attribute points to the image file?', options: ["title", "class", "src"] }] },
  { slug: 'html-image-captions-and-figures', title: 'Image captions and figures', duration: 16, level: 'BEGINNER', description: 'Group an image and its explanation.', task: 'Create three figures with captions.', quiz: [{ question: 'Which element groups an image and caption?', options: ["<article>", "<figure>", "<img>"] }, { question: 'Why use figcaption?', options: ["To provide a description", "To hide the image", "To style the page"] }] },
  { slug: 'html-lists', title: 'Lists', duration: 22, level: 'BEGINNER', description: 'Organize information into lists.', task: 'Create a shopping list, a top-10 list, and a computer terms list.', quiz: [{ question: 'Which tag creates an unordered list?', options: ["<dl>", "<ol>", "<ul>"] }, { question: 'What is a description list used for?', options: ["Showing images", "Adding links", "Pairing terms with explanations"] }] }
];

const structureLessons = [
  { slug: 'html-tables-introduction', title: 'Introduction to tables', duration: 25, level: 'BEGINNER', description: 'Use tables for rows and columns of tabular data.', task: 'Create a student table with name, admission number, course, and grade.', quiz: [{ question: 'Which tag creates a row?', options: ["<tr>", "<td>", "<th>"] }, { question: 'What is <th> for?', options: ["Header cells", "Sections", "Images"] }] },
  { slug: 'html-advanced-tables', title: 'Advanced tables', duration: 25, level: 'INTERMEDIATE', description: 'Use captions and grouped sections for complex tables.', task: 'Create a weekly timetable with captions and row and column groups.', quiz: [{ question: 'What does colspan do?', options: ["Spans across columns", "Changes text size", "Adds spacing"] }, { question: 'Why use thead and tbody?', options: ["It adds video controls", "Better structure and readability", "It hides content"] }] },
  { slug: 'html-table-accessibility', title: 'Table accessibility', duration: 20, level: 'INTERMEDIATE', description: 'Make tables usable with proper headings and structure.', task: 'Improve the last table with accessible headings and scope.', quiz: [{ question: 'What does scope="col" do?', options: ["Applies a header to a column", "Increases font size", "Adds a background"] }, { question: 'Why use captions?', options: ["To hide content", "To add navigation", "To describe the table purpose"] }] },
  { slug: 'html-div-and-span', title: 'Div and span', duration: 18, level: 'BEGINNER', description: 'Group blocks and style inline text.', task: 'Create a page with a header, content, sidebar, and footer.', quiz: [{ question: 'Which element is block-level?', options: ["<div>", "<title>", "<span>"] }, { question: 'When should you use <span>?', options: ["For inline highlighting", "To create a page section", "To make a table"] }] },
  { slug: 'html-comments', title: 'HTML comments', duration: 12, level: 'BEGINNER', description: 'Add notes in your code without affecting the page.', task: 'Add comments to a page and create a complete page from the first lessons.', quiz: [{ question: 'What does <!-- comment --> do?', options: ["Creates a form", "Adds notes ignored by the browser", "Changes the layout"] }, { question: 'Why use comments?', options: ["To show text in the page", "To speed up loading", "To explain code clearly"] }] },
  { slug: 'html-forms-introduction', title: 'Introduction to forms', duration: 22, level: 'BEGINNER', description: 'Collect user information with forms.', task: 'Create a registration form with a name field and submit button.', quiz: [{ question: 'What is the purpose of a form?', options: ["To collect user information", "To display images", "To play audio"] }, { question: 'Which element creates a button?', options: ["<label>", "<input>", "<button>"] }] },
  { slug: 'html-input-types', title: 'Input types', duration: 24, level: 'BEGINNER', description: 'Use the right field for each kind of input.', task: 'Build a student registration form using at least four input types.', quiz: [{ question: 'Which input type is for email?', options: ["number", "email", "text"] }, { question: 'Which input type lets users pick a color?', options: ["range", "date", "color"] }] },
  { slug: 'html-labels-and-form-accessibility', title: 'Labels and form accessibility', duration: 18, level: 'BEGINNER', description: 'Connect each label correctly and build accessible forms.', task: 'Create a proper login form with labels and clear structure.', quiz: [{ question: 'Why use for on a label?', options: ["To hide the field", "To set a page color", "To connect it to the matching input"] }, { question: 'Why is accessibility important in forms?', options: ["It changes all user fonts", "Users can complete forms with a keyboard and screen reader", "It removes validation"] }] },
  { slug: 'html-radio-and-checkboxes', title: 'Radio buttons and checkboxes', duration: 20, level: 'BEGINNER', description: 'Collect choices with radio buttons and checkboxes.', task: 'Create a course registration form using both input types.', quiz: [{ question: 'Use radio for…', options: ["Multiple choices", "Typing text", "One choice from many"] }, { question: 'What do checkboxes allow?', options: ["Multiple selections", "A date pick", "Only one selection"] }] },
  { slug: 'html-select-textarea-buttons', title: 'Select, textarea, and buttons', duration: 22, level: 'BEGINNER', description: 'Use lists, long-form text, and actions.', task: 'Create a contact form with a select list, textarea, and submit button.', quiz: [{ question: 'Which element creates a dropdown list?', options: ["<textarea>", "<input>", "<select>"] }, { question: 'What does textarea allow?', options: ["Choosing a color", "Multi-line text entry", "Opening a file"] }] }
];

const formLessons = [
  { slug: 'html-fieldsets-and-legends', title: 'Fieldsets and legends', duration: 18, level: 'INTERMEDIATE', description: 'Organize related form controls into groups.', task: 'Create a personal info form with grouped sections.', quiz: [{ question: 'Which element groups form controls?', options: ["<fieldset>", "<ol>", "<label>"] }, { question: 'What is the purpose of <legend>?', options: ["Adds a button", "Changes the current page", "Names the fieldset"] }] },
  { slug: 'html-form-validation', title: 'Form validation', duration: 24, level: 'INTERMEDIATE', description: 'Use built-in validation attributes and clear constraints.', task: 'Create a form with required fields and restrictive patterns.', quiz: [{ question: 'What does required do?', options: ["Adds animation", "Forces entry before submission", "Changes the page color"] }, { question: 'Which input type is used for numbers?', options: ["range", "date", "number"] }] },
  { slug: 'html-form-layouts', title: 'Form layouts', duration: 20, level: 'INTERMEDIATE', description: 'Design usable, responsive forms.', task: 'Create a modern registration form with labels and spacing.', quiz: [{ question: 'Why add structure to forms?', options: ["Improves usability and readability", "Removes browser defaults", "Adds hidden text"] }, { question: 'What helps forms adapt on smaller screens?', options: ["More labels", "Script without CSS", "Responsive CSS and clear structure"] }] },
  { slug: 'html-semantics-introduction', title: 'Introduction to semantic HTML', duration: 22, level: 'BEGINNER', description: 'Understand why semantic tags improve meaning.', task: 'Rewrite a plain page with semantic structure.', quiz: [{ question: 'What does semantic HTML do?', options: ["Creates images", "Adds animation", "Describes content meaning clearly"] }, { question: 'Which tag often marks a page section?', options: ["<button>", "<p>", "<section>"] }] },
  { slug: 'html-articles-sections-asides', title: 'Articles, sections, and asides', duration: 24, level: 'INTERMEDIATE', description: 'Use article, section, and aside to organize content with meaning.', task: 'Write a blog landing page in semantic markup.', quiz: [{ question: 'What is <article> for?', options: ["Site navigation", "Independent content like a blog post", "Form labels"] }, { question: 'When use <aside>?', options: ["For an image caption", "For headings", "For related supplemental content"] }] },
  { slug: 'html-header-footer-nav', title: 'Header, footer, and navigation', duration: 20, level: 'BEGINNER', description: 'Build top-level site infrastructure with semantic regions.', task: 'Create a complete homepage header and footer with navigation.', quiz: [{ question: 'Which tag holds page navigation?', options: ["<footer>", "<main>", "<nav>"] }, { question: 'What belongs in a footer?', options: ["Only headings", "Only background colors", "Useful links and contact details"] }] },
  { slug: 'html-main-and-figure', title: 'Main and figure elements', duration: 18, level: 'INTERMEDIATE', description: 'Mark the primary content and supporting media clearly.', task: 'Build a page with a main content area and several figures.', quiz: [{ question: 'Why use <main>?', options: ["To change text direction", "To add links", "To identify the page’s main content"] }, { question: 'What is a figure used for?', options: ["To collect a form", "To add a menu", "Self-contained media with caption"] }] },
  { slug: 'html-semantic-landmarks', title: 'Semantic landmarks', duration: 20, level: 'INTERMEDIATE', description: 'Improve structure with landmarks for accessibility.', task: 'Create a landing page using the key semantic landmarks.', quiz: [{ question: 'Which landmark marks the primary content?', options: ["<main>", "<header>", "<aside>"] }, { question: 'Why are semantic landmarks useful?', options: ["They help navigation and accessibility", "They change fonts", "They create animations"] }] },
  { slug: 'html-syntax-best-practices', title: 'HTML syntax and best practices', duration: 22, level: 'INTERMEDIATE', description: 'Write clean and maintainable HTML.', task: 'Refactor a messy page into clean, valid markup.', quiz: [{ question: 'Why indent your HTML?', options: ["It increases page size", "It is easier to read and maintain", "It turns tags into images"] }, { question: 'What does valid HTML help with?', options: ["Faster internet speed", "Browser consistency and accessibility", "Automatic downloads"] }] },
  { slug: 'html-embedded-media', title: 'Embedded media', duration: 22, level: 'BEGINNER', description: 'Add image, audio, and video content in a structured way.', task: 'Create a media page with one image, one audio file, and one video embed.', quiz: [{ question: 'Which tag embeds video?', options: ["<video>", "<embed>", "<audio>"] }, { question: 'Why use controls on media tags?', options: ["It adds captions automatically", "Users can play and pause media", "It changes the page theme"] }] }
];

const mediaLessons = [
  { slug: 'html-meta-tags', title: 'Meta tags and document metadata', duration: 18, level: 'INTERMEDIATE', description: 'Set up page metadata for SEO, the browser, and social sharing.', task: 'Create a webpage with a title, description, and social preview metadata.', quiz: [{ question: 'What does the meta description tag do?', options: ["Adds a button", "Creates a table", "Summarizes the page in search results"] }, { question: 'Why use a page title?', options: ["It adds animation", "It plays the page audio", "It appears in the browser tab and search results"] }] },
  { slug: 'html-aria-and-accessibility', title: 'ARIA and accessibility basics', duration: 20, level: 'INTERMEDIATE', description: 'Use accessible patterns to improve navigation for everyone.', task: 'Add accessible labels and landmark roles to a demo interface.', quiz: [{ question: 'What is ARIA used for?', options: ["CSS layout", "Accessibility metadata for assistive tech", "HTML syntax"] }, { question: 'Why does keyboard navigation matter?', options: ["It changes colors", "People can use the site without a mouse", "It creates animations"] }] },
  { slug: 'html-anchors-and-bookmarks', title: 'Anchors and bookmarks', duration: 16, level: 'BEGINNER', description: 'Link to sections within a page with anchors.', task: 'Build a landing page with a sticky navigation and jump links.', quiz: [{ question: 'How do you create an anchor target?', options: ["Write inline CSS", "Use a class name", "Add an id attribute to an element"] }, { question: 'What is a bookmark link?', options: ["A metadata tag", "A button style", "A link to a section on the same page"] }] },
  { slug: 'html-inline-vs-block', title: 'Inline vs block elements', duration: 17, level: 'BEGINNER', description: 'Learn how HTML elements flow in a document.', task: 'Create a short paragraph with inline and block elements side by side.', quiz: [{ question: 'Which element is inline by default?', options: ["<section>", "<span>", "<p>"] }, { question: 'What does block-level formatting do?', options: ["Starts on a new line and takes extra width", "Deploys an image", "Creates a table"] }] },
  { slug: 'html-attribute-practice', title: 'Attributes in practice', duration: 19, level: 'BEGINNER', description: 'Use attributes to add specific information and behavior.', task: 'Create a profile card with a title, image, and links.', quiz: [{ question: 'Which attribute adds a tooltip?', options: ["title", "href", "src"] }, { question: 'Why are attributes useful?', options: ["They hide content from users", "They remove whitespace", "They provide extra information and functionality"] }] },
  { slug: 'html-structure-checklist', title: 'HTML structure checklist', duration: 21, level: 'INTERMEDIATE', description: 'Review quality checks before publishing a page.', task: 'Audit a page and fix validation and structure issues.', quiz: [{ question: 'What should every page have?', options: ["A random color scheme", "A proper document structure and heading order", "A network request"] }, { question: 'Why check structure?', options: ["It adds more scripts", "It keeps pages accessible and easy to maintain", "It hides the content"] }] },
  { slug: 'html-quote-cite-code', title: 'Quotes, citations, and code', duration: 18, level: 'BEGINNER', description: 'Format references and code snippets correctly.', task: 'Write a note with a quote, a citation, and a short code sample.', quiz: [{ question: 'Which element marks a short inline quote?', options: ["<blockquote>", "<q>", "<cite>"] }, { question: 'When use <code>?', options: ["For programming examples", "For image references", "For navigation"] }] },
  { slug: 'html-time-and-address', title: 'Time and address content', duration: 16, level: 'BEGINNER', description: 'Use semantic tags for dates and contact details.', task: 'Create a contact section with hours and address.', quiz: [{ question: 'Which element represents a date or time?', options: ["<label>", "<time>", "<address>"] }, { question: 'Why use <address>?', options: ["To make a button", "To group images", "To mark contact information"] }] },
  { slug: 'html-typography-patterns', title: 'Typography patterns', duration: 20, level: 'BEGINNER', description: 'Apply meaningful markup to text content.', task: 'Build a mini article with highlighted phrases and definitions.', quiz: [{ question: 'Why not use bold tags for all emphasis?', options: ["It is faster to code", "It makes pages heavier", "Semantic markup is more meaningful and accessible"] }, { question: 'Which element marks a definition?', options: ["<dd>", "<dt>", "<dl>"] }] },
  { slug: 'html-portfolio-skeleton', title: 'Portfolio skeleton', duration: 25, level: 'INTERMEDIATE', description: 'Build a simple portfolio layout with structured sections.', task: 'Create a one-page portfolio with about, work, skills, and contact content.', quiz: [{ question: 'Why use sections in a portfolio?', options: ["To organize the content clearly", "To hide the layout", "To create forms"] }, { question: 'What makes a portfolio easy to navigate?', options: ["Random color choices", "A large amount of JavaScript", "Consistent headings and anchor links"] }] }
];

const proLessons = [
  { slug: 'html-pro-brand-landing-page', title: 'Pro brand landing page', duration: 30, level: 'ADVANCED', description: 'Design a polished landing page for a business or personal brand.', task: 'Create a one-page brand landing page with hero, features, testimonials, and contact CTA.', quiz: [{ question: 'What is the main purpose of a landing page?', options: ["To convince a visitor to take action", "To show a list of files", "To hide the content"] }, { question: 'Why use a clear CTA?', options: ["It guides the user to the next step", "It adds extra JS", "It reduces accessibility"] }] },
  { slug: 'html-pro-portfolio-showcase', title: 'Pro portfolio showcase', duration: 32, level: 'ADVANCED', description: 'Turn a basic portfolio into a polished showcase with stronger structure and presentation.', task: 'Design a portfolio with a hero section, project cards, and a working contact form.', quiz: [{ question: 'What makes a portfolio feel professional?', options: ["Clear structure, hierarchy, and polish", "Hidden content", "No metadata"] }, { question: 'Why use project cards?', options: ["To present work in a scannable way", "To hide images", "To remove navigation"] }] },
  { slug: 'html-pro-form-system', title: 'Pro form system', duration: 28, level: 'ADVANCED', description: 'Build conversion-focused form patterns and richer interaction design.', task: 'Create a multi-step booking or lead form with labels, validation, and button hierarchy.', quiz: [{ question: 'Why use form validation?', options: ["To reduce errors and improve user flow", "To add more headings", "To slow the page down"] }, { question: 'What is a good form button pattern?', options: ["Long and distracting", "Clear, visible, and action-oriented", "Hidden and generic"] }] },
  { slug: 'html-pro-content-blocks', title: 'Pro content blocks', duration: 26, level: 'ADVANCED', description: 'Use structured sections to present feature sets and offer details.', task: 'Build a pricing or feature section with clear callouts and hierarchy.', quiz: [{ question: 'Why structure content blocks clearly?', options: ["It shortens code", "Users scan and understand quickly", "It removes all spaces"] }, { question: 'What makes a feature list effective?', options: ["Only images", "Clear labels and consistent rhythm", "Only large text"] }] },
  { slug: 'html-pro-testimonial-layout', title: 'Pro testimonial layout', duration: 24, level: 'ADVANCED', description: 'Present trust signals and social proof with carefully structured content.', task: 'Create a testimonial section with names, roles, and quotes.', quiz: [{ question: 'Why include source names?', options: ["It hides the quote", "It adds credibility and trust", "It makes content louder"] }, { question: 'How should testimonial content be structured?', options: ["Clearly, with readable headings and quotes", "Inside a single paragraph only", "Without any headings"] }] },
  { slug: 'html-pro-cta-journeys', title: 'Pro call-to-action journeys', duration: 27, level: 'ADVANCED', description: 'Combine sections to guide a user through a decision path.', task: 'Create a product page with a hero, benefits, CTA, and final action block.', quiz: [{ question: 'Why place CTAs in multiple spots?', options: ["To break the page layout", "To guide the user through the journey", "To hide the content"] }, { question: 'What does a strong CTA do?', options: ["Explains the next step clearly and confidently", "Changes the font size randomly", "Makes the page longer"] }] },
  { slug: 'html-pro-accessibility-audit', title: 'Pro accessibility audit', duration: 30, level: 'ADVANCED', description: 'Review a design against quality, usability, and accessibility standards.', task: 'Audit an interface and fix missing labels, contrast issues, and structure problems.', quiz: [{ question: 'Why audit for accessibility?', options: ["To reduce productivity", "To remove colors", "To improve usability for everyone"] }, { question: 'What common issue should you fix first?', options: ["Extra paragraphs", "Unexpected spacing", "Missing labels and landmarks"] }] },
  { slug: 'html-pro-card-grid', title: 'Pro card grid', duration: 25, level: 'ADVANCED', description: 'Craft reusable content blocks that keep a layout elegant and scannable.', task: 'Create a responsive card grid for features, team members, or services.', quiz: [{ question: 'Why use a grid?', options: ["It removes all spacing", "It organizes content evenly and consistently", "It hides text"] }, { question: 'What improves card readability?', options: ["Randomly sized images", "Very long code blocks", "Clear titles, consistent spacing, and strong hierarchy"] }] },
  { slug: 'html-pro-launch-page', title: 'Pro launch page', duration: 34, level: 'ADVANCED', description: 'Build a launch-focused web page for a product or service release.', task: 'Create a launch page with a strong headline, list of benefits, and a signup section.', quiz: [{ question: 'What is the goal of a launch page?', options: ["To remove all links", "To make the browser slow", "To create excitement and encourage signup"] }, { question: 'Why use a strong headline?', options: ["It adds invisible HTML", "It communicates the value immediately", "It adds extra script"] }] },
  { slug: 'html-pro-case-study', title: 'Pro case study page', duration: 33, level: 'ADVANCED', description: 'Package results into a persuasive, structured case study.', task: 'Design a case study page with challenge, process, results, and proof.', quiz: [{ question: 'What should a case study explain?', options: ["Only the footer", "The problem, solution, and result", "Only the color palette"] }, { question: 'Why include proof?', options: ["It builds trust and credibility", "It increases file size", "It fills empty space"] }] }
];

const schoolCourses = [
  {
    slug: 'html-foundations',
    title: 'HTML Foundations',
    description: 'Learn the core HTML building blocks and build your first real web pages.',
    category: 'foundations',
    color: 'lime',
    label: 'FOUNDATIONS',
    lessonNotes: 'HTML describes the structure and meaning of page content. Elements are written with tags, nested inside the document, and given attributes when they need extra information. Start with a valid document skeleton, then add content in a logical order.',
    example: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>My first page</title>
</head>
<body>
  <main>
    <h1>Welcome</h1>
    <p>This is my first webpage.</p>
    <a href="about.html">Learn about me</a>
  </main>
</body>
</html>`,
    lessons: foundationLessons
  },
  {
    slug: 'html-structure',
    title: 'HTML Structure and Content',
    description: 'Organize information with tables, lists, sections, and reusable layout patterns.',
    category: 'vibe',
    color: 'violet',
    label: 'CONTENT',
    lessonNotes: 'Choose HTML elements according to the kind of content they contain. Use lists for grouped items, tables for data that belongs in rows and columns, and semantic sections to make a page easier to understand and navigate.',
    example: `<section aria-labelledby="results-title">
  <h2 id="results-title">Student results</h2>
  <table>
    <caption>Term one grades</caption>
    <thead>
      <tr>
        <th scope="col">Student</th>
        <th scope="col">Grade</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Amina</td>
        <td>A</td>
      </tr>
    </tbody>
  </table>
</section>`,
    lessons: structureLessons
  },
  {
    slug: 'html-forms',
    title: 'Forms and Semantic HTML',
    description: 'Build forms, review accessibility, and use semantic tags to improve meaning.',
    category: 'projects',
    color: 'sky',
    label: 'PRACTICE',
    lessonNotes: 'Forms collect information through controls such as text fields, choices, and buttons. Give each control a programmatic label, group related choices, and use built-in validation attributes where they match the information being collected.',
    example: `<form action="/register" method="post">
  <fieldset>
    <legend>Contact details</legend>
    <label for="email">Email address</label>
    <input id="email" name="email" type="email" autocomplete="email" required>
  </fieldset>
  <button type="submit">Register</button>
</form>`,
    lessons: formLessons
  },
  {
    slug: 'html-advanced-layout',
    title: 'Advanced HTML Patterns',
    description: 'Polish your markup with metadata, accessibility, and richer page structures.',
    category: 'advanced',
    color: 'amber',
    label: 'ADVANCED',
    lessonNotes: 'Professional HTML also considers how pages are discovered, shared, accessed, and loaded. Add useful metadata, preserve semantic structure, and choose responsive media patterns that provide appropriate content for different screens.',
    example: `<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Stories and resources for our community.">
  <title>Community Journal</title>
</head>
<body>
  <main>
    <article>
      <h1>Community garden opens</h1>
      <p>Read the latest update from our neighborhood.</p>
    </article>
  </main>
</body>`,
    lessons: mediaLessons
  },
  {
    slug: 'html-pro-lab',
    title: 'Pro HTML Lab',
    description: 'Create polished, conversion-ready landing pages and expert-level HTML sections.',
    category: 'professional',
    color: 'rose',
    label: 'PRO',
    lessonNotes: 'Polished production pages combine clear content hierarchy, accessible controls, and purposeful calls to action. Keep the markup meaningful so visitors and assistive technologies can understand what each section offers.',
    example: `<main>
  <section aria-labelledby="intro-title">
    <p class="eyebrow">A simpler way to plan</p>
    <h1 id="intro-title">Make room for your next big idea.</h1>
    <p>Bring your projects and notes together in one calm workspace.</p>
    <a class="button" href="/signup">Start your free account</a>
  </section>
  <section aria-labelledby="features-title">
    <h2 id="features-title">Everything in one place</h2>
    <ul>
      <li>Organize your projects</li>
      <li>Share progress with your team</li>
    </ul>
  </section>
</main>`,
    lessons: proLessons
  }
];

const courseCatalog = schoolCourses.map((course) => ({
  ...course,
  lessons: course.lessons.map((lesson) => ({
    ...lesson,
    videoId: lesson.videoId || 'qz0aGYrrlhU',
    videoTitle: lesson.videoTitle || 'HTML Tutorial for Beginners: HTML Crash Course',
    videoChannel: lesson.videoChannel || 'Programming with Mosh',
    courseSlug: course.slug,
    courseTitle: course.title,
    label: course.label
  }))
}));

window.TWD_COURSES = courseCatalog;
window.TWD_LESSONS = courseCatalog.flatMap((course) => course.lessons);
