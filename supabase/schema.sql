create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  is_pro boolean not null default false,
  invite_points integer not null default 0 check (invite_points >= 0),
  invited_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists invite_points integer not null default 0 check (invite_points >= 0);
alter table public.profiles add column if not exists invited_by uuid references public.profiles(id) on delete set null;
alter table public.profiles add column if not exists is_admin boolean not null default false;

create table if not exists public.tutor_resources (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  description text not null default '' check (char_length(description) <= 1200),
  resource_type text not null check (resource_type in ('video', 'document')),
  file_path text not null,
  thumbnail_path text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tutor-resources', 'tutor-resources', true, 262144000,
  array['video/mp4','video/webm','video/quicktime','application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation','image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create table if not exists public.referral_rewards (
  invitee_id uuid primary key references public.profiles(id) on delete cascade,
  inviter_id uuid not null references public.profiles(id) on delete cascade,
  points integer not null default 100 check (points = 100),
  created_at timestamptz not null default now()
);

create table if not exists public.lesson_catalog (
  slug text primary key,
  course_slug text not null,
  course_title text not null,
  title text not null,
  sort_order integer not null,
  description text not null,
  task text not null,
  video_id text,
  unique (course_slug, sort_order)
);

create table if not exists public.lesson_answer_keys (
  lesson_slug text primary key references public.lesson_catalog(slug) on delete cascade,
  answer_keys integer[] not null check (cardinality(answer_keys) > 0)
);

create table if not exists public.lesson_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_slug text not null references public.lesson_catalog(slug) on delete cascade,
  best_score integer not null default 0 check (best_score between 0 and 100),
  attempts integer not null default 0,
  completed boolean not null default false,
  completed_at timestamptz,
  primary key (user_id, lesson_slug)
);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_slug text not null,
  course_title text not null,
  issued_at timestamptz not null default now(),
  unique (user_id, course_slug)
);

create table if not exists public.tutor_messages (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('user', 'tutor')),
  content text not null check (char_length(content) between 1 and 3000),
  lesson_slug text references public.lesson_catalog(slug) on delete set null,
  score integer check (score between 0 and 100),
  created_at timestamptz not null default now()
);

create table if not exists public.tutor_usage (
  user_id uuid not null references public.profiles(id) on delete cascade,
  usage_date date not null default current_date,
  request_count integer not null default 0,
  primary key (user_id, usage_date)
);

create table if not exists public.playground_projects (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  html_code text not null default '' check (char_length(html_code) <= 20000),
  css_code text not null default '' check (char_length(css_code) <= 20000),
  javascript_code text not null default '' check (char_length(javascript_code) <= 20000),
  updated_at timestamptz not null default now()
);

