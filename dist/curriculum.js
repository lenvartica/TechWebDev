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





// <generated:new-courses> (edit tools/src/new-lessons.js then run: node tools/build.js)
schoolCourses.push({
  "slug": "css-essentials",
  "title": "CSS Essentials",
  "description": "Style the web: selectors, the box model, flexbox, grid, responsive design, theming and animation, finishing with a styled landing page.",
  "category": "css",
  "color": "sky",
  "label": "CSS",
  "lessonNotes": "CSS turns structure into design. Start with a clean box model, build layouts with flexbox and grid, make everything responsive with a mobile-first mindset and keep colours in variables so a theme can change in one place.",
  "example": ".card {\n  display: grid;\n  gap: 1rem;\n  padding: 1.25rem;\n  border-radius: 12px;\n  background: var(--paper, #f3f3ed);\n}\n@media (min-width: 700px) {\n  .card { grid-template-columns: 1fr 2fr; }\n}",
  "lessons": [
    {
      "slug": "css-introduction",
      "title": "Introduction to CSS",
      "duration": 18,
      "level": "BEGINNER",
      "description": "Connect a stylesheet and style your first elements with rules.",
      "task": "Link a styles.css file to your page and style the body, headings and links.",
      "quiz": [
        {
          "question": "What does CSS control?",
          "options": [
            "What a page means",
            "How a server stores data",
            "How a page looks"
          ]
        },
        {
          "question": "Which element links an external stylesheet?",
          "options": [
            "<script href=\"styles.css\">",
            "<link rel=\"stylesheet\" href=\"styles.css\">",
            "<style src=\"styles.css\">"
          ]
        },
        {
          "question": "What ends each CSS declaration?",
          "options": [
            "A semicolon",
            "A comma",
            "A colon"
          ]
        },
        {
          "question": "In h1 { color: blue; } what is \"h1\"?",
          "options": [
            "The property",
            "The selector",
            "The value"
          ]
        }
      ]
    },
    {
      "slug": "css-selectors-specificity",
      "title": "Selectors and specificity",
      "duration": 22,
      "level": "BEGINNER",
      "description": "Target elements with type, class, id, attribute and combinator selectors.",
      "task": "Style a card list using a class selector, a descendant selector and a :hover state.",
      "quiz": [
        {
          "question": "Which selector targets class \"card\"?",
          "options": [
            "#card",
            "card",
            ".card"
          ]
        },
        {
          "question": "Which has the highest specificity?",
          "options": [
            "An id selector",
            "A type selector",
            "A class selector"
          ]
        },
        {
          "question": "What does the child combinator \">\" select?",
          "options": [
            "Following siblings",
            "Direct children only",
            "All descendants"
          ]
        },
        {
          "question": "Which pseudo-class styles an element under the mouse?",
          "options": [
            ":focus-within",
            ":active-link",
            ":hover"
          ]
        }
      ]
    },
    {
      "slug": "css-box-model",
      "title": "The box model",
      "duration": 22,
      "level": "BEGINNER",
      "description": "Understand content, padding, border and margin, and size boxes with confidence.",
      "task": "Build a card with padding, a border and margin, then switch box-sizing and compare.",
      "quiz": [
        {
          "question": "Which layer is outside the border?",
          "options": [
            "Content",
            "Padding",
            "Margin"
          ]
        },
        {
          "question": "What does box-sizing: border-box do?",
          "options": [
            "Adds extra margin",
            "Removes the border",
            "Includes padding and border in the width"
          ]
        },
        {
          "question": "Which declaration centres a fixed-width block?",
          "options": [
            "padding: auto;",
            "text-align: block;",
            "margin: 0 auto;"
          ]
        },
        {
          "question": "Which space sits inside the border?",
          "options": [
            "Padding",
            "Margin",
            "Outline"
          ]
        }
      ]
    },
    {
      "slug": "css-colors-typography",
      "title": "Colour and typography",
      "duration": 22,
      "level": "BEGINNER",
      "description": "Choose readable colours, web fonts and comfortable text settings.",
      "task": "Style an article with a readable font size, line height, line length and accessible colours.",
      "quiz": [
        {
          "question": "What is the WCAG contrast target for normal body text?",
          "options": [
            "2:1",
            "4.5:1",
            "1.2:1"
          ]
        },
        {
          "question": "Which unit scales with the user's font settings?",
          "options": [
            "pt",
            "rem",
            "px"
          ]
        },
        {
          "question": "Which value is a sensible line-height for body text?",
          "options": [
            "0.5",
            "1.5",
            "5"
          ]
        },
        {
          "question": "What does max-width: 65ch limit?",
          "options": [
            "Font weight",
            "Line length",
            "Image height"
          ]
        }
      ]
    },
    {
      "slug": "css-flexbox",
      "title": "Flexbox layout",
      "duration": 25,
      "level": "INTERMEDIATE",
      "description": "Lay out rows and columns with flex containers and items.",
      "task": "Build a responsive navigation bar and a row of cards with flexbox.",
      "quiz": [
        {
          "question": "Which declaration creates a flex container?",
          "options": [
            "display: flex;",
            "flex: container;",
            "position: flex;"
          ]
        },
        {
          "question": "Which property spaces items along the main axis?",
          "options": [
            "justify-content",
            "align-content-main",
            "text-align"
          ]
        },
        {
          "question": "What does gap do?",
          "options": [
            "Adds space between items",
            "Removes padding",
            "Aligns text"
          ]
        },
        {
          "question": "Which makes items wrap onto new lines?",
          "options": [
            "flex-wrap: wrap;",
            "flex-flow: none;",
            "wrap: true;"
          ]
        }
      ]
    },
    {
      "slug": "css-grid",
      "title": "CSS Grid layout",
      "duration": 25,
      "level": "INTERMEDIATE",
      "description": "Build two-dimensional layouts with rows, columns and areas.",
      "task": "Create a responsive card grid that adapts without media queries.",
      "quiz": [
        {
          "question": "Which property defines grid columns?",
          "options": [
            "grid-columns-set",
            "flex-columns",
            "grid-template-columns"
          ]
        },
        {
          "question": "What does 1fr mean?",
          "options": [
            "One pixel",
            "One full row",
            "One share of the free space"
          ]
        },
        {
          "question": "Which creates a responsive grid without media queries?",
          "options": [
            "repeat(auto-fit, minmax(...))",
            "display: responsive;",
            "float: grid;"
          ]
        },
        {
          "question": "Grid is best for which kind of layout?",
          "options": [
            "Two-dimensional",
            "Only a single row",
            "Only text styling"
          ]
        }
      ]
    },
    {
      "slug": "css-responsive-design",
      "title": "Responsive design",
      "duration": 25,
      "level": "INTERMEDIATE",
      "description": "Make pages work on every screen with fluid layouts and media queries.",
      "task": "Make a two-column layout collapse to one column on phones.",
      "quiz": [
        {
          "question": "What does mobile-first mean?",
          "options": [
            "Desktop styles come first",
            "Base styles target small screens first",
            "Only phones are supported"
          ]
        },
        {
          "question": "Which media query adds styles at 700px and wider?",
          "options": [
            "@media (max-width: 700px)",
            "@media (min-width: 700px)",
            "@screen 700px"
          ]
        },
        {
          "question": "Which keeps an image inside its container?",
          "options": [
            "width: 1000px;",
            "max-width: 100%;",
            "overflow: image;"
          ]
        },
        {
          "question": "Which tag is needed for responsive pages on phones?",
          "options": [
            "The viewport meta tag",
            "The base tag",
            "The canvas tag"
          ]
        }
      ]
    },
    {
      "slug": "css-variables-theming",
      "title": "Variables and theming",
      "duration": 20,
      "level": "INTERMEDIATE",
      "description": "Use custom properties to build a theme and a dark mode switch.",
      "task": "Define a colour palette with variables and add a prefers-color-scheme dark mode.",
      "quiz": [
        {
          "question": "How do you read a variable named --accent?",
          "options": [
            "$accent",
            "var(--accent)",
            "get(--accent)"
          ]
        },
        {
          "question": "Where are global variables usually declared?",
          "options": [
            "body::global",
            "html.vars",
            ":root"
          ]
        },
        {
          "question": "Which media feature detects a dark theme preference?",
          "options": [
            "theme-mode",
            "dark-mode-only",
            "prefers-color-scheme"
          ]
        },
        {
          "question": "Custom property names start with…",
          "options": [
            "Two dashes",
            "A dollar sign",
            "An at sign"
          ]
        }
      ]
    },
    {
      "slug": "css-transitions-animations",
      "title": "Transitions and animation",
      "duration": 22,
      "level": "INTERMEDIATE",
      "description": "Add smooth motion with transitions, transforms and keyframes, accessibly.",
      "task": "Animate a button hover and a bouncing element, and respect reduced motion.",
      "quiz": [
        {
          "question": "Which properties are best to animate for performance?",
          "options": [
            "margin and padding",
            "width and height",
            "transform and opacity"
          ]
        },
        {
          "question": "What does @keyframes define?",
          "options": [
            "The steps of an animation",
            "A font face",
            "A media query"
          ]
        },
        {
          "question": "Which media feature detects a motion preference?",
          "options": [
            "animation-mode",
            "motion-safe-only",
            "prefers-reduced-motion"
          ]
        },
        {
          "question": "What does a transition do?",
          "options": [
            "Hides an element",
            "Loads a stylesheet",
            "Smooths a change between two states"
          ]
        }
      ]
    },
    {
      "slug": "css-positioning-layers",
      "title": "Positioning and layers",
      "duration": 22,
      "level": "INTERMEDIATE",
      "description": "Use position, z-index and sticky headers without breaking layouts.",
      "task": "Build a sticky header and a badge positioned over the corner of a card.",
      "quiz": [
        {
          "question": "Which position keeps an element at the top while scrolling?",
          "options": [
            "sticky",
            "inline",
            "static"
          ]
        },
        {
          "question": "An absolute element is placed against…",
          "options": [
            "The nearest positioned ancestor",
            "The document title",
            "The previous sibling"
          ]
        },
        {
          "question": "Which creates the anchor for absolute children?",
          "options": [
            "float: left;",
            "position: relative;",
            "display: anchor;"
          ]
        },
        {
          "question": "Which property controls stacking order?",
          "options": [
            "z-index",
            "order-depth",
            "stack-level"
          ]
        }
      ]
    },
    {
      "slug": "css-capstone-landing-page",
      "title": "Capstone: style a landing page",
      "duration": 40,
      "level": "INTERMEDIATE",
      "description": "Combine layout, type, colour and responsiveness into one polished page.",
      "task": "Style the HTML landing page you built earlier: hero, feature grid, call to action and footer, mobile-first.",
      "quiz": [
        {
          "question": "Which function gives fluid, bounded font sizes?",
          "options": [
            "fixed()",
            "clamp()",
            "limit()"
          ]
        },
        {
          "question": "Which pseudo-class shows a focus ring for keyboard users?",
          "options": [
            ":focus-visible",
            ":tab",
            ":keyboard-only"
          ]
        },
        {
          "question": "What is a good smallest width to test?",
          "options": [
            "2000px",
            "50px",
            "320px"
          ]
        },
        {
          "question": "Why put colours into variables?",
          "options": [
            "To change a theme from one place",
            "To make files smaller only",
            "Because CSS requires it"
          ]
        }
      ]
    }
  ]
});
schoolCourses.push({
  "slug": "javascript-essentials",
  "title": "JavaScript Essentials",
  "description": "Bring pages to life: variables, functions, arrays, the DOM, events, fetch and storage, finishing with a working interactive app.",
  "category": "javascript",
  "color": "violet",
  "label": "JAVASCRIPT",
  "lessonNotes": "JavaScript adds behaviour. Learn to store data in variables, shape it with arrays and objects, react to events, update the DOM from a single state and fetch information from the network, always handling errors gracefully.",
  "example": "const todos = [];\nconst add = (text) => todos.push({ text, done: false });\nadd('Learn JavaScript');\nconsole.log(todos.filter((t) => !t.done).length, 'open');",
  "lessons": [
    {
      "slug": "js-introduction-console",
      "title": "Introduction to JavaScript",
      "duration": 20,
      "level": "BEGINNER",
      "description": "Run your first script and use the browser console.",
      "task": "Add a script to your page that logs a greeting and changes the page title.",
      "quiz": [
        {
          "question": "Where can you see console.log output?",
          "options": [
            "In the CSS file",
            "In the page title",
            "The browser developer console"
          ]
        },
        {
          "question": "Which attribute loads a script after the HTML is parsed?",
          "options": [
            "later",
            "wait",
            "defer"
          ]
        },
        {
          "question": "Which tag adds JavaScript to HTML?",
          "options": [
            "<script>",
            "<js>",
            "<code>"
          ]
        },
        {
          "question": "Which key opens developer tools in most browsers?",
          "options": [
            "F1",
            "F12",
            "Esc"
          ]
        }
      ]
    },
    {
      "slug": "js-variables-types",
      "title": "Variables and data types",
      "duration": 22,
      "level": "BEGINNER",
      "description": "Store values with const and let and meet strings, numbers, booleans and more.",
      "task": "Create variables for your name, age and enrolled status and print them in a sentence.",
      "quiz": [
        {
          "question": "Which keyword declares a variable that cannot be reassigned?",
          "options": [
            "const",
            "var",
            "let"
          ]
        },
        {
          "question": "What does \"5\" + 1 produce?",
          "options": [
            "\"51\"",
            "An error",
            "6"
          ]
        },
        {
          "question": "What does typeof true return?",
          "options": [
            "\"logic\"",
            "\"boolean\"",
            "\"bit\""
          ]
        },
        {
          "question": "Which syntax embeds a variable in a string?",
          "options": [
            "\"Hi {name}\"",
            "'Hi $name'",
            "`Hi ${name}`"
          ]
        }
      ]
    },
    {
      "slug": "js-operators-conditions",
      "title": "Operators and conditions",
      "duration": 22,
      "level": "BEGINNER",
      "description": "Make decisions with comparisons, logical operators and if statements.",
      "task": "Write a grade checker that prints a message based on a score.",
      "quiz": [
        {
          "question": "What does 5 === \"5\" evaluate to?",
          "options": [
            "true",
            "false",
            "undefined"
          ]
        },
        {
          "question": "Which operator means logical AND?",
          "options": [
            "&&",
            "&",
            "||"
          ]
        },
        {
          "question": "Which of these is falsy?",
          "options": [
            "0",
            "\"0\"",
            "[]"
          ]
        },
        {
          "question": "Which keyword handles the remaining case?",
          "options": [
            "otherwise",
            "else",
            "default-if"
          ]
        }
      ]
    },
    {
      "slug": "js-functions",
      "title": "Functions",
      "duration": 25,
      "level": "BEGINNER",
      "description": "Package reusable logic with parameters, return values and arrow functions.",
      "task": "Write functions that calculate a total with VAT and format a price in KES.",
      "quiz": [
        {
          "question": "What does a function return if there is no return statement?",
          "options": [
            "null",
            "0",
            "undefined"
          ]
        },
        {
          "question": "Which is an arrow function?",
          "options": [
            "const add = (a, b) => a + b;",
            "add(a, b) -> a + b",
            "function => add(a, b)"
          ]
        },
        {
          "question": "What is a parameter?",
          "options": [
            "A named input of a function",
            "A CSS property",
            "A file name"
          ]
        },
        {
          "question": "How do you give a parameter a default?",
          "options": [
            "default rate 0.16",
            "rate = 0.16",
            "rate: 0.16"
          ]
        }
      ]
    },
    {
      "slug": "js-arrays-objects",
      "title": "Arrays and objects",
      "duration": 25,
      "level": "BEGINNER",
      "description": "Organise data with lists and key-value records.",
      "task": "Model three students as objects in an array and print each name and score.",
      "quiz": [
        {
          "question": "What is the index of the first array item?",
          "options": [
            "1",
            "0",
            "-1"
          ]
        },
        {
          "question": "Which adds an item to the end of an array?",
          "options": [
            "add.end()",
            "append-last()",
            "push()"
          ]
        },
        {
          "question": "How do you read the name property of student?",
          "options": [
            "student->name",
            "student(name)",
            "student.name"
          ]
        },
        {
          "question": "Which structure fits \"name and score\" for one person?",
          "options": [
            "A comment",
            "An object",
            "A boolean"
          ]
        }
      ]
    },
    {
      "slug": "js-loops-array-methods",
      "title": "Loops and array methods",
      "duration": 25,
      "level": "INTERMEDIATE",
      "description": "Process lists with for...of, map, filter and reduce.",
      "task": "From a list of prices, find those over 500, apply a discount and compute the total.",
      "quiz": [
        {
          "question": "Which method keeps only items that pass a test?",
          "options": [
            "filter",
            "reduce",
            "map"
          ]
        },
        {
          "question": "Which method transforms every item into a new array?",
          "options": [
            "map",
            "filter",
            "find"
          ]
        },
        {
          "question": "Which loop is designed to iterate over array values?",
          "options": [
            "while-array",
            "loop-each",
            "for...of"
          ]
        },
        {
          "question": "What does reduce return?",
          "options": [
            "Always a boolean",
            "Always an array",
            "A single combined value"
          ]
        }
      ]
    },
    {
      "slug": "js-dom-manipulation",
      "title": "The DOM",
      "duration": 25,
      "level": "INTERMEDIATE",
      "description": "Select, create and change page elements from JavaScript.",
      "task": "Build a list that adds a new item to the page from a text box.",
      "quiz": [
        {
          "question": "Which method selects the first element matching a CSS selector?",
          "options": [
            "querySelector",
            "getElementsByMagic",
            "selectOne"
          ]
        },
        {
          "question": "Which property safely sets plain text?",
          "options": [
            "outerCode",
            "innerHTML",
            "textContent"
          ]
        },
        {
          "question": "Which creates a new element?",
          "options": [
            "element.make()",
            "document.createElement()",
            "document.newTag()"
          ]
        },
        {
          "question": "Why is innerHTML risky with user input?",
          "options": [
            "It can run injected HTML",
            "It is always slow",
            "It deletes the page title"
          ]
        }
      ]
    },
    {
      "slug": "js-events-forms",
      "title": "Events and forms",
      "duration": 25,
      "level": "INTERMEDIATE",
      "description": "React to clicks and typing and handle form submissions.",
      "task": "Handle a form submit, validate the value and show a status message.",
      "quiz": [
        {
          "question": "Which method attaches an event handler?",
          "options": [
            "attachEvent-now",
            "addEventListener",
            "onEvent()"
          ]
        },
        {
          "question": "What does event.preventDefault() do?",
          "options": [
            "Stops the default browser action",
            "Reloads the page",
            "Deletes the event"
          ]
        },
        {
          "question": "Which event fires when a form is submitted?",
          "options": [
            "post",
            "send",
            "submit"
          ]
        },
        {
          "question": "Which API reads all form values?",
          "options": [
            "FormData",
            "FieldList",
            "DataForm"
          ]
        }
      ]
    },
    {
      "slug": "js-fetch-async",
      "title": "Fetch, promises and async/await",
      "duration": 28,
      "level": "INTERMEDIATE",
      "description": "Load data from an API without freezing the page.",
      "task": "Fetch a JSON list from a public API and render it, with loading and error states.",
      "quiz": [
        {
          "question": "What does fetch() return?",
          "options": [
            "The data directly",
            "A promise",
            "A DOM element"
          ]
        },
        {
          "question": "Where can await be used?",
          "options": [
            "Only in CSS",
            "Anywhere in HTML",
            "Inside async functions"
          ]
        },
        {
          "question": "Does fetch reject the promise on a 404 response?",
          "options": [
            "Yes, always",
            "No, check response.ok",
            "Only on Mondays"
          ]
        },
        {
          "question": "Where should secret API keys live?",
          "options": [
            "In HTML comments",
            "On a server, never in browser code",
            "In a public JS file"
          ]
        }
      ]
    },
    {
      "slug": "js-storage-state",
      "title": "Storage and state",
      "duration": 25,
      "level": "INTERMEDIATE",
      "description": "Remember user data with localStorage and keep UI in sync with state.",
      "task": "Build a to-do list that survives a page refresh.",
      "quiz": [
        {
          "question": "What type of value does localStorage store?",
          "options": [
            "DOM nodes",
            "Strings",
            "Functions"
          ]
        },
        {
          "question": "Which converts an object to a string for storage?",
          "options": [
            "JSON.parse",
            "JSON.stringify",
            "Object.text"
          ]
        },
        {
          "question": "Which brings the string back to an object?",
          "options": [
            "String.object",
            "JSON.parse",
            "JSON.flat"
          ]
        },
        {
          "question": "What should you NOT store in localStorage?",
          "options": [
            "A selected tab",
            "Passwords and secrets",
            "A theme preference"
          ]
        }
      ]
    },
    {
      "slug": "js-capstone-interactive-app",
      "title": "Capstone: build an interactive app",
      "duration": 45,
      "level": "INTERMEDIATE",
      "description": "Combine the DOM, events, state, storage and fetch into a working mini app.",
      "task": "Build a task tracker with add, complete and delete actions that is saved in localStorage.",
      "quiz": [
        {
          "question": "What is event delegation?",
          "options": [
            "One listener on a parent handles events from children",
            "Deleting events",
            "Sending events to a server"
          ]
        },
        {
          "question": "Which function should redraw the UI from state?",
          "options": [
            "save-css()",
            "delete()",
            "render()"
          ]
        },
        {
          "question": "Why keep a single source of truth?",
          "options": [
            "To avoid using functions",
            "So the UI and data never drift apart",
            "Because the DOM is faster"
          ]
        },
        {
          "question": "Which method finds the nearest matching ancestor?",
          "options": [
            "nearest-up()",
            "closest()",
            "findParent()"
          ]
        }
      ]
    }
  ]
});
schoolCourses.push({
  "slug": "cybersecurity-fundamentals",
  "title": "Cybersecurity and Ethical Hacking Fundamentals",
  "description": "Defender-first security: the CIA triad, passwords, networks, XSS, injection, encryption, phishing, ethical hacking law and a personal defence plan.",
  "category": "cybersecurity",
  "color": "red",
  "label": "CYBERSECURITY",
  "level": "Beginner to intermediate",
  "lessonNotes": "Security is learned from the defender's side first. Understand what you protect, how attacks happen in principle, and the habits that stop them. Only ever test systems you own or have written permission to test.",
  "example": "const hasMfa = true, uniquePw = true, updates = false;\nconst score = [hasMfa, uniquePw, updates].filter(Boolean).length;\nconsole.log(`Security score: ${score}/3`);",
  "lessons": [
    {
      "slug": "sec-security-mindset",
      "title": "The security mindset and the CIA triad",
      "duration": 20,
      "level": "BEGINNER",
      "description": "Learn how defenders think: confidentiality, integrity and availability.",
      "task": "List the assets on your phone and note which of C, I or A matters most for each.",
      "quiz": [
        {
          "question": "What does the C in the CIA triad stand for?",
          "options": [
            "Certification",
            "Compression",
            "Confidentiality"
          ]
        },
        {
          "question": "Which goal is hurt when a website is knocked offline?",
          "options": [
            "Availability",
            "Authentication",
            "Confidentiality"
          ]
        },
        {
          "question": "A weakness that could be exploited is called a…",
          "options": [
            "Vulnerability",
            "Threat actor",
            "Patch"
          ]
        },
        {
          "question": "Defence in depth means…",
          "options": [
            "Using several layers of protection",
            "Hiding the system name",
            "Using one very strong password"
          ]
        },
        {
          "question": "Which describes risk?",
          "options": [
            "How likely harm is and how bad it would be",
            "Only how strong the password is",
            "The brand of antivirus used"
          ]
        }
      ]
    },
    {
      "slug": "sec-passwords-authentication",
      "title": "Passwords, hashing and multi-factor authentication",
      "duration": 24,
      "level": "BEGINNER",
      "description": "See why long unique passwords, hashing and MFA protect accounts.",
      "task": "Estimate the strength of three passwords and decide which should be replaced.",
      "quiz": [
        {
          "question": "Which password is generally strongest?",
          "options": [
            "A long random passphrase",
            "Your birthday",
            "A short word with a number"
          ]
        },
        {
          "question": "How should a website store passwords?",
          "options": [
            "Encrypted with the same key for everyone",
            "In plain text",
            "As salted slow hashes"
          ]
        },
        {
          "question": "What does MFA add?",
          "options": [
            "A longer username",
            "A second proof of identity",
            "Faster login"
          ]
        },
        {
          "question": "Why use a password manager?",
          "options": [
            "To share passwords with friends",
            "To avoid using MFA",
            "To have a unique strong password everywhere"
          ]
        },
        {
          "question": "Which algorithm is suitable for password hashing?",
          "options": [
            "Base64",
            "Argon2 or bcrypt",
            "MD5"
          ]
        }
      ]
    },
    {
      "slug": "sec-network-basics",
      "title": "Networks, IP addresses and ports",
      "duration": 25,
      "level": "BEGINNER",
      "description": "Understand how data travels: IP, DNS, TCP, ports and firewalls.",
      "task": "Name which ports a web server and an email server would listen on.",
      "quiz": [
        {
          "question": "Which port does HTTPS use by default?",
          "options": [
            "443",
            "22",
            "80"
          ]
        },
        {
          "question": "What does DNS do?",
          "options": [
            "Blocks viruses",
            "Encrypts email",
            "Turns names into IP addresses"
          ]
        },
        {
          "question": "Which service commonly uses port 22?",
          "options": [
            "HTTP",
            "DNS",
            "SSH"
          ]
        },
        {
          "question": "A firewall mainly…",
          "options": [
            "Stores passwords",
            "Allows or blocks traffic by rules",
            "Speeds up the internet"
          ]
        },
        {
          "question": "Why avoid plain HTTP for logins?",
          "options": [
            "Browsers cannot display it",
            "Traffic can be read on the network",
            "It is too fast"
          ]
        }
      ]
    },
    {
      "slug": "sec-web-attacks-xss",
      "title": "Web security: XSS and safe output",
      "duration": 25,
      "level": "INTERMEDIATE",
      "description": "See how cross-site scripting happens and how escaping prevents it.",
      "task": "Escape a user comment so a script tag is shown as text, not run.",
      "quiz": [
        {
          "question": "What is XSS?",
          "options": [
            "Untrusted input running as script in a page",
            "A kind of password",
            "A network cable"
          ]
        },
        {
          "question": "Which is safest for showing user text?",
          "options": [
            "textContent",
            "document.write",
            "innerHTML"
          ]
        },
        {
          "question": "What does escaping < as &lt; achieve?",
          "options": [
            "It deletes the comment",
            "It shows the character instead of creating a tag",
            "It encrypts the page"
          ]
        },
        {
          "question": "What is CSP?",
          "options": [
            "A header that limits where scripts can come from",
            "A CSS property",
            "A database"
          ]
        },
        {
          "question": "Where should validation happen?",
          "options": [
            "Only in the browser",
            "Nowhere",
            "On the server (and optionally the browser)"
          ]
        }
      ]
    },
    {
      "slug": "sec-injection-input-validation",
      "title": "Injection and input validation",
      "duration": 25,
      "level": "INTERMEDIATE",
      "description": "Understand injection flaws and the habit of parameterised queries.",
      "task": "Write a validator that accepts only a safe username format.",
      "quiz": [
        {
          "question": "What is the best defence against SQL injection?",
          "options": [
            "Parameterised queries",
            "Hiding the database name",
            "Longer passwords"
          ]
        },
        {
          "question": "An allow-list validator…",
          "options": [
            "Accepts everything",
            "Rejects only known bad words",
            "Accepts only expected formats"
          ]
        },
        {
          "question": "Why is string concatenation in queries risky?",
          "options": [
            "Input can change the query's meaning",
            "It is slow",
            "It uses memory"
          ]
        },
        {
          "question": "Least privilege means…",
          "options": [
            "Giving everyone admin",
            "Disabling logins",
            "Giving only the access that is needed"
          ]
        },
        {
          "question": "Injection is when…",
          "options": [
            "Two networks join",
            "A page loads slowly",
            "Data is interpreted as code"
          ]
        }
      ]
    },
    {
      "slug": "sec-encryption-https",
      "title": "Encryption, hashing and HTTPS",
      "duration": 25,
      "level": "INTERMEDIATE",
      "description": "Tell encoding, hashing and encryption apart and see how HTTPS works.",
      "task": "Hash a string in the browser and explain why it cannot be reversed.",
      "quiz": [
        {
          "question": "Is Base64 a form of encryption?",
          "options": [
            "No, it is just encoding",
            "Yes, it is strong",
            "Only on Fridays"
          ]
        },
        {
          "question": "Which can NOT be reversed?",
          "options": [
            "A hash",
            "Base64",
            "Encryption with a key"
          ]
        },
        {
          "question": "What does a TLS certificate prove?",
          "options": [
            "The user's age",
            "The site's identity",
            "The site is fast"
          ]
        },
        {
          "question": "Asymmetric encryption uses…",
          "options": [
            "No keys",
            "One shared key",
            "A public and a private key"
          ]
        },
        {
          "question": "A small change in input changes a hash…",
          "options": [
            "Not at all",
            "Slightly",
            "Completely"
          ]
        }
      ]
    },
    {
      "slug": "sec-social-engineering-phishing",
      "title": "Social engineering and phishing",
      "duration": 20,
      "level": "BEGINNER",
      "description": "Spot phishing, scams and pressure tactics.",
      "task": "Review three messages and flag the red flags in each.",
      "quiz": [
        {
          "question": "Which is a common phishing red flag?",
          "options": [
            "A long email",
            "Urgent pressure to act",
            "A friendly greeting"
          ]
        },
        {
          "question": "A bank asks you to share your OTP by phone. You should…",
          "options": [
            "Share it quickly",
            "Post it online",
            "Refuse and contact the bank yourself"
          ]
        },
        {
          "question": "What should you do with an unexpected attachment?",
          "options": [
            "Not open it until verified",
            "Open it at once",
            "Forward it to everyone"
          ]
        },
        {
          "question": "Social engineering attacks target…",
          "options": [
            "Only servers",
            "People",
            "Only routers"
          ]
        },
        {
          "question": "If you clicked a bad link, you should…",
          "options": [
            "Wait and see",
            "Report it and change passwords quickly",
            "Hide it"
          ]
        }
      ]
    },
    {
      "slug": "sec-ethical-hacking-law-scope",
      "title": "Ethical hacking: law, scope and permission",
      "duration": 20,
      "level": "BEGINNER",
      "description": "Learn the rules that separate ethical hackers from criminals.",
      "task": "Write a one-paragraph scope statement for a mock security test of your own website.",
      "quiz": [
        {
          "question": "What makes hacking ethical?",
          "options": [
            "Permission from the owner",
            "Good intentions only",
            "Using free tools"
          ]
        },
        {
          "question": "What does \"scope\" define?",
          "options": [
            "What may be tested",
            "The price",
            "How fast to type"
          ]
        },
        {
          "question": "Where can beginners practise legally?",
          "options": [
            "Any website they like",
            "Their own lab or intentionally vulnerable apps",
            "Their school's servers without asking"
          ]
        },
        {
          "question": "Found a flaw in a stranger's site. You should…",
          "options": [
            "Report it responsibly through proper channels",
            "Exploit it",
            "Sell it"
          ]
        },
        {
          "question": "Rules of engagement describe…",
          "options": [
            "Web colours",
            "How and when testing may happen",
            "Office dress code"
          ]
        }
      ]
    },
    {
      "slug": "sec-recon-vulnerability-scanning",
      "title": "Reconnaissance and vulnerability assessment",
      "duration": 25,
      "level": "INTERMEDIATE",
      "description": "Understand the stages of a security assessment and what scanners can and cannot do.",
      "task": "Draw the five stages of an assessment and match a safe tool to each.",
      "quiz": [
        {
          "question": "Which stage comes first?",
          "options": [
            "Scanning",
            "Reporting",
            "Planning and scope"
          ]
        },
        {
          "question": "A false positive is…",
          "options": [
            "A missed real issue",
            "A strong password",
            "A reported issue that is not real"
          ]
        },
        {
          "question": "Why verify scanner results?",
          "options": [
            "It is optional for fun",
            "Scanners can be wrong",
            "Scanners are slow"
          ]
        },
        {
          "question": "Reconnaissance means…",
          "options": [
            "Deleting logs",
            "Rebooting servers",
            "Gathering information"
          ]
        },
        {
          "question": "What belongs in the final stage?",
          "options": [
            "A new exploit",
            "A report with fixes",
            "A bigger scan"
          ]
        }
      ]
    },
    {
      "slug": "sec-owasp-top-10",
      "title": "The OWASP Top 10 and secure coding",
      "duration": 28,
      "level": "INTERMEDIATE",
      "description": "Tour the most common web risks and the habits that prevent them.",
      "task": "Pick three OWASP categories and write one prevention habit for each.",
      "quiz": [
        {
          "question": "Where must access control be enforced?",
          "options": [
            "Only by hiding buttons",
            "On the server",
            "In CSS"
          ]
        },
        {
          "question": "Which is a top web risk?",
          "options": [
            "Broken access control",
            "Large images",
            "Dark mode"
          ]
        },
        {
          "question": "Why update dependencies?",
          "options": [
            "To change the colours",
            "They may contain known vulnerabilities",
            "To make code longer"
          ]
        },
        {
          "question": "Debug mode in production is…",
          "options": [
            "Best practice",
            "Required",
            "A misconfiguration risk"
          ]
        },
        {
          "question": "What does OWASP publish?",
          "options": [
            "Free security guidance and the Top 10",
            "Paid exploits",
            "Passwords"
          ]
        }
      ]
    },
    {
      "slug": "sec-capstone-defence-plan",
      "title": "Capstone: build a personal security plan",
      "duration": 35,
      "level": "INTERMEDIATE",
      "description": "Combine everything into a practical defence plan and a small checker tool.",
      "task": "Create a security checklist for your own accounts and score yourself.",
      "quiz": [
        {
          "question": "What should you fix first?",
          "options": [
            "The biggest gaps",
            "Nothing",
            "The easiest cosmetic issue"
          ]
        },
        {
          "question": "How often should you review your plan?",
          "options": [
            "Once in ten years",
            "Regularly, such as monthly",
            "Never"
          ]
        },
        {
          "question": "Backups protect…",
          "options": [
            "Availability and integrity after an incident",
            "Nothing",
            "Only photos"
          ]
        },
        {
          "question": "Which belongs in a personal plan?",
          "options": [
            "Sharing passwords",
            "Ignoring phishing",
            "MFA, updates and backups"
          ]
        },
        {
          "question": "Security is best described as…",
          "options": [
            "A one-time product",
            "Only for companies",
            "An ongoing habit"
          ]
        }
      ]
    }
  ]
});
schoolCourses.push({
  "slug": "advanced-javascript",
  "title": "Advanced JavaScript",
  "description": "Closures, prototypes and classes, promises and the event loop, modules, error handling, APIs and performance patterns.",
  "category": "advanced",
  "color": "amber",
  "label": "ADVANCED JS",
  "level": "Advanced",
  "lessonNotes": "Advanced JavaScript is about understanding how the language really works: scope, this, the event loop and modules, so you can write reliable, fast code.",
  "example": "const counter = (() => { let n = 0; return () => ++n; })();\ncounter(); console.log(counter());",
  "lessons": [
    {
      "slug": "adv-js-closures-scope",
      "title": "Scope and closures",
      "duration": 25,
      "level": "ADVANCED",
      "description": "Understand lexical scope and use closures to keep private state.",
      "task": "Build a counter factory whose count cannot be changed from outside.",
      "quiz": [
        {
          "question": "What is a closure?",
          "options": [
            "A function with access to its creation scope",
            "A closed file",
            "A CSS rule"
          ]
        },
        {
          "question": "Why use closures for counters?",
          "options": [
            "To make it slower",
            "To avoid functions",
            "To keep the count private"
          ]
        },
        {
          "question": "Do two makeCounter() calls share a count?",
          "options": [
            "Yes, always",
            "Only on Tuesdays",
            "No, each has its own"
          ]
        },
        {
          "question": "Which keyword avoids the classic loop-capture bug?",
          "options": [
            "var",
            "let",
            "eval"
          ]
        },
        {
          "question": "Closures can cause…",
          "options": [
            "Memory held longer than expected",
            "Faster pages always",
            "Syntax errors always"
          ]
        }
      ]
    },
    {
      "slug": "adv-js-this-prototypes-classes",
      "title": "this, prototypes and classes",
      "duration": 28,
      "level": "ADVANCED",
      "description": "Learn how objects inherit and what this really points to.",
      "task": "Create a class with a method and a subclass that extends it.",
      "quiz": [
        {
          "question": "Which keyword creates a subclass?",
          "options": [
            "extends",
            "inherits",
            "under"
          ]
        },
        {
          "question": "What does super.speak() do?",
          "options": [
            "Deletes the method",
            "Calls the parent method",
            "Creates a new class"
          ]
        },
        {
          "question": "Arrow functions…",
          "options": [
            "Cannot return values",
            "Always have their own this",
            "Use the surrounding this"
          ]
        },
        {
          "question": "Classes in JavaScript are mainly…",
          "options": [
            "A different language",
            "Syntax over prototypes",
            "Only for CSS"
          ]
        },
        {
          "question": "Why might a method lose this?",
          "options": [
            "It was passed as a callback unbound",
            "It used const",
            "It was too long"
          ]
        }
      ]
    },
    {
      "slug": "adv-js-async-promises",
      "title": "Promises, async/await and the event loop",
      "duration": 30,
      "level": "ADVANCED",
      "description": "Control asynchronous code and understand the order things run.",
      "task": "Run three requests in parallel with Promise.all and handle one failure.",
      "quiz": [
        {
          "question": "Which runs first?",
          "options": [
            "A setTimeout 0 callback",
            "They are random",
            "A promise .then callback"
          ]
        },
        {
          "question": "Promise.all rejects when…",
          "options": [
            "Any promise rejects",
            "All promises resolve",
            "Never"
          ]
        },
        {
          "question": "Which waits for every promise regardless of failure?",
          "options": [
            "Promise.fail",
            "Promise.race",
            "Promise.allSettled"
          ]
        },
        {
          "question": "What does await do?",
          "options": [
            "Blocks the whole browser",
            "Cancels the promise",
            "Pauses the async function until the promise settles"
          ]
        },
        {
          "question": "The event loop…",
          "options": [
            "Compiles CSS",
            "Draws the page",
            "Moves queued callbacks onto the free call stack"
          ]
        }
      ]
    },
    {
      "slug": "adv-js-modules-tooling",
      "title": "Modules and modern tooling",
      "duration": 25,
      "level": "ADVANCED",
      "description": "Split code into modules and understand bundlers, npm and linting.",
      "task": "Split a small app into two modules with import and export.",
      "quiz": [
        {
          "question": "Which keyword shares a function from a module?",
          "options": [
            "share",
            "publish",
            "export"
          ]
        },
        {
          "question": "Which script type enables modules in browsers?",
          "options": [
            "module",
            "import",
            "es"
          ]
        },
        {
          "question": "What does a bundler do?",
          "options": [
            "Combines and optimises files",
            "Writes HTML",
            "Hosts the site"
          ]
        },
        {
          "question": "npm is used to…",
          "options": [
            "Edit images",
            "Manage packages",
            "Run CSS"
          ]
        },
        {
          "question": "Modules help avoid…",
          "options": [
            "All bugs",
            "Global name clashes",
            "Typing code"
          ]
        }
      ]
    },
    {
      "slug": "adv-js-error-handling-debugging",
      "title": "Error handling and debugging",
      "duration": 25,
      "level": "ADVANCED",
      "description": "Handle failure gracefully and debug with the browser tools.",
      "task": "Wrap a risky call in try/catch and create a custom error.",
      "quiz": [
        {
          "question": "Which block always runs?",
          "options": [
            "catch",
            "try only",
            "finally"
          ]
        },
        {
          "question": "Why create custom errors?",
          "options": [
            "Because JavaScript requires it",
            "To carry meaningful details",
            "To slow code"
          ]
        },
        {
          "question": "An empty catch block…",
          "options": [
            "Hides problems",
            "Is required",
            "Fixes them"
          ]
        },
        {
          "question": "Where do you set breakpoints?",
          "options": [
            "The CSS file",
            "The title tag",
            "The browser's Sources panel"
          ]
        },
        {
          "question": "What should users see on failure?",
          "options": [
            "A raw stack trace",
            "A kind, clear message",
            "Nothing"
          ]
        }
      ]
    },
    {
      "slug": "adv-js-fetch-apis-json",
      "title": "Working with APIs and JSON",
      "duration": 28,
      "level": "ADVANCED",
      "description": "Fetch, validate and display data from REST APIs safely.",
      "task": "Fetch a list, handle loading and errors, and render it with textContent.",
      "quiz": [
        {
          "question": "What does res.json() do?",
          "options": [
            "Deletes JSON",
            "Sends JSON",
            "Parses the response body as JSON"
          ]
        },
        {
          "question": "Why validate API data?",
          "options": [
            "JSON is always safe",
            "To make it bigger",
            "It may not match what you expect"
          ]
        },
        {
          "question": "What cancels a fetch?",
          "options": [
            "AbortController",
            "CancelRequest",
            "StopFetch"
          ]
        },
        {
          "question": "CORS is enforced by…",
          "options": [
            "The CSS",
            "The browser, based on server headers",
            "The keyboard"
          ]
        },
        {
          "question": "Safest way to show a title from an API?",
          "options": [
            "eval",
            "innerHTML",
            "textContent"
          ]
        }
      ]
    },
    {
      "slug": "adv-js-performance-patterns",
      "title": "Performance and clean-code patterns",
      "duration": 28,
      "level": "ADVANCED",
      "description": "Make pages faster and code easier to maintain.",
      "task": "Debounce a search input and memoise an expensive function.",
      "quiz": [
        {
          "question": "What does debounce do?",
          "options": [
            "Deletes it",
            "Runs it twice",
            "Delays a function until events stop"
          ]
        },
        {
          "question": "Memoisation caches…",
          "options": [
            "Images",
            "Results of pure function calls",
            "Passwords"
          ]
        },
        {
          "question": "What should you do before optimising?",
          "options": [
            "Add more code",
            "Measure",
            "Rewrite everything"
          ]
        },
        {
          "question": "Which is a clean-code habit?",
          "options": [
            "Single-letter names everywhere",
            "One huge function",
            "Small clearly named functions"
          ]
        },
        {
          "question": "Lazy-loading images…",
          "options": [
            "Delays offscreen loading",
            "Makes images bigger",
            "Removes alt text"
          ]
        }
      ]
    }
  ]
});
schoolCourses.push({
  "slug": "sql-essentials",
  "title": "SQL Essentials",
  "description": "Query and design relational databases: SELECT, changing data, aggregates, joins, constraints and database security.",
  "category": "sql",
  "color": "teal",
  "label": "SQL",
  "level": "Beginner to intermediate",
  "lessonNotes": "SQL is the language of data. Learn to read with SELECT, change data carefully, summarise with GROUP BY and connect tables with JOIN. SQL examples here are read-only code blocks.",
  "example": "SELECT course, COUNT(*) AS students\nFROM students\nGROUP BY course\nORDER BY students DESC;",
  "lessons": [
    {
      "slug": "sql-intro-select",
      "title": "Introduction to SQL and SELECT",
      "duration": 22,
      "level": "BEGINNER",
      "description": "Learn what databases are and read data with SELECT.",
      "task": "Write queries to list names and filter the top scores from a students table.",
      "quiz": [
        {
          "question": "Which keyword chooses the table?",
          "options": [
            "SORT",
            "WHERE",
            "FROM"
          ]
        },
        {
          "question": "Which filters rows?",
          "options": [
            "GROUP",
            "LIMIT",
            "WHERE"
          ]
        },
        {
          "question": "How do you sort highest first?",
          "options": [
            "ORDER score UP",
            "ORDER BY score DESC",
            "SORT score HIGH"
          ]
        },
        {
          "question": "What does LIMIT 5 do?",
          "options": [
            "Adds 5 rows",
            "Deletes 5 rows",
            "Returns at most 5 rows"
          ]
        },
        {
          "question": "A table is made of…",
          "options": [
            "Only images",
            "Rows and columns",
            "Only text files"
          ]
        }
      ]
    },
    {
      "slug": "sql-insert-update-delete",
      "title": "INSERT, UPDATE and DELETE",
      "duration": 22,
      "level": "BEGINNER",
      "description": "Change data safely with INSERT, UPDATE and DELETE.",
      "task": "Add a student, fix a score and remove a duplicate, always with WHERE.",
      "quiz": [
        {
          "question": "Which adds a new row?",
          "options": [
            "INSERT",
            "SELECT",
            "ORDER"
          ]
        },
        {
          "question": "What happens with UPDATE and no WHERE?",
          "options": [
            "One random row",
            "Every row is updated",
            "Nothing"
          ]
        },
        {
          "question": "A safe habit before DELETE is…",
          "options": [
            "Restart the server",
            "Run a SELECT with the same WHERE",
            "Delete twice"
          ]
        },
        {
          "question": "Which changes existing data?",
          "options": [
            "LIMIT",
            "UPDATE",
            "FROM"
          ]
        },
        {
          "question": "Transactions help by…",
          "options": [
            "Making text bold",
            "Sorting data",
            "Applying several changes all-or-nothing"
          ]
        }
      ]
    },
    {
      "slug": "sql-filtering-functions",
      "title": "Filtering, patterns and aggregate functions",
      "duration": 25,
      "level": "BEGINNER",
      "description": "Use AND/OR, LIKE, IN and COUNT, SUM and AVG.",
      "task": "Count students per course and find the average score.",
      "quiz": [
        {
          "question": "Which matches names starting with A?",
          "options": [
            "LIKE 'A%'",
            "= 'A*'",
            "STARTS 'A'"
          ]
        },
        {
          "question": "Which filters groups after GROUP BY?",
          "options": [
            "LIMIT",
            "WHERE",
            "HAVING"
          ]
        },
        {
          "question": "Which gives the average?",
          "options": [
            "AVG",
            "MEAN",
            "MID"
          ]
        },
        {
          "question": "COUNT(*) returns…",
          "options": [
            "The sum of values",
            "The largest value",
            "The number of rows"
          ]
        },
        {
          "question": "IN is used to…",
          "options": [
            "Join tables",
            "Insert rows",
            "Match any value in a list"
          ]
        }
      ]
    },
    {
      "slug": "sql-joins-relationships",
      "title": "Relationships and JOINs",
      "duration": 28,
      "level": "INTERMEDIATE",
      "description": "Connect tables with primary keys, foreign keys and JOIN.",
      "task": "Join students to courses and list who is enrolled where.",
      "quiz": [
        {
          "question": "What is a primary key?",
          "options": [
            "A unique identifier for a row",
            "A sorting option",
            "A password"
          ]
        },
        {
          "question": "A foreign key…",
          "options": [
            "Deletes rows",
            "Encrypts data",
            "References a row in another table"
          ]
        },
        {
          "question": "Which JOIN keeps all rows from the left table?",
          "options": [
            "LEFT JOIN",
            "INNER JOIN",
            "MIDDLE JOIN"
          ]
        },
        {
          "question": "INNER JOIN returns…",
          "options": [
            "All rows from both tables",
            "No rows",
            "Only rows that match in both tables"
          ]
        },
        {
          "question": "Why split data into tables?",
          "options": [
            "To use more space",
            "Because SQL needs 3 tables",
            "To avoid repeating data"
          ]
        }
      ]
    },
    {
      "slug": "sql-design-security",
      "title": "Database design and SQL security",
      "duration": 28,
      "level": "INTERMEDIATE",
      "description": "Design tables well and protect a database from misuse.",
      "task": "Design tables for a small school and list three security rules.",
      "quiz": [
        {
          "question": "What does UNIQUE enforce?",
          "options": [
            "Encryption",
            "Sorting",
            "No duplicate values in a column"
          ]
        },
        {
          "question": "Why add NOT NULL?",
          "options": [
            "To hide data",
            "To require a value",
            "To speed up the internet"
          ]
        },
        {
          "question": "Which is a good database security rule?",
          "options": [
            "Use the admin account everywhere",
            "Expose the port publicly",
            "Use least-privilege accounts"
          ]
        },
        {
          "question": "Normalisation aims to…",
          "options": [
            "Add more columns",
            "Delete tables",
            "Reduce duplicated data"
          ]
        },
        {
          "question": "Where should passwords be hashed?",
          "options": [
            "Never",
            "In the application before storing",
            "In the browser title"
          ]
        }
      ]
    }
  ]
});
schoolCourses.push({
  "slug": "python-essentials",
  "title": "Python Essentials",
  "description": "Learn Python from scratch: syntax, variables, loops, functions, lists, dictionaries, OOP and file handling.",
  "category": "backend",
  "color": "sky",
  "label": "PYTHON",
  "level": "Beginner to intermediate",
  "lessonNotes": "Python is readable, versatile, and powers web backends, automation, data science, and AI. Master indentation, functions, lists, dictionaries, and classes.",
  "example": "def greet(name):\n    return f'Hello, {name}!'\nprint(greet('Developer'))",
  "lessons": [
    {
      "slug": "py-syntax-variables",
      "title": "Python syntax, variables and data types",
      "duration": 20,
      "level": "BEGINNER",
      "description": "Write clean Python using indentation, variables, strings, numbers and booleans.",
      "task": "Create variables for a student name, course, and score, then print a summary.",
      "quiz": [
        {
          "question": "How does Python define code blocks?",
          "options": [
            "With semicolons ;",
            "With curly braces {}",
            "With indentation"
          ]
        },
        {
          "question": "Which syntax formats a variable inside a string?",
          "options": [
            "f\"Hello {name}\"",
            "\"Hello #{name}\"",
            "\"Hello $name\""
          ]
        },
        {
          "question": "Which type represents True or False?",
          "options": [
            "str",
            "bool",
            "int"
          ]
        },
        {
          "question": "What does == do in Python?",
          "options": [
            "Assigns a variable",
            "Compares two values for equality",
            "Comments out a line"
          ]
        }
      ]
    },
    {
      "slug": "py-control-loops",
      "title": "Conditions and loops in Python",
      "duration": 22,
      "level": "BEGINNER",
      "description": "Control program flow with if/elif/else, for loops and while loops.",
      "task": "Loop through a list of quiz scores and count how many are 70 or higher.",
      "quiz": [
        {
          "question": "Which keyword means \"else if\" in Python?",
          "options": [
            "else if",
            "elif",
            "elseif"
          ]
        },
        {
          "question": "What does range(3) produce?",
          "options": [
            "0, 1, 2, 3",
            "0, 1, 2",
            "1, 2, 3"
          ]
        },
        {
          "question": "What ends the header line of an if statement?",
          "options": [
            "A semicolon ;",
            "A brace {",
            "A colon :"
          ]
        },
        {
          "question": "Which loop is best for iterating over a list?",
          "options": [
            "switch item",
            "repeat until",
            "for item in list"
          ]
        }
      ]
    },
    {
      "slug": "py-functions-lists",
      "title": "Functions, lists and dictionaries",
      "duration": 25,
      "level": "BEGINNER",
      "description": "Organize reusable logic into functions and store structured data in lists and dicts.",
      "task": "Write a function that calculates the average of a list of numbers.",
      "quiz": [
        {
          "question": "Which keyword defines a function in Python?",
          "options": [
            "func",
            "function",
            "def"
          ]
        },
        {
          "question": "What does a function return if there is no return statement?",
          "options": [
            "0",
            "False",
            "None"
          ]
        },
        {
          "question": "Which structure stores key-value pairs?",
          "options": [
            "Tuple",
            "Set",
            "Dictionary"
          ]
        },
        {
          "question": "How do you get the number of items in a list?",
          "options": [
            "len(my_list)",
            "my_list.length",
            "count(my_list)"
          ]
        }
      ]
    },
    {
      "slug": "py-oop-files",
      "title": "Object-oriented Python and file handling",
      "duration": 28,
      "level": "INTERMEDIATE",
      "description": "Model real-world entities with classes and safely read or write files.",
      "task": "Create a Course class with a title and a method to format its summary.",
      "quiz": [
        {
          "question": "What is __init__ in a Python class?",
          "options": [
            "A loop keyword",
            "The constructor method that initializes a new object",
            "A file reader"
          ]
        },
        {
          "question": "What does self represent in a method?",
          "options": [
            "The current object instance",
            "A global variable",
            "The parent module"
          ]
        },
        {
          "question": "Why use \"with open(...) as f:\"?",
          "options": [
            "It closes the file automatically",
            "It encrypts the file",
            "It deletes empty lines"
          ]
        },
        {
          "question": "How do you create an instance of class Course?",
          "options": [
            "create Course",
            "new Course(\"Python\", 4)",
            "Course(\"Python\", 4)"
          ]
        }
      ]
    }
  ]
});
schoolCourses.push({
  "slug": "react-typescript",
  "title": "React.js & TypeScript",
  "description": "Build modern, type-safe frontend applications with TypeScript interfaces, React components, props, hooks and state.",
  "category": "frontend",
  "color": "violet",
  "label": "REACT + TS",
  "level": "Intermediate",
  "lessonNotes": "Combine TypeScript's static type safety with React's component model to build maintainable user interfaces.",
  "example": "interface Props { title: string; }\nfunction Badge({ title }: Props) { return title.toUpperCase(); }",
  "lessons": [
    {
      "slug": "rts-typescript-basics",
      "title": "TypeScript types, interfaces and functions",
      "duration": 24,
      "level": "INTERMEDIATE",
      "description": "Catch bugs before runtime with static types, interfaces and typed functions.",
      "task": "Define a Lesson interface and a function that formats its duration.",
      "quiz": [
        {
          "question": "When does TypeScript check types?",
          "options": [
            "At compile / build time",
            "Only in SQL",
            "Only in CSS"
          ]
        },
        {
          "question": "Which keyword defines an object shape?",
          "options": [
            "interface",
            "struct",
            "schema"
          ]
        },
        {
          "question": "Why avoid overusing the \"any\" type?",
          "options": [
            "It deletes variables",
            "It slows down HTML",
            "It disables type safety"
          ]
        },
        {
          "question": "What does TypeScript compile to?",
          "options": [
            "Machine code only",
            "JavaScript",
            "Python"
          ]
        }
      ]
    },
    {
      "slug": "rts-react-components",
      "title": "React components, JSX and props",
      "duration": 26,
      "level": "INTERMEDIATE",
      "description": "Build reusable UI blocks with React components, JSX and typed props.",
      "task": "Write a CourseCard component that accepts title and level props.",
      "quiz": [
        {
          "question": "How does data flow between React components via props?",
          "options": [
            "From child to parent automatically",
            "From parent to child",
            "Randomly"
          ]
        },
        {
          "question": "Which attribute replaces HTML \"class\" in JSX?",
          "options": [
            "className",
            "cssClass",
            "styleName"
          ]
        },
        {
          "question": "What is required on each item in a .map() list in React?",
          "options": [
            "An id=\"1\"",
            "Inline CSS",
            "A unique key prop"
          ]
        },
        {
          "question": "Should a component modify its own props?",
          "options": [
            "Only on click",
            "Yes, always",
            "No, props are read-only"
          ]
        }
      ]
    },
    {
      "slug": "rts-hooks-state",
      "title": "React state, hooks and API fetching",
      "duration": 28,
      "level": "INTERMEDIATE",
      "description": "Manage interactive UI state with useState and synchronize effects with useEffect.",
      "task": "Model a counter state update using immutable state principles.",
      "quiz": [
        {
          "question": "How should you update an array in React state?",
          "options": [
            "Reload the page",
            "Use .push() directly on state",
            "Create a new array copy"
          ]
        },
        {
          "question": "Where must React hooks be called?",
          "options": [
            "Inside an if statement",
            "Inside a for loop",
            "At the top level of a component or custom hook"
          ]
        },
        {
          "question": "What does an empty dependency array [] in useEffect mean?",
          "options": [
            "Never run",
            "Run on every keystroke",
            "Run once after initial mount"
          ]
        },
        {
          "question": "Why lift state up?",
          "options": [
            "So sibling components can share the same source of truth",
            "To remove props",
            "To make CSS faster"
          ]
        }
      ]
    }
  ]
});
schoolCourses.push({
  "slug": "nodejs-apis",
  "title": "Node.js & REST APIs",
  "description": "Build secure backend servers, Express routes, middleware, input validation and JWT authentication.",
  "category": "backend",
  "color": "lime",
  "label": "NODE & APIS",
  "level": "Intermediate to advanced",
  "lessonNotes": "Design RESTful endpoints with proper HTTP status codes, server-side validation, authentication, and rate limiting.",
  "example": "app.get('/api/health', (req, res) => res.json({ ok: true }));",
  "lessons": [
    {
      "slug": "node-runtime-http",
      "title": "Node.js runtime, modules and HTTP servers",
      "duration": 24,
      "level": "INTERMEDIATE",
      "description": "Run JavaScript on the server with Node.js, modules and HTTP.",
      "task": "Create a tiny request router function that maps paths to status codes.",
      "quiz": [
        {
          "question": "Where should API secrets be stored in Node.js?",
          "options": [
            "In client-side app.js",
            "In environment variables (process.env)",
            "In HTML comments"
          ]
        },
        {
          "question": "Which status code means \"Not Found\"?",
          "options": [
            "200",
            "404",
            "500"
          ]
        },
        {
          "question": "What engine powers Node.js?",
          "options": [
            "V8",
            "Gecko",
            "SQLite"
          ]
        },
        {
          "question": "Which built-in module handles file paths?",
          "options": [
            "path",
            "dom",
            "canvas"
          ]
        }
      ]
    },
    {
      "slug": "node-rest-express",
      "title": "REST APIs, Express routing and middleware",
      "duration": 26,
      "level": "INTERMEDIATE",
      "description": "Design clean REST endpoints with Express, middleware and JSON validation.",
      "task": "Write a middleware-style validator for a JSON request body.",
      "quiz": [
        {
          "question": "Which HTTP method is standard for creating a new resource?",
          "options": [
            "HEAD",
            "POST",
            "GET"
          ]
        },
        {
          "question": "What status code indicates invalid client input?",
          "options": [
            "400",
            "301",
            "200"
          ]
        },
        {
          "question": "What does Express middleware do?",
          "options": [
            "Runs between receiving a request and sending a response",
            "Compiles CSS",
            "Styles HTML pages"
          ]
        },
        {
          "question": "Why validate on the server?",
          "options": [
            "Clients can bypass browser checks",
            "Browsers do not have JS",
            "Servers cannot parse JSON"
          ]
        }
      ]
    },
    {
      "slug": "node-auth-jwt",
      "title": "API authentication, JWT and security",
      "duration": 28,
      "level": "ADVANCED",
      "description": "Protect API endpoints using bearer tokens, role checks and rate limits.",
      "task": "Verify a simulated bearer token header and check admin role.",
      "quiz": [
        {
          "question": "What is the difference between 401 and 403?",
          "options": [
            "401 is unauthenticated; 403 is forbidden",
            "403 means page not found",
            "They are identical"
          ]
        },
        {
          "question": "Where must authorization be enforced?",
          "options": [
            "On the server",
            "Only in React state",
            "In localStorage"
          ]
        },
        {
          "question": "What does a Bearer token go into?",
          "options": [
            "The Authorization HTTP header",
            "The URL query string always",
            "An HTML meta tag"
          ]
        },
        {
          "question": "Why rate-limit login endpoints?",
          "options": [
            "To compress images",
            "To make CSS load faster",
            "To slow down brute-force password guessing"
          ]
        }
      ]
    }
  ]
});
schoolCourses.push({
  "slug": "flutter-mobile",
  "title": "Mobile App Development (Flutter & Dart)",
  "description": "Create cross-platform iOS and Android apps with Dart, Flutter widgets, async state and mobile security.",
  "category": "mobile",
  "color": "sky",
  "label": "MOBILE",
  "level": "Beginner to intermediate",
  "lessonNotes": "Flutter lets you build native mobile apps from one Dart codebase. Always handle loading, data, and error states cleanly.",
  "example": "void main() => print('Hello Flutter & Dart!');",
  "lessons": [
    {
      "slug": "mob-dart-flutter",
      "title": "Dart fundamentals and Flutter widgets",
      "duration": 25,
      "level": "BEGINNER",
      "description": "Build cross-platform mobile UIs using Dart and Flutter widget trees.",
      "task": "Design a Dart class representing a Flutter lesson card.",
      "quiz": [
        {
          "question": "What language does Flutter use?",
          "options": [
            "Swift only",
            "PHP",
            "Dart"
          ]
        },
        {
          "question": "What is everything in a Flutter UI?",
          "options": [
            "A table",
            "A stylesheet",
            "A widget"
          ]
        },
        {
          "question": "When do you use StatefulWidget?",
          "options": [
            "When UI changes over time with user interaction",
            "Only for app icons",
            "When nothing ever changes"
          ]
        },
        {
          "question": "What does String? mean in Dart?",
          "options": [
            "A list of strings",
            "A nullable string",
            "A constant string"
          ]
        }
      ]
    },
    {
      "slug": "mob-state-api",
      "title": "Mobile state, REST APIs and deployment",
      "duration": 28,
      "level": "INTERMEDIATE",
      "description": "Connect mobile apps to REST APIs, handle offline storage and deploy.",
      "task": "Outline the loading, success, and error states for a mobile screen.",
      "quiz": [
        {
          "question": "Which three states should every API screen handle?",
          "options": [
            "Only success",
            "Print and alert",
            "Loading, success, and error"
          ]
        },
        {
          "question": "Where should auth tokens be stored on mobile?",
          "options": [
            "Secure encrypted storage",
            "Plain text log file",
            "App title"
          ]
        },
        {
          "question": "Why test offline behaviour on mobile?",
          "options": [
            "APIs never return JSON",
            "Phones have no storage",
            "Mobile connections drop frequently"
          ]
        }
      ]
    }
  ]
});
schoolCourses.push({
  "slug": "ai-engineering",
  "title": "AI, LLMs & Prompt Engineering",
  "description": "Master AI fundamentals, structured prompt engineering, RAG systems, vector databases and AI agents.",
  "category": "ai",
  "color": "amber",
  "label": "AI & ML",
  "level": "Beginner to advanced",
  "lessonNotes": "Write structured prompts, ground AI answers with RAG, and always verify outputs before shipping to users.",
  "example": "const prompt = { role: 'Tutor', task: 'Explain RAG simply' };",
  "lessons": [
    {
      "slug": "ai-llms-prompts",
      "title": "LLMs and structured prompt engineering",
      "duration": 22,
      "level": "BEGINNER",
      "description": "Understand how Large Language Models work and write reliable prompts.",
      "task": "Write a structured prompt with role, task, constraints, and output format.",
      "quiz": [
        {
          "question": "What does an LLM fundamentally predict?",
          "options": [
            "The next token based on context",
            "Exact SQL rows from memory",
            "CSS pixels"
          ]
        },
        {
          "question": "What should you NEVER include in a prompt?",
          "options": [
            "Passwords, API keys, and private user data",
            "Formatting rules",
            "Examples"
          ]
        },
        {
          "question": "Why must AI-generated code be tested?",
          "options": [
            "AI code never runs",
            "Models can hallucinate bugs or non-existent APIs",
            "Compilers reject AI text"
          ]
        }
      ]
    },
    {
      "slug": "ai-rag-agents",
      "title": "RAG systems, vector databases and AI agents",
      "duration": 28,
      "level": "ADVANCED",
      "description": "Ground AI answers in your own docs using RAG and tool-calling agents.",
      "task": "Trace the 3 steps of Retrieval-Augmented Generation (RAG).",
      "quiz": [
        {
          "question": "What does RAG stand for?",
          "options": [
            "Random Access Graph",
            "Rapid API Gateway",
            "Retrieval-Augmented Generation"
          ]
        },
        {
          "question": "Why use RAG instead of only model memory?",
          "options": [
            "To remove HTTPS",
            "To make prompts shorter",
            "To ground answers in up-to-date, verifiable documents"
          ]
        },
        {
          "question": "What makes an AI Agent different from a plain chatbot?",
          "options": [
            "It only outputs images",
            "It can call tools and take multi-step actions",
            "It has no prompt"
          ]
        }
      ]
    }
  ]
});
schoolCourses.push({
  "slug": "cloud-devops",
  "title": "Git, Cloudflare & DevOps",
  "description": "Version control with Git & GitHub, deploy globally on Cloudflare Pages, configure DNS/SSL and CI/CD.",
  "category": "cloud",
  "color": "teal",
  "label": "CLOUD & GIT",
  "level": "Beginner to intermediate",
  "lessonNotes": "Use feature branches in Git, configure security headers and clean redirects on Cloudflare Pages, and automate tests with CI/CD.",
  "example": "git checkout -b feat/cloudflare-deploy",
  "lessons": [
    {
      "slug": "cld-git-github",
      "title": "Git, GitHub, branching and pull requests",
      "duration": 22,
      "level": "BEGINNER",
      "description": "Track code history, collaborate on branches and review pull requests.",
      "task": "List the commands to create a feature branch, commit, and push.",
      "quiz": [
        {
          "question": "Why create a feature branch?",
          "options": [
            "To delete old files",
            "To speed up CSS",
            "To isolate changes without breaking main"
          ]
        },
        {
          "question": "Which file tells Git which files to ignore?",
          "options": [
            "package.json",
            ".gitkeep",
            ".gitignore"
          ]
        },
        {
          "question": "What does a Pull Request do?",
          "options": [
            "Proposes and reviews changes before merging",
            "Starts a database",
            "Deletes a repository"
          ]
        }
      ]
    },
    {
      "slug": "cld-cloudflare-cicd",
      "title": "Cloudflare Pages, DNS, SSL and CI/CD",
      "duration": 25,
      "level": "INTERMEDIATE",
      "description": "Deploy fast global websites on Cloudflare with DNS, HTTPS and automated builds.",
      "task": "Review _headers and _redirects for a Cloudflare Pages deployment.",
      "quiz": [
        {
          "question": "Which file configures custom HTTP security headers on Cloudflare Pages?",
          "options": [
            "robots.txt",
            "_headers",
            "styles.css"
          ]
        },
        {
          "question": "What does CI/CD automate?",
          "options": [
            "Designing logos",
            "Writing HTML by hand",
            "Testing and deploying code changes"
          ]
        },
        {
          "question": "What does SSL/TLS provide?",
          "options": [
            "Encrypted HTTPS connections and server identity",
            "Database tables",
            "CSS Grid layouts"
          ]
        }
      ]
    }
  ]
});
schoolCourses.push({
  "slug": "data-science",
  "title": "Data Science & Analytics",
  "description": "Analyze data with Python, NumPy, Pandas DataFrames, visualization and statistical thinking.",
  "category": "data",
  "color": "violet",
  "label": "DATA SCIENCE",
  "level": "Beginner to intermediate",
  "lessonNotes": "Clean your dataset first, compute summary statistics, and never confuse correlation with causation.",
  "example": "scores = [80, 90, 85]\nprint('Mean:', sum(scores) / len(scores))",
  "lessons": [
    {
      "slug": "ds-python-pandas",
      "title": "Python for Data Science: NumPy and Pandas",
      "duration": 25,
      "level": "BEGINNER",
      "description": "Analyze datasets cleanly using Python, NumPy arrays and Pandas DataFrames.",
      "task": "Compute the mean and max of a dataset in Python.",
      "quiz": [
        {
          "question": "What is a Pandas DataFrame?",
          "options": [
            "A CSS animation",
            "A 2D labeled table of data",
            "An HTTP header"
          ]
        },
        {
          "question": "Why clean data before analysis?",
          "options": [
            "Missing or malformed values skew results",
            "To delete all columns",
            "To change font size"
          ]
        },
        {
          "question": "Does correlation prove causation?",
          "options": [
            "Only in Excel",
            "Yes, always",
            "No"
          ]
        }
      ]
    }
  ]
});
// </generated:new-courses>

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
