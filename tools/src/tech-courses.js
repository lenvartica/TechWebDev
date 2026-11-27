// Expanded technology curriculum: Python, React/TypeScript, Node.js/APIs, Flutter/Mobile, AI/LLMs, Cloud/DevOps, Data Science.
const Q = (q, a, ...w) => ({ q, a, w });
const L = (slug, title, duration, level, description, task, concept, code, takeaways, mistakes, refs, quiz, lang) => ({ slug, title, duration, level, description, task, concept, code, takeaways, mistakes, refs, quiz, lang });

const py = [
  L('py-syntax-variables', 'Python syntax, variables and data types', 20, 'BEGINNER', 'Write clean Python using indentation, variables, strings, numbers and booleans.', 'Create variables for a student name, course, and score, then print a summary.',
    'Python uses indentation (4 spaces) instead of curly braces to define code blocks. Variables are created when you assign a value with =, and Python infers the type automatically: str for text, int and float for numbers, and bool for True/False. Use f-strings like f"Hello {name}" to format readable output cleanly.',
    'student = "Amina"\ncourse = "Python Essentials"\nscore = 92\npassed = score >= 70\nprint(f"{student} in {course}: {score}% (Passed: {passed})")',
    ['Indentation defines blocks in Python.', 'f-strings make formatting variables clear and readable.', 'Use type() to inspect any value type.'],
    ['Mixing tabs and spaces in indentation.', 'Using = instead of == when comparing values.'],
    [['Python Official Tutorial', 'https://docs.python.org/3/tutorial/'], ['W3Schools: Python Tutorial', 'w3:python/default.asp']],
    [Q('How does Python define code blocks?', 'With indentation', 'With curly braces {}', 'With semicolons ;'), Q('Which syntax formats a variable inside a string?', 'f"Hello {name}"', '"Hello $name"', '"Hello #{name}"'), Q('Which type represents True or False?', 'bool', 'str', 'int'), Q('What does == do in Python?', 'Compares two values for equality', 'Assigns a variable', 'Comments out a line')],
    'python'),
  L('py-control-loops', 'Conditions and loops in Python', 22, 'BEGINNER', 'Control program flow with if/elif/else, for loops and while loops.', 'Loop through a list of quiz scores and count how many are 70 or higher.',
    'Use if, elif, and else to branch based on conditions. A for loop iterates cleanly over any sequence (like a list or range(1, 6)). A while loop repeats as long as a condition stays True—always make sure the condition eventually becomes False so you do not create an infinite loop.',
    'scores = [65, 78, 90, 54, 88]\npassing = 0\nfor s in scores:\n    if s >= 70:\n        passing += 1\nprint(f"Passing students: {passing}/{len(scores)}")',
    ['elif chains multiple conditions cleanly.', 'for item in collection avoids off-by-one index bugs.', 'range(n) generates numbers from 0 to n-1.'],
    ['Forgetting the colon : at the end of if/for/while lines.', 'Creating an infinite while loop by forgetting to update the counter.'],
    [['Python Control Flow', 'https://docs.python.org/3/tutorial/controlflow.html'], ['W3Schools: Python Conditions', 'w3:python/python_conditions.asp']],
    [Q('Which keyword means "else if" in Python?', 'elif', 'elseif', 'else if'), Q('What does range(3) produce?', '0, 1, 2', '1, 2, 3', '0, 1, 2, 3'), Q('What ends the header line of an if statement?', 'A colon :', 'A semicolon ;', 'A brace {'), Q('Which loop is best for iterating over a list?', 'for item in list', 'switch item', 'repeat until')],
    'python'),
  L('py-functions-lists', 'Functions, lists and dictionaries', 25, 'BEGINNER', 'Organize reusable logic into functions and store structured data in lists and dicts.', 'Write a function that calculates the average of a list of numbers.',
    'Functions are defined with def name(params): and return a value with return. Lists ([1, 2, 3]) hold ordered items, while dictionaries ({"name": "Ada", "xp": 500}) store key-value pairs for fast lookup. Prefer returning values from functions instead of only printing them so other code can reuse the result.',
    'def average(nums):\n    if not nums:\n        return 0\n    return sum(nums) / len(nums)\n\nlearner = {"name": "Lenny", "scores": [80, 90, 85]}\nprint(learner["name"], "avg:", average(learner["scores"]))',
    ['Use def to declare reusable functions.', 'Dictionaries map unique keys to values.', 'Guard against empty lists before dividing by len(nums).'],
    ['Using mutable default arguments like def add(x, items=[]).', 'Forgetting return, which makes the function return None.'],
    [['Python Data Structures', 'https://docs.python.org/3/tutorial/datastructures.html'], ['W3Schools: Python Dictionaries', 'w3:python/python_dictionaries.asp']],
    [Q('Which keyword defines a function in Python?', 'def', 'function', 'func'), Q('What does a function return if there is no return statement?', 'None', '0', 'False'), Q('Which structure stores key-value pairs?', 'Dictionary', 'Tuple', 'Set'), Q('How do you get the number of items in a list?', 'len(my_list)', 'my_list.length', 'count(my_list)')],
    'python'),
  L('py-oop-files', 'Object-oriented Python and file handling', 28, 'INTERMEDIATE', 'Model real-world entities with classes and safely read or write files.', 'Create a Course class with a title and a method to format its summary.',
    'A class bundles data (attributes) and behaviour (methods). __init__ initializes each new instance using self. For files, always use the with open(...) as f: context manager so Python closes the file automatically even if an error occurs.',
    'class Course:\n    def __init__(self, title, lessons):\n        self.title = title\n        self.lessons = lessons\n    def summary(self):\n        return f"{self.title} ({self.lessons} lessons)"\n\nc = Course("Python Essentials", 4)\nprint(c.summary())',
    ['__init__ runs when you create a new object.', 'self refers to the current instance.', 'with open(...) guarantees files are closed safely.'],
    ['Forgetting self as the first parameter of instance methods.', 'Opening files without with and leaking file handles.'],
    [['Python Classes', 'https://docs.python.org/3/tutorial/classes.html'], ['W3Schools: Python File Handling', 'w3:python/python_file_handling.asp']],
    [Q('What is __init__ in a Python class?', 'The constructor method that initializes a new object', 'A loop keyword', 'A file reader'), Q('What does self represent in a method?', 'The current object instance', 'The parent module', 'A global variable'), Q('Why use "with open(...) as f:"?', 'It closes the file automatically', 'It encrypts the file', 'It deletes empty lines'), Q('How do you create an instance of class Course?', 'Course("Python", 4)', 'new Course("Python", 4)', 'create Course')],
    'python')
];