insert into public.lesson_catalog (slug, course_slug, course_title, title, sort_order, description, task, video_id) values
('html-structure','html-foundations','HTML foundations','The shape of a webpage',1,'Meet elements, nesting, and the small document skeleton every page shares.','Create a semantic page with a title, one main heading, and a paragraph about a thing you care about.','qz0aGYrrlhU'),
('html-links-media','html-foundations','HTML foundations','Links, images & the open web',2,'Connect your page to people, places, and useful media.','Add a link to a useful resource and an image with meaningful alternative text.','qz0aGYrrlhU'),
('html-semantic','html-foundations','HTML foundations','Give your page meaning',3,'Choose elements that tell browsers and people what each region is for.','Rebuild a generic page using header, nav, main, section, and footer landmarks.','qz0aGYrrlhU'),
('css-selectors','css-styling','CSS & visual design','Select the thing you want to style',1,'Connect CSS rules to HTML using element, class, and ID selectors.','Give two elements the same shared class, then style only one with a second class.','yfoY53QXEnI'),
('css-type-color','css-styling','CSS & visual design','Color, type & a tiny design system',2,'Choose a small palette and type scale that make your project feel intentional.','Create three CSS custom properties for your page colors and apply them to a heading and button.','yfoY53QXEnI'),
('css-layout','css-styling','CSS & visual design','Build a layout that can breathe',3,'Use flexbox and grid to arrange a page without spacer hacks.','Arrange three feature items in a responsive grid that becomes one column on a narrow screen.','yfoY53QXEnI'),
('js-values','javascript-interaction','JavaScript & interaction','Values, variables & decisions',1,'Store information and use conditions to choose what your program does.','Write a function that returns a different greeting depending on the time of day.','hdI2bqOjy3c'),
('js-events','javascript-interaction','JavaScript & interaction','Teach a button a new trick',2,'Listen for a user action and update the page in response.','Make a button toggle a message when clicked, and let it toggle back on the next click.','hdI2bqOjy3c'),
('js-dom','javascript-interaction','JavaScript & interaction','Find and update page elements',3,'Use the DOM to read and change what is on the page.','Read a name from an input and render a friendly greeting without reloading the page.','hdI2bqOjy3c'),
('vibe-idea-prompt','vibe-coding','Vibe coding with intention','Turn an idea into a useful prompt',1,'Describe the audience, goal, constraints, and first small version of your idea.','Write a prompt for a tiny tool. Include who it helps, its one main job, and how you will test it.',null),
('vibe-review-code','vibe-coding','Vibe coding with intention','Read and question generated code',2,'Check assumptions, inspect changes, and keep your project understandable.','Ask an AI to explain one function in plain language, then verify its explanation against the code.',null),
('vibe-debug','vibe-coding','Vibe coding with intention','Debug with your AI sidekick',3,'Share a reproducible bug report, then test the suggested fix instead of guessing.','Write a concise bug report with expected behavior, actual behavior, steps, and the relevant error.',null),
('project-portfolio','build-and-share','Projects: build & share','Make a mini portfolio',1,'Build a responsive home for your work, interests, and ways to get in touch.','Publish a one-page portfolio with a clear introduction, one project, and accessible contact details.',null),
('project-useful-tool','build-and-share','Projects: build & share','Build a small useful tool',2,'Turn a tiny everyday problem into a focused interactive web tool.','Make a working checklist, timer, or converter; validate its input and explain one limitation.',null),
('css-responsive','css-styling','CSS & visual design','Make the layout fit every screen',4,'Use flexible sizing, breakpoints, and content-first decisions to make layouts feel at home on mobile and desktop.','Adapt a two-column page for narrow screens without shrinking text or causing horizontal scrolling.','srvUrASNj0s'),
('css-components','css-styling','CSS & visual design','Build a reusable component system',5,'Use design tokens, component states, and consistent spacing to keep a growing interface coherent.','Create a reusable button style with primary, secondary, hover, focus, and disabled states.',null),
('js-async','javascript-interaction','JavaScript & interaction','Understand promises and async code',4,'Work with asynchronous operations and handle success and failure without freezing the page.','Write an async function that awaits a promise, handles an error, and updates a loading message.',null),
('js-fetch-api','javascript-interaction','JavaScript & interaction','Fetch data from a web API',5,'Request JSON from an API, check the response, and present loading, success, and error states.','Fetch a public JSON endpoint and render one useful field with textContent.',null),
('vibe-test-loop','vibe-coding','Vibe coding with intention','Turn AI output into tested work',4,'Use small acceptance checks and browser tests to tell whether a generated feature really works.','Write three acceptance checks for a feature, ask AI to implement it, and verify each check in the browser.',null),
('vibe-safe-changes','vibe-coding','Vibe coding with intention','Keep AI changes small and safe',5,'Review diffs, protect credentials, and ask for changes that are easy to understand and undo.','Ask an AI to change one behavior, review the diff, and identify any data or credential risk before running it.',null),
('project-deployed-site','build-and-share','Projects: build & share','Launch a site on the public web',3,'Prepare a static site for deployment, publish it on Vercel, and verify the production URL.','Deploy a small project, test its public URL on mobile, and share the link with one person for feedback.',null),
('git-first-steps','developer-workflow','Tools & shipping','Save the story with Git',1,'Make small checkpoints and understand how Git helps you recover and collaborate.','Initialize a repository, commit a finished change with a descriptive message, and inspect the history.','SWYqp7iY_Tc'),
('git-branches','developer-workflow','Tools & shipping','Try an idea on a branch',2,'Work on an isolated change and bring it back when it is ready.','Create a feature branch, make one change, inspect the diff, and merge it back.','SWYqp7iY_Tc'),
('deploy-vercel','developer-workflow','Tools & shipping','Deploy and inspect production',3,'Connect a repository to a host, set environment variables, and inspect a real deployment.','Deploy a project, confirm its environment variables are configured, and test its production URL.','SWYqp7iY_Tc'),
('a11y-keyboard','accessible-web','Accessible web experiences','Make every action keyboard-ready',1,'Use semantic controls, visible focus, and a predictable tab order.','Complete your page''s primary workflow without a mouse and fix any missing focus state.',null),
('a11y-forms','accessible-web','Accessible web experiences','Design forms people can finish',2,'Give inputs clear labels, useful errors, and instructions that work beyond color.','Add associated labels and an inline error message to a form, then test it with keyboard only.',null),
('a11y-checks','accessible-web','Accessible web experiences','Run an accessibility pass',3,'Combine keyboard checks, semantic review, and assistive technology to find barriers early.','Audit one page''s heading order, landmarks, focus states, and image alternatives; write down three fixes.',null),
('pro-web-security','professional-practice','Professional web practice','Protect data and the browser boundary',1,'Understand secrets, untrusted input, safe rendering, and the reason database access needs policies.','Threat-model a small form: list untrusted inputs, sensitive data, and where secrets must live; fix any unsafe HTML rendering.',null),
('pro-performance-seo','professional-practice','Professional web practice','Make a site fast and discoverable',2,'Improve loading, metadata, meaningful headings, link structure, and crawlable public routes.','Audit a page''s title, description, image sizes, keyboard interactions, and loading waterfall; write down the three highest-impact fixes.',null),
('pro-capstone','professional-practice','Professional web practice','Ship your professional capstone',3,'Bring accessible design, tested behavior, responsive layout, and deployment into one polished project.','Ship a project with a clear audience and purpose, responsive layout, accessible interaction, tested edge cases, a useful README, and a live URL.',null)
on conflict (slug) do update set course_slug=excluded.course_slug, course_title=excluded.course_title, title=excluded.title, sort_order=excluded.sort_order, description=excluded.description, task=excluded.task, video_id=excluded.video_id;

insert into public.lesson_answer_keys (lesson_slug, answer_keys) values
('html-structure',array[1,0]),('html-links-media',array[1,0]),('html-semantic',array[0,0]),
('css-selectors',array[1,0]),('css-type-color',array[0,1]),('css-layout',array[0,0]),
('js-values',array[1,0]),('js-events',array[0,0]),('js-dom',array[0,0]),
('vibe-idea-prompt',array[0,0]),('vibe-review-code',array[0,0]),('vibe-debug',array[0,0]),
('project-portfolio',array[0,0]),('project-useful-tool',array[0,0]),
('css-responsive',array[0,0]),('css-components',array[0,0]),('js-async',array[0,0]),('js-fetch-api',array[0,0]),
('vibe-test-loop',array[0,0]),('vibe-safe-changes',array[0,0]),('project-deployed-site',array[0,0]),
('git-first-steps',array[0,0]),('git-branches',array[0,0]),('deploy-vercel',array[0,0]),
('a11y-keyboard',array[0,0]),('a11y-forms',array[0,0]),('a11y-checks',array[0,0]),
('pro-web-security',array[0,0]),('pro-performance-seo',array[0,0]),('pro-capstone',array[0,0])
on conflict (lesson_slug) do update set answer_keys=excluded.answer_keys;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.claim_referral(p_inviter_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invitee_id uuid := auth.uid();
  v_existing_inviter uuid;
  v_inserted integer;
  v_points integer;
begin
  if v_invitee_id is null then raise exception 'Sign in to claim an invite'; end if;
  if v_invitee_id = p_inviter_id then raise exception 'You cannot claim your own invite'; end if;
  if not exists (select 1 from auth.users where id = v_invitee_id and email_confirmed_at is not null) then
    raise exception 'Confirm your email before claiming invite points';
  end if;
  if not exists (select 1 from public.profiles where id = p_inviter_id) then
    raise exception 'This invite link is not valid';
  end if;

  select invited_by into v_existing_inviter from public.profiles where id = v_invitee_id for update;
  if v_existing_inviter is not null and v_existing_inviter <> p_inviter_id then
    raise exception 'An invite has already been claimed for this account';
  end if;
  update public.profiles set invited_by = p_inviter_id where id = v_invitee_id and invited_by is null;
  insert into public.referral_rewards (invitee_id, inviter_id)
  values (v_invitee_id, p_inviter_id)
  on conflict (invitee_id) do nothing;
  get diagnostics v_inserted = row_count;
  if v_inserted = 1 then
    update public.profiles set invite_points = invite_points + 100 where id = p_inviter_id;
  end if;
  select invite_points into v_points from public.profiles where id = p_inviter_id;
  return v_points;
end;
$$;

alter table public.profiles enable row level security;
alter table public.referral_rewards enable row level security;
alter table public.lesson_catalog enable row level security;
alter table public.lesson_answer_keys enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.certificates enable row level security;
alter table public.tutor_messages enable row level security;
alter table public.tutor_usage enable row level security;
alter table public.playground_projects enable row level security;
alter table public.tutor_resources enable row level security;

drop policy if exists "Profiles are visible to their owner" on public.profiles;
create policy "Profiles are visible to their owner" on public.profiles for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "Lesson catalog is public" on public.lesson_catalog;
create policy "Lesson catalog is public" on public.lesson_catalog for select to anon, authenticated using (true);
drop policy if exists "Progress is visible to its owner" on public.lesson_progress;
create policy "Progress is visible to its owner" on public.lesson_progress for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Certificates are visible to their owner" on public.certificates;
create policy "Certificates are visible to their owner" on public.certificates for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Tutor messages are visible to their owner" on public.tutor_messages;
create policy "Tutor messages are visible to their owner" on public.tutor_messages for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users can add their own tutor messages" on public.tutor_messages;
create policy "Users can add their own tutor messages" on public.tutor_messages for insert to authenticated with check ((select auth.uid()) = user_id and role = 'user');
drop policy if exists "Users can delete their own tutor messages" on public.tutor_messages;
create policy "Users can delete their own tutor messages" on public.tutor_messages for delete to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Playground drafts are visible to their owner" on public.playground_projects;
create policy "Playground drafts are visible to their owner" on public.playground_projects for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users can save their own playground draft" on public.playground_projects;
create policy "Users can save their own playground draft" on public.playground_projects for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users can update their own playground draft" on public.playground_projects;
create policy "Users can update their own playground draft" on public.playground_projects for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Tutor resources are public" on public.tutor_resources;
create policy "Tutor resources are public" on public.tutor_resources for select to anon, authenticated using (true);
drop policy if exists "Admins can add tutor resources" on public.tutor_resources;
create policy "Admins can add tutor resources" on public.tutor_resources for insert to authenticated with check (exists (select 1 from public.profiles where id = (select auth.uid()) and is_admin));
drop policy if exists "Admins can delete tutor resources" on public.tutor_resources;
create policy "Admins can delete tutor resources" on public.tutor_resources for delete to authenticated using (exists (select 1 from public.profiles where id = (select auth.uid()) and is_admin));
drop policy if exists "Public can read tutor resource files" on storage.objects;
create policy "Public can read tutor resource files" on storage.objects for select to anon, authenticated using (bucket_id = 'tutor-resources');
drop policy if exists "Admins can upload tutor resource files" on storage.objects;
create policy "Admins can upload tutor resource files" on storage.objects for insert to authenticated with check (bucket_id = 'tutor-resources' and exists (select 1 from public.profiles where id = (select auth.uid()) and is_admin));
drop policy if exists "Admins can update tutor resource files" on storage.objects;
create policy "Admins can update tutor resource files" on storage.objects for update to authenticated using (bucket_id = 'tutor-resources' and exists (select 1 from public.profiles where id = (select auth.uid()) and is_admin)) with check (bucket_id = 'tutor-resources' and exists (select 1 from public.profiles where id = (select auth.uid()) and is_admin));
drop policy if exists "Admins can delete tutor resource files" on storage.objects;
create policy "Admins can delete tutor resource files" on storage.objects for delete to authenticated using (bucket_id = 'tutor-resources' and exists (select 1 from public.profiles where id = (select auth.uid()) and is_admin));

revoke all on public.lesson_answer_keys from anon, authenticated;
revoke all on public.tutor_usage from anon, authenticated;
revoke all on public.referral_rewards from anon, authenticated;
revoke insert, update, delete on public.profiles from anon, authenticated;
revoke insert, update, delete on public.lesson_progress from anon, authenticated;
revoke insert, update, delete on public.certificates from anon, authenticated;
grant select on public.profiles, public.lesson_catalog, public.lesson_progress, public.certificates, public.tutor_messages, public.tutor_resources to authenticated;
grant select on public.lesson_catalog to anon;
grant select on public.tutor_resources to anon;
grant insert, delete on public.tutor_resources to authenticated;
grant insert, select, delete on public.tutor_messages to authenticated;
grant select, insert, update on public.playground_projects to authenticated;
grant usage, select on sequence public.tutor_messages_id_seq to authenticated;
grant insert on public.tutor_messages to service_role;
grant usage, select on sequence public.tutor_messages_id_seq to service_role;

create or replace function public.complete_lesson(p_lesson_slug text, p_answers jsonb)
returns table(score integer, passed boolean, attempts integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  expected integer[];
  question_count integer;
  correct_count integer := 0;
  answer_index integer;
  v_user_id uuid := auth.uid();
  v_course_slug text;
  v_course_order integer;
  v_is_pro boolean;
  v_invite_points integer;
  passed_attempt boolean;
begin
  if v_user_id is null then raise exception 'Sign in to save lesson progress'; end if;
  select course_slug, sort_order into v_course_slug, v_course_order from public.lesson_catalog where slug = p_lesson_slug;
  if v_course_slug = 'professional-practice' then
    select is_pro, invite_points into v_is_pro, v_invite_points from public.profiles where id = v_user_id;
    if not coalesce(v_is_pro, false) and coalesce(v_invite_points, 0) < v_course_order * 100 then
      raise exception 'Earn % invite points to unlock this Pro lesson', v_course_order * 100;
    end if;
  end if;
  select answer_keys into expected from public.lesson_answer_keys where lesson_slug = p_lesson_slug;
  if expected is null then raise exception 'Lesson assessment not found'; end if;
  question_count := cardinality(expected);
  if jsonb_typeof(p_answers) <> 'array' or jsonb_array_length(p_answers) <> question_count then
    raise exception 'Answer every question before submitting';
  end if;
  for i in 0..question_count - 1 loop
    if (p_answers ->> i) ~ '^[0-9]+$' then
      answer_index := (p_answers ->> i)::integer;
      if answer_index = expected[i + 1] then correct_count := correct_count + 1; end if;
    end if;
  end loop;
  score := round(correct_count * 100.0 / question_count)::integer;
  passed_attempt := score >= 70;
  insert into public.lesson_progress (user_id, lesson_slug, best_score, attempts, completed, completed_at)
  values (v_user_id, p_lesson_slug, score, 1, passed_attempt, case when passed_attempt then now() else null end)
  on conflict (user_id, lesson_slug) do update set
    best_score = greatest(public.lesson_progress.best_score, excluded.best_score),
    attempts = public.lesson_progress.attempts + 1,
    completed = public.lesson_progress.completed or excluded.completed,
    completed_at = coalesce(public.lesson_progress.completed_at, excluded.completed_at)
  returning public.lesson_progress.attempts into attempts;
  passed := passed_attempt;
  return next;
end;
$$;

create or replace function public.issue_certificate(p_course_slug text)
returns table(certificate_id uuid, course_slug text, course_title text, issued_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  total_lessons integer;
  completed_lessons integer;
  resolved_title text;
  has_pro boolean;
  invite_points integer;
begin
  if v_user_id is null then raise exception 'Sign in to view certificates'; end if;
  select count(*), max(course_title) into total_lessons, resolved_title from public.lesson_catalog where lesson_catalog.course_slug = p_course_slug;
  select is_pro, profiles.invite_points into has_pro, invite_points from public.profiles where id = v_user_id;
  if not coalesce(has_pro, false) and (p_course_slug <> 'professional-practice' or coalesce(invite_points, 0) < total_lessons * 100) then
    raise exception 'Pro access or enough invite points is required for course certificates';
  end if;
  select count(*) into completed_lessons from public.lesson_progress progress join public.lesson_catalog lessons on lessons.slug = progress.lesson_slug where progress.user_id = v_user_id and progress.completed and lessons.course_slug = p_course_slug;
  if total_lessons = 0 or completed_lessons < total_lessons then raise exception 'Complete every lesson in the course before requesting a certificate'; end if;
  insert into public.certificates (user_id, course_slug, course_title) values (v_user_id, p_course_slug, resolved_title)
  on conflict (user_id, course_slug) do nothing;
  return query select certificates.id, certificates.course_slug, certificates.course_title, certificates.issued_at from public.certificates where certificates.user_id = v_user_id and certificates.course_slug = p_course_slug;
end;
$$;

create or replace function public.consume_tutor_message(p_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_count integer;
begin
  if p_user_id is null then return false; end if;
  insert into public.tutor_usage (user_id, usage_date, request_count) values (p_user_id, current_date, 1)
  on conflict (user_id, usage_date) do update set request_count = public.tutor_usage.request_count + 1
  returning request_count into new_count;
  return new_count <= 30;
end;
$$;

revoke all on function public.complete_lesson(text, jsonb) from public, anon;
revoke all on function public.issue_certificate(text) from public, anon;
revoke all on function public.claim_referral(uuid) from public, anon;
revoke all on function public.consume_tutor_message(uuid) from public, anon, authenticated;
grant execute on function public.complete_lesson(text, jsonb) to authenticated;
grant execute on function public.issue_certificate(text) to authenticated;
grant execute on function public.claim_referral(uuid) to authenticated;
grant execute on function public.consume_tutor_message(uuid) to service_role;