const reactTs = [
  L('rts-typescript-basics', 'TypeScript types, interfaces and functions', 24, 'INTERMEDIATE', 'Catch bugs before runtime with static types, interfaces and typed functions.', 'Define a Lesson interface and a function that formats its duration.',
    'TypeScript adds static types on top of JavaScript. You annotate variables and parameters with : string, : number, or : boolean, and describe object shapes with interface or type. The compiler checks types at build time and disappears completely when compiled to JavaScript.',
    'interface Lesson {\n  slug: string;\n  title: string;\n  minutes: number;\n}\nfunction formatLesson(l: Lesson): string {\n  return `${l.title} (${l.minutes} min)`;\n}\nconsole.log(formatLesson({ slug: "ts-1", title: "TypeScript", minutes: 20 }));',
    ['Types catch typos and missing fields before code runs.', 'Interfaces describe the shape of objects.', 'TypeScript compiles to standard JavaScript.'],
    ['Overusing any, which turns off type checking.', 'Assuming TypeScript validates external API JSON at runtime without checking.'],
    [['TypeScript Handbook', 'https://www.typescriptlang.org/docs/handbook/intro.html'], ['W3Schools: TypeScript', 'w3:typescript/index.php']],
    [Q('When does TypeScript check types?', 'At compile / build time', 'Only in CSS', 'Only in SQL'), Q('Which keyword defines an object shape?', 'interface', 'struct', 'schema'), Q('Why avoid overusing the "any" type?', 'It disables type safety', 'It slows down HTML', 'It deletes variables'), Q('What does TypeScript compile to?', 'JavaScript', 'Python', 'Machine code only')],
    'js'),
  L('rts-react-components', 'React components, JSX and props', 26, 'INTERMEDIATE', 'Build reusable UI blocks with React components, JSX and typed props.', 'Write a CourseCard component that accepts title and level props.',
    'React apps are built from components—JavaScript functions that return JSX (HTML-like syntax). Parents pass data down to children using props. Always use className instead of class in JSX, and keep components small and focused on one job.',
    'function CourseCard({ title, level }) {\n  return (\n    `<article class="card"><h3>${title}</h3><span>${level}</span></article>`\n  );\n}\nconsole.log(CourseCard({ title: "React & TypeScript", level: "INTERMEDIATE" }));',
    ['Components are reusable UI functions.', 'Props flow one way: parent to child.', 'JSX uses className and camelCase event handlers.'],
    ['Mutating props directly inside a child component.', 'Forgetting a unique key prop when rendering lists.'],
    [['React Docs: Your First Component', 'https://react.dev/learn/your-first-component'], ['W3Schools: React Tutorial', 'w3:react/default.asp']],
    [Q('How does data flow between React components via props?', 'From parent to child', 'From child to parent automatically', 'Randomly'), Q('Which attribute replaces HTML "class" in JSX?', 'className', 'cssClass', 'styleName'), Q('What is required on each item in a .map() list in React?', 'A unique key prop', 'An id="1"', 'Inline CSS'), Q('Should a component modify its own props?', 'No, props are read-only', 'Yes, always', 'Only on click')],
    'js'),
  L('rts-hooks-state', 'React state, hooks and API fetching', 28, 'INTERMEDIATE', 'Manage interactive UI state with useState and synchronize effects with useEffect.', 'Model a counter state update using immutable state principles.',
    'useState stores component state that triggers a re-render when updated via its setter function. Never mutate state arrays or objects directly—always create a new copy. useEffect lets you run side effects like fetching data or subscribing to events, with a dependency array controlling when it re-runs.',
    '// Immutable state update pattern used in React:\nconst items = ["HTML", "CSS"];\nconst nextItems = [...items, "React"];\nconsole.log("Previous:", items, "Next:", nextItems);',
    ['Use the setter from useState, never mutate state directly.', 'Pass a dependency array to useEffect to avoid infinite loops.', 'Lift shared state up to the closest common parent.'],
    ['Calling hooks inside conditions or loops.', 'Forgetting cleanup in useEffect for timers or listeners.'],
    [['React Docs: State', 'https://react.dev/learn/state-a-components-memory'], ['W3Schools: React Hooks', 'w3:react/react_hooks.asp']],
    [Q('How should you update an array in React state?', 'Create a new array copy', 'Use .push() directly on state', 'Reload the page'), Q('Where must React hooks be called?', 'At the top level of a component or custom hook', 'Inside an if statement', 'Inside a for loop'), Q('What does an empty dependency array [] in useEffect mean?', 'Run once after initial mount', 'Run on every keystroke', 'Never run'), Q('Why lift state up?', 'So sibling components can share the same source of truth', 'To make CSS faster', 'To remove props')],
    'js')
];

const nodeApis = [
  L('node-runtime-http', 'Node.js runtime, modules and HTTP servers', 24, 'INTERMEDIATE', 'Run JavaScript on the server with Node.js, modules and HTTP.', 'Create a tiny request router function that maps paths to status codes.',
    'Node.js runs JavaScript outside the browser using the V8 engine. It provides built-in modules like fs (files), path, and http, plus npm for packages. Keep secrets in environment variables (process.env), never hardcoded in source files.',
    'function route(method, path) {\n  if (method === "GET" && path === "/api/health") return { status: 200, ok: true };\n  return { status: 404, error: "Not found" };\n}\nconsole.log(route("GET", "/api/health"));\nconsole.log(route("GET", "/unknown"));',
    ['Node.js runs JS on the server with non-blocking I/O.', 'Use process.env for API keys and secrets.', 'Always return proper HTTP status codes (200, 400, 401, 404).'],
    ['Committing .env files or service keys to Git.', 'Blocking the event loop with heavy synchronous work.'],
    [['Node.js Docs', 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs'], ['W3Schools: Node.js', 'w3:nodejs/default.asp']],
    [Q('Where should API secrets be stored in Node.js?', 'In environment variables (process.env)', 'In client-side app.js', 'In HTML comments'), Q('Which status code means "Not Found"?', '404', '200', '500'), Q('What engine powers Node.js?', 'V8', 'Gecko', 'SQLite'), Q('Which built-in module handles file paths?', 'path', 'dom', 'canvas')],
    'js'),
  L('node-rest-express', 'REST APIs, Express routing and middleware', 26, 'INTERMEDIATE', 'Design clean REST endpoints with Express, middleware and JSON validation.', 'Write a middleware-style validator for a JSON request body.',
    'REST APIs use HTTP methods to express intent: GET reads, POST creates, PUT/PATCH updates, and DELETE removes. Middleware functions run in sequence before your route handler to parse JSON, check authentication, and enforce rate limits. Always validate and sanitize request bodies on the server.',
    'function validateCourse(body) {\n  if (!body || typeof body.title !== "string" || body.title.trim().length < 3) {\n    return { ok: false, status: 400, error: "Title must be at least 3 characters." };\n  }\n  return { ok: true, status: 201, title: body.title.trim() };\n}\nconsole.log(validateCourse({ title: "Node APIs" }));\nconsole.log(validateCourse({ title: "Hi" }));',
    ['GET = read, POST = create, PATCH = update, DELETE = remove.', 'Middleware handles auth, logging, and rate limiting centrally.', 'Validate every input on the server, even if the frontend validates it.'],
    ['Trusting req.body without checking types and lengths.', 'Returning 200 OK when validation fails instead of 400 Bad Request.'],
    [['MDN: Express/Node intro', 'mdn:Learn_web_development/Extensions/Server-side/Express_Nodejs/Introduction'], ['OWASP REST Security', 'https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html']],
    [Q('Which HTTP method is standard for creating a new resource?', 'POST', 'GET', 'HEAD'), Q('What status code indicates invalid client input?', '400', '200', '301'), Q('What does Express middleware do?', 'Runs between receiving a request and sending a response', 'Styles HTML pages', 'Compiles CSS'), Q('Why validate on the server?', 'Clients can bypass browser checks', 'Browsers do not have JS', 'Servers cannot parse JSON')],
    'js'),
  L('node-auth-jwt', 'API authentication, JWT and security', 28, 'ADVANCED', 'Protect API endpoints using bearer tokens, role checks and rate limits.', 'Verify a simulated bearer token header and check admin role.',
    'Authentication proves who the user is (e.g., via a signed JWT bearer token), while Authorization checks what they are allowed to do (e.g., profiles.is_admin). Never decode a JWT without verifying its signature on the server, and enforce rate limiting on login and sensitive endpoints.',
    'function checkAuth(header, validTokens) {\n  if (!header || !header.startsWith("Bearer ")) return { status: 401, error: "Missing token" };\n  const user = validTokens[header.slice(7)];\n  if (!user) return { status: 401, error: "Invalid token" };\n  return { status: 200, user };\n}\nconsole.log(checkAuth("Bearer tok_123", { tok_123: { id: 1, role: "student" } }));',
    ['401 = unauthenticated; 403 = authenticated but not allowed.', 'Verify token signatures on the server.', 'Apply rate limiting to prevent brute-force abuse.'],
    ['Trusting an isAdmin flag sent by the browser.', 'Storing plain-text passwords instead of bcrypt/Argon2 hashes.'],
    [['OWASP API Security Top 10', 'https://owasp.org/API-Security/'], ['MDN: HTTP authentication', 'mdn:Web/HTTP/Authentication']],
    [Q('What is the difference between 401 and 403?', '401 is unauthenticated; 403 is forbidden', 'They are identical', '403 means page not found'), Q('Where must authorization be enforced?', 'On the server', 'Only in React state', 'In localStorage'), Q('What does a Bearer token go into?', 'The Authorization HTTP header', 'The URL query string always', 'An HTML meta tag'), Q('Why rate-limit login endpoints?', 'To slow down brute-force password guessing', 'To make CSS load faster', 'To compress images')],
    'js')
];

const mobile = [
  L('mob-dart-flutter', 'Dart fundamentals and Flutter widgets', 25, 'BEGINNER', 'Build cross-platform mobile UIs using Dart and Flutter widget trees.', 'Design a Dart class representing a Flutter lesson card.',
    'Flutter builds iOS, Android, web, and desktop apps from a single Dart codebase. Everything in Flutter is a widget: StatelessWidget for static UI and StatefulWidget for interactive UI that calls setState(). Dart is strongly typed and supports null safety (String? vs String) to prevent null crashes.',
    'void main() {\n  String appName = "TechsWebDev Mobile";\n  int lessons = 12;\n  print("$appName has $lessons mobile lessons");\n}',
    ['Everything in Flutter UI is a composable widget.', 'Dart null safety catches null errors at compile time.', 'StatelessWidget is immutable; StatefulWidget manages mutable state.'],
    ['Ignoring null safety warnings with ! everywhere.', 'Putting heavy network calls directly inside build().'],
    [['Flutter Docs: Intro', 'https://docs.flutter.dev/get-started/learn-more'], ['Dart Language Tour', 'https://dart.dev/language']],
    [Q('What language does Flutter use?', 'Dart', 'Swift only', 'PHP'), Q('What is everything in a Flutter UI?', 'A widget', 'A table', 'A stylesheet'), Q('When do you use StatefulWidget?', 'When UI changes over time with user interaction', 'When nothing ever changes', 'Only for app icons'), Q('What does String? mean in Dart?', 'A nullable string', 'A constant string', 'A list of strings')],
    'text'),
  L('mob-state-api', 'Mobile state, REST APIs and deployment', 28, 'INTERMEDIATE', 'Connect mobile apps to REST APIs, handle offline storage and deploy.', 'Outline the loading, success, and error states for a mobile screen.',
    'Mobile networks can be slow or offline. Every API-driven screen should handle three states: loading (spinner), data (list/cards), and error (retry button). Cache non-sensitive data locally for offline reading and store auth tokens in secure platform storage, never plain shared preferences.',
    '// Every mobile screen should handle 3 async states:\nconst states = ["loading", "success", "error"];\nconsole.log("Required UI states:", states.join(" -> "));',
    ['Always render loading, empty, and error states.', 'Store tokens in Keychain / EncryptedSharedPreferences.', 'Test on real screen sizes before publishing to Play Store / App Store.'],
    ['Assuming mobile users always have fast Wi-Fi.', 'Hardcoding API keys inside the mobile binary.'],
    [['Flutter: Fetch data from the internet', 'https://docs.flutter.dev/cookbook/networking/fetch-data'], ['OWASP Mobile Top 10', 'https://owasp.org/www-project-mobile-top-10/']],
    [Q('Which three states should every API screen handle?', 'Loading, success, and error', 'Only success', 'Print and alert'), Q('Where should auth tokens be stored on mobile?', 'Secure encrypted storage', 'Plain text log file', 'App title'), Q('Why test offline behaviour on mobile?', 'Mobile connections drop frequently', 'Phones have no storage', 'APIs never return JSON')],
    'js')
];

const aiEng = [
  L('ai-llms-prompts', 'LLMs and structured prompt engineering', 22, 'BEGINNER', 'Understand how Large Language Models work and write reliable prompts.', 'Write a structured prompt with role, task, constraints, and output format.',
    'Large Language Models (LLMs) predict the next token based on context. Clear prompts specify four things: Role (who the model is acting as), Task (what to do), Context/Constraints (rules and limits), and Output Format (JSON, bullet list, etc.). Always verify LLM outputs—models can hallucinate plausible-sounding but false facts.',
    'const prompt = {\n  role: "Senior Code Tutor",\n  task: "Explain closures to a beginner in 3 sentences",\n  constraints: ["Give 1 short JS example", "Do not use jargon without defining it"]\n};\nconsole.log(JSON.stringify(prompt, null, 2));',
    ['Specific prompts with format constraints give much better results.', 'Always fact-check and test AI-generated code.', 'Never paste passwords or private keys into prompts.'],
    ['Expecting an LLM to be a deterministic database.', 'Sending sensitive user secrets to third-party AI APIs.'],
    [['Google Gemini API Docs', 'https://ai.google.dev/gemini-api/docs'], ['MDN: AI and Web Dev', 'mdn:Learn_web_development']],
    [Q('What does an LLM fundamentally predict?', 'The next token based on context', 'Exact SQL rows from memory', 'CSS pixels'), Q('What should you NEVER include in a prompt?', 'Passwords, API keys, and private user data', 'Examples', 'Formatting rules'), Q('Why must AI-generated code be tested?', 'Models can hallucinate bugs or non-existent APIs', 'AI code never runs', 'Compilers reject AI text')],
    'js'),
  L('ai-rag-agents', 'RAG systems, vector databases and AI agents', 28, 'ADVANCED', 'Ground AI answers in your own docs using RAG and tool-calling agents.', 'Trace the 3 steps of Retrieval-Augmented Generation (RAG).',
    'Retrieval-Augmented Generation (RAG) improves accuracy by searching your own knowledge base (often via vector embeddings) and injecting relevant snippets into the prompt before generating an answer. AI Agents go a step further by using tools (search, database queries, code execution) in a loop until a goal is solved.',
    'const docs = [\n  { id: 1, text: "Cloudflare Pages deploys static sites and functions." },\n  { id: 2, text: "Supabase provides Postgres and authentication." }\n];\nconst query = "cloudflare";\nconst retrieved = docs.filter((d) => d.text.toLowerCase().includes(query));\nconsole.log("Retrieved context:", retrieved);',
    ['RAG grounds answers in real, up-to-date documents.', 'Vector embeddings match meaning, not just exact keywords.', 'Agents combine an LLM with safe, scoped tools.'],
    ['Letting an AI agent run destructive database actions without confirmation.', 'Skipping source citations in RAG answers.'],
    [['Google Gemini: Function Calling', 'https://ai.google.dev/gemini-api/docs/function-calling'], ['Cloudflare AI Docs', 'https://developers.cloudflare.com/workers-ai/']],
    [Q('What does RAG stand for?', 'Retrieval-Augmented Generation', 'Random Access Graph', 'Rapid API Gateway'), Q('Why use RAG instead of only model memory?', 'To ground answers in up-to-date, verifiable documents', 'To make prompts shorter', 'To remove HTTPS'), Q('What makes an AI Agent different from a plain chatbot?', 'It can call tools and take multi-step actions', 'It has no prompt', 'It only outputs images')],
    'js')
];

const cloudDevops = [
  L('cld-git-github', 'Git, GitHub, branching and pull requests', 22, 'BEGINNER', 'Track code history, collaborate on branches and review pull requests.', 'List the commands to create a feature branch, commit, and push.',
    'Git tracks snapshots (commits) of your project. Always work on a feature branch (git checkout -b feat/login) rather than directly on main, write clear commit messages, and open a Pull Request (PR) for review before merging.',
    'git status\ngit checkout -b feat/user-inbox\ngit add .\ngit commit -m "Add personal inbox notifications"\ngit push -u origin feat/user-inbox',
    ['Branches isolate new features from production code.', 'Small, focused commits are easier to review and revert.', 'Never commit secrets or node_modules (use .gitignore).'],
    ['Force-pushing to main without coordination.', 'Committing API keys into Git history.'],
    [['Git Official Book', 'https://git-scm.com/book/en/v2'], ['GitHub Docs: Pull Requests', 'https://docs.github.com/en/pull-requests']],
    [Q('Why create a feature branch?', 'To isolate changes without breaking main', 'To delete old files', 'To speed up CSS'), Q('Which file tells Git which files to ignore?', '.gitignore', '.gitkeep', 'package.json'), Q('What does a Pull Request do?', 'Proposes and reviews changes before merging', 'Deletes a repository', 'Starts a database')],
    'text'),
  L('cld-cloudflare-cicd', 'Cloudflare Pages, DNS, SSL and CI/CD', 25, 'INTERMEDIATE', 'Deploy fast global websites on Cloudflare with DNS, HTTPS and automated builds.', 'Review _headers and _redirects for a Cloudflare Pages deployment.',
    'Cloudflare Pages serves your HTML, CSS, JS, and assets from a global edge network with automatic HTTPS/SSL. Use _redirects for clean URLs and fallback routes, _headers for security and caching headers, and CI/CD (GitHub integration) so every push to main runs tests and deploys automatically.',
    '/* _headers example */\n/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: SAMEORIGIN\n\n/* _redirects example */\n/faq/ /faq.html 200',
    ['Cloudflare Pages provides global CDN caching and automatic SSL.', '_headers sets security and cache-control rules.', 'CI/CD runs automated tests before deploying to production.'],
    ['Forgetting to set environment variables in the Cloudflare dashboard.', 'Deploying without running tests first.'],
    [['Cloudflare Pages Docs', 'https://developers.cloudflare.com/pages/'], ['Cloudflare DNS Learning', 'https://www.cloudflare.com/learning/dns/what-is-dns/']],
    [Q('Which file configures custom HTTP security headers on Cloudflare Pages?', '_headers', 'styles.css', 'robots.txt'), Q('What does CI/CD automate?', 'Testing and deploying code changes', 'Writing HTML by hand', 'Designing logos'), Q('What does SSL/TLS provide?', 'Encrypted HTTPS connections and server identity', 'Database tables', 'CSS Grid layouts')],
    'text')
];

const dataSci = [
  L('ds-python-pandas', 'Python for Data Science: NumPy and Pandas', 25, 'BEGINNER', 'Analyze datasets cleanly using Python, NumPy arrays and Pandas DataFrames.', 'Compute the mean and max of a dataset in Python.',
    'Data science turns raw records into decisions. NumPy provides fast numerical arrays, while Pandas gives you DataFrames—tables with labeled columns where you can filter, group, clean missing values, and compute summary statistics in a few lines of code.',
    'scores = [72, 85, 91, 68, 95, 88]\nmean = sum(scores) / len(scores)\nprint(f"Count: {len(scores)}, Mean: {mean:.1f}, Max: {max(scores)}")',
    ['Always clean missing or invalid rows before computing averages.', 'Pandas DataFrames work like programmable spreadsheets.', 'Visualize distributions to spot outliers early.'],
    ['Ignoring NaN / missing values in calculations.', 'Confusing correlation with causation.'],
    [['Pandas Getting Started', 'https://pandas.pydata.org/docs/getting_started/index.html'], ['W3Schools: Python Data Science', 'w3:datascience/default.asp']],
    [Q('What is a Pandas DataFrame?', 'A 2D labeled table of data', 'A CSS animation', 'An HTTP header'), Q('Why clean data before analysis?', 'Missing or malformed values skew results', 'To delete all columns', 'To change font size'), Q('Does correlation prove causation?', 'No', 'Yes, always', 'Only in Excel')],
    'python')
];

const phpBackend = [
  L('php-syntax-forms', 'PHP syntax, variables and form handling', 22, 'BEGINNER', 'Write server-side PHP scripts and safely handle form submissions.', 'Write a PHP snippet that sanitizes a submitted username with htmlspecialchars.',
    'PHP runs on the server and generates HTML or JSON responses. Variables start with $, strings concatenate with ., and associative arrays store key-value pairs. Always escape user-supplied text with htmlspecialchars($input, ENT_QUOTES, "UTF-8") before echoing it into HTML to prevent XSS.',
    '<?php\n$name = htmlspecialchars($_POST["name"] ?? "Guest", ENT_QUOTES, "UTF-8");\necho "Welcome, " . $name;\n?>',
    ['PHP variables start with $.', 'Always escape output with htmlspecialchars().', 'Validate $_POST data on the server.'],
    ['Echoing raw $_GET or $_POST directly into HTML.', 'Using string concatenation in SQL instead of PDO prepared statements.'],
    [['PHP Manual', 'https://www.php.net/manual/en/getting-started.php'], ['W3Schools: PHP Tutorial', 'w3:php/default.asp']],
    [Q('What symbol starts every PHP variable?', '$', '@', '#'), Q('Which function prevents XSS when outputting user text in PHP?', 'htmlspecialchars()', 'echo_raw()', 'strlen()'), Q('How do you concatenate strings in PHP?', 'With a dot .', 'With &', 'With ->')],
    'text'),
  L('php-pdo-sessions', 'PHP sessions, OOP and PDO database queries', 26, 'INTERMEDIATE', 'Use PHP sessions for login state and PDO prepared statements for SQL.', 'Write a PDO prepared statement to look up a user by email.',
    'Sessions ($_SESSION) let PHP remember a signed-in user across requests—always call session_start() and regenerate the session ID on login. For databases, use PDO with prepared statements (:email placeholders) so user input can never alter the SQL query.',
    '<?php\n$stmt = $pdo->prepare("SELECT id, display_name FROM profiles WHERE id = :id");\n$stmt->execute(["id" => $userId]);\n$user = $stmt->fetch();\n?>',
    ['Use PDO prepared statements for all database queries.', 'Call session_regenerate_id(true) after login.', 'Store password hashes with password_hash() and verify with password_verify().'],
    ['Using deprecated mysql_* functions.', 'Storing plain-text passwords in the database.'],
    [['PHP PDO Manual', 'https://www.php.net/manual/en/book.pdo.php'], ['OWASP PHP Security', 'https://cheatsheetseries.owasp.org/cheatsheets/PHP_Configuration_Cheat_Sheet.html']],
    [Q('Why use PDO prepared statements?', 'They prevent SQL injection', 'They style HTML tables', 'They compress images'), Q('Which PHP function securely hashes passwords?', 'password_hash()', 'md5()', 'base64_encode()'), Q('What array holds PHP session data?', '$_SESSION', '$_COOKIE_ONLY', '$_HTML')],
    'text')
];

const nextjsFullstack = [
  L('next-app-router', 'Next.js App Router, layouts and server components', 26, 'INTERMEDIATE', 'Organize pages with the Next.js App Router, shared layouts and server components.', 'Map out app/layout.tsx and app/courses/page.tsx in a Next.js project.',
    'In the Next.js App Router, folders inside app/ define routes: app/page.tsx is /, and app/courses/page.tsx is /courses. Components are Server Components by default, meaning they run on the server and ship zero extra client JavaScript unless you add "use client" at the top.',
    '// app/courses/page.tsx (Server Component)\nexport default function CoursesPage() {\n  return <main><h1>All Courses</h1></main>;\n}',
    ['Folder names inside app/ map directly to URL routes.', 'Server Components keep client bundles small.', 'Use "use client" only for interactive state or browser APIs.'],
    ['Adding "use client" to every file unnecessarily.', 'Exposing server-only environment variables with NEXT_PUBLIC_.'],
    [['Next.js App Router Docs', 'https://nextjs.org/docs/app'], ['React Server Components', 'https://react.dev/reference/rsc/server-components']],
    [Q('Where do routes live in the Next.js App Router?', 'Inside the app/ directory', 'Inside styles/', 'Inside public/only'), Q('Are App Router components Server or Client by default?', 'Server Components', 'Client Components', 'Web Workers'), Q('Which directive marks a Client Component?', '"use client"', '"use browser"', '"client-only"')],
    'js'),
  L('next-api-deploy', 'Next.js Route Handlers, SEO metadata and deployment', 25, 'INTERMEDIATE', 'Create API Route Handlers, export dynamic SEO metadata and deploy.', 'Export a Next.js metadata object with title and description.',
    'Next.js lets you export a static metadata object or async generateMetadata() function from any page.tsx to set unique <title>, <meta name="description">, and Open Graph tags. Route Handlers (app/api/*/route.ts) handle POST/GET API requests cleanly.',
    'export const metadata = {\n  title: "Courses | TECHS WEB DEV SCHOOL",\n  description: "Explore web, mobile, AI, and cybersecurity courses."\n};',
    ['Export metadata on every route for unique SEO titles.', 'Keep secrets out of NEXT_PUBLIC_ variables.', 'Validate request bodies in every Route Handler.'],
    ['Forgetting to handle non-200 error responses in Route Handlers.', 'Leaving default starter metadata on production pages.'],
    [['Next.js Metadata Docs', 'https://nextjs.org/docs/app/building-your-application/optimizing/metadata'], ['Next.js Route Handlers', 'https://nextjs.org/docs/app/building-your-application/routing/route-handlers']],
    [Q('How do you set page title and description in Next.js App Router?', 'Export a metadata object or generateMetadata()', 'Edit node_modules', 'Use inline <font> tags'), Q('Which prefix exposes an env var to the browser?', 'NEXT_PUBLIC_', 'SECRET_', 'PRIVATE_'), Q('Where do API endpoints live in App Router?', 'app/api/*/route.ts', 'public/api.html', 'styles/api.css')],
    'js')
];

const tailwindUi = [
  L('tw-utility-responsive', 'Tailwind CSS utility classes and responsive design', 22, 'BEGINNER', 'Style layouts rapidly with Tailwind utility classes and mobile-first breakpoints.', 'Build a responsive 3-column card grid using Tailwind grid and md:/lg: prefixes.',
    'Tailwind CSS provides small, composable utility classes like p-6 (padding), rounded-xl (border radius), bg-slate-900, and text-lime-300. Breakpoints are mobile-first: grid-cols-1 applies on phones, md:grid-cols-2 on tablets, and lg:grid-cols-3 on desktops.',
    '<section class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">\n  <article class="rounded-xl border p-5 bg-white shadow-sm">Card 1</article>\n  <article class="rounded-xl border p-5 bg-white shadow-sm">Card 2</article>\n</section>',
    ['Mobile-first prefixes (sm:, md:, lg:) scale layouts cleanly.', 'Utility classes eliminate dead CSS in production builds.', 'Use focus-visible:ring for accessible keyboard focus states.'],
    ['Writing huge unreadable class strings instead of extracting reusable components.', 'Ignoring color contrast when picking utility shades.'],
    [['Tailwind CSS Docs', 'https://tailwindcss.com/docs/utility-first'], ['Tailwind Responsive Design', 'https://tailwindcss.com/docs/responsive-design']],
    [Q('Are Tailwind breakpoints mobile-first or desktop-first?', 'Mobile-first', 'Desktop-first', 'Print-only'), Q('What does gap-6 control in a grid or flex container?', 'Spacing between child items', 'Font size', 'Border width'), Q('Which prefix styles hover states in Tailwind?', 'hover:', 'onhover:', 'mouse:')],
    'html')
];

module.exports = { py, reactTs, nodeApis, mobile, aiEng, cloudDevops, dataSci, phpBackend, nextjsFullstack, tailwindUi };
