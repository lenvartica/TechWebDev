-- TechsWebDev COMPLETE setup: runs everything in order. Idempotent.


-- ============ schema.sql ============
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


-- ============ migrations/20261031_phase1_certificates_audit.sql ============
-- Phase 1 migration. ADDITIVE ONLY: no drops, no deletes, no data rewrites except backfilling new columns.
-- Run AFTER supabase/schema.sql. Safe to re-run.

-- 1. Certificate numbers, revocation, and public-verification opt-out.
alter table public.certificates add column if not exists certificate_number text;
alter table public.certificates add column if not exists revoked_at timestamptz;
alter table public.certificates add column if not exists revoked_reason text;
alter table public.certificates add column if not exists public_verification boolean not null default true;

create sequence if not exists public.certificate_number_seq;

create or replace function public.assign_certificate_number()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.certificate_number is null then
    new.certificate_number := 'DKS-' || to_char(coalesce(new.issued_at, now()) at time zone 'utc', 'YYYY') || '-' || lpad(nextval('public.certificate_number_seq')::text, 6, '0');
  end if;
  return new;
end; $$;

drop trigger if exists certificates_assign_number on public.certificates;
create trigger certificates_assign_number before insert on public.certificates
for each row execute function public.assign_certificate_number();

-- Backfill existing certificates in issue order (keeps existing rows and ids untouched).
do $$
declare r record;
begin
  for r in select id, issued_at from public.certificates where certificate_number is null order by issued_at, id loop
    update public.certificates set certificate_number = 'DKS-' || to_char(r.issued_at at time zone 'utc', 'YYYY') || '-' || lpad(nextval('public.certificate_number_seq')::text, 6, '0') where id = r.id;
  end loop;
end $$;

create unique index if not exists certificates_number_key on public.certificates (certificate_number);

-- 2. Public verification: returns only non-sensitive fields; never user ids or emails.
create or replace function public.verify_certificate(p_number text)
returns table(certificate_number text, holder_name text, course_title text, issued_at timestamptz, status text, revoked_reason text)
language sql stable security definer set search_path = '' as $$
  select c.certificate_number,
         nullif(p.display_name, ''),
         c.course_title,
         c.issued_at,
         case when c.revoked_at is null then 'valid' else 'revoked' end,
         c.revoked_reason
  from public.certificates c
  join public.profiles p on p.id = c.user_id
  where c.certificate_number = upper(p_number) and c.public_verification;
$$;
revoke all on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon, authenticated;

-- 3. Audit log for administrative actions (read by admins only; written by server code with the service role).
create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target text,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.audit_logs enable row level security;
drop policy if exists "Admins can read audit logs" on public.audit_logs;
create policy "Admins can read audit logs" on public.audit_logs for select to authenticated
  using (exists (select 1 from public.profiles where id = (select auth.uid()) and is_admin));
create index if not exists audit_logs_created_idx on public.audit_logs (created_at desc);


-- ============ migrations/20261101_000_remove_placeholder_lessons.sql ============
-- Run BEFORE 20261101_catalog_cms_dashboard.sql. Intentionally destructive but narrow: removes only the placeholder lessons from the original schema.sql seed.
-- Remove the 30 placeholder lessons seeded by the original schema.sql. The site never served them and they collide with the real catalog on (course_slug, sort_order).
delete from public.lesson_catalog where slug in ('html-structure','html-links-media','html-semantic','css-selectors','css-type-color','css-layout','js-values','js-events','js-dom','vibe-idea-prompt','vibe-review-code','vibe-debug','project-portfolio','project-useful-tool','css-responsive','css-components','js-async','js-fetch-api','vibe-test-loop','vibe-safe-changes','project-deployed-site','git-first-steps','git-branches','deploy-vercel','a11y-keyboard','a11y-forms','a11y-checks','pro-web-security','pro-performance-seo','pro-capstone');



-- ============ migrations/20261101_catalog_cms_dashboard.sql ============
-- Migration 2: seed the 50 served lessons, CMS articles, announcements, admin video overrides, XP/streak activity + dashboard RPC.
-- ADDITIVE ONLY. Run after schema.sql and 20261031_phase1_certificates_audit.sql. Safe to re-run.

-- Seed the 50 lessons the site serves (they were missing from lesson_catalog, so complete_lesson could not find them).
-- Answer keys = position of the correct option AFTER curriculum.js options were deterministically shuffled.
-- REVIEW: html-typography-patterns Q2 ("Which element marks a definition?") is ambiguous (<dd> vs <dt>); key keeps <dd>.
insert into public.lesson_catalog (slug, course_slug, course_title, title, sort_order, description, task, video_id) values
($q$html-introduction-websites$q$,$q$html-foundations$q$,$q$HTML Foundations$q$,$q$Introduction to websites and HTML$q$,1,$q$Understand what a website is and what HTML does.$q$,$q$Create a folder and make an index.html page with a title and heading.$q$,$q$qz0aGYrrlhU$q$),
($q$html-documents-and-structure$q$,$q$html-foundations$q$,$q$HTML Foundations$q$,$q$HTML documents and basic structure$q$,2,$q$Use the document skeleton, metadata, and body tags.$q$,$q$Create a page showing your name, school, course, and country.$q$,$q$qz0aGYrrlhU$q$),
($q$html-tags-elements-attributes$q$,$q$html-foundations$q$,$q$HTML Foundations$q$,$q$Tags, elements, and attributes$q$,3,$q$Learn the difference between tags, elements, and attributes.$q$,$q$Identify each one in an example and write your own element with an attribute.$q$,$q$qz0aGYrrlhU$q$),
($q$html-headings-and-paragraphs$q$,$q$html-foundations$q$,$q$HTML Foundations$q$,$q$Headings and paragraphs$q$,4,$q$Use headings and paragraphs to organize content.$q$,$q$Create six headings and five paragraphs.$q$,$q$qz0aGYrrlhU$q$),
($q$html-text-formatting$q$,$q$html-foundations$q$,$q$HTML Foundations$q$,$q$Text formatting$q$,5,$q$Apply emphasis and highlight key ideas.$q$,$q$Create a formatted school announcement.$q$,$q$qz0aGYrrlhU$q$),
($q$html-links$q$,$q$html-foundations$q$,$q$HTML Foundations$q$,$q$Links$q$,6,$q$Connect pages and websites with clear links.$q$,$q$Create navigation links for Home, About, Contact, and an external website.$q$,$q$qz0aGYrrlhU$q$),
($q$html-internal-navigation$q$,$q$html-foundations$q$,$q$HTML Foundations$q$,$q$Internal page navigation$q$,7,$q$Jump between sections with anchors and relative links.$q$,$q$Build a page with a working nav and section anchors.$q$,$q$qz0aGYrrlhU$q$),
($q$html-images$q$,$q$html-foundations$q$,$q$HTML Foundations$q$,$q$Images$q$,8,$q$Add images with useful alt text and sizing.$q$,$q$Create an image gallery with five images.$q$,$q$qz0aGYrrlhU$q$),
($q$html-image-captions-and-figures$q$,$q$html-foundations$q$,$q$HTML Foundations$q$,$q$Image captions and figures$q$,9,$q$Group an image and its explanation.$q$,$q$Create three figures with captions.$q$,$q$qz0aGYrrlhU$q$),
($q$html-lists$q$,$q$html-foundations$q$,$q$HTML Foundations$q$,$q$Lists$q$,10,$q$Organize information into lists.$q$,$q$Create a shopping list, a top-10 list, and a computer terms list.$q$,$q$qz0aGYrrlhU$q$),
($q$html-tables-introduction$q$,$q$html-structure$q$,$q$HTML Structure and Content$q$,$q$Introduction to tables$q$,1,$q$Use tables for rows and columns of tabular data.$q$,$q$Create a student table with name, admission number, course, and grade.$q$,$q$qz0aGYrrlhU$q$),
($q$html-advanced-tables$q$,$q$html-structure$q$,$q$HTML Structure and Content$q$,$q$Advanced tables$q$,2,$q$Use captions and grouped sections for complex tables.$q$,$q$Create a weekly timetable with captions and row and column groups.$q$,$q$qz0aGYrrlhU$q$),
($q$html-table-accessibility$q$,$q$html-structure$q$,$q$HTML Structure and Content$q$,$q$Table accessibility$q$,3,$q$Make tables usable with proper headings and structure.$q$,$q$Improve the last table with accessible headings and scope.$q$,$q$qz0aGYrrlhU$q$),
($q$html-div-and-span$q$,$q$html-structure$q$,$q$HTML Structure and Content$q$,$q$Div and span$q$,4,$q$Group blocks and style inline text.$q$,$q$Create a page with a header, content, sidebar, and footer.$q$,$q$qz0aGYrrlhU$q$),
($q$html-comments$q$,$q$html-structure$q$,$q$HTML Structure and Content$q$,$q$HTML comments$q$,5,$q$Add notes in your code without affecting the page.$q$,$q$Add comments to a page and create a complete page from the first lessons.$q$,$q$qz0aGYrrlhU$q$),
($q$html-forms-introduction$q$,$q$html-structure$q$,$q$HTML Structure and Content$q$,$q$Introduction to forms$q$,6,$q$Collect user information with forms.$q$,$q$Create a registration form with a name field and submit button.$q$,$q$qz0aGYrrlhU$q$),
($q$html-input-types$q$,$q$html-structure$q$,$q$HTML Structure and Content$q$,$q$Input types$q$,7,$q$Use the right field for each kind of input.$q$,$q$Build a student registration form using at least four input types.$q$,$q$qz0aGYrrlhU$q$),
($q$html-labels-and-form-accessibility$q$,$q$html-structure$q$,$q$HTML Structure and Content$q$,$q$Labels and form accessibility$q$,8,$q$Connect each label correctly and build accessible forms.$q$,$q$Create a proper login form with labels and clear structure.$q$,$q$qz0aGYrrlhU$q$),
($q$html-radio-and-checkboxes$q$,$q$html-structure$q$,$q$HTML Structure and Content$q$,$q$Radio buttons and checkboxes$q$,9,$q$Collect choices with radio buttons and checkboxes.$q$,$q$Create a course registration form using both input types.$q$,$q$qz0aGYrrlhU$q$),
($q$html-select-textarea-buttons$q$,$q$html-structure$q$,$q$HTML Structure and Content$q$,$q$Select, textarea, and buttons$q$,10,$q$Use lists, long-form text, and actions.$q$,$q$Create a contact form with a select list, textarea, and submit button.$q$,$q$qz0aGYrrlhU$q$),
($q$html-fieldsets-and-legends$q$,$q$html-forms$q$,$q$Forms and Semantic HTML$q$,$q$Fieldsets and legends$q$,1,$q$Organize related form controls into groups.$q$,$q$Create a personal info form with grouped sections.$q$,$q$qz0aGYrrlhU$q$),
($q$html-form-validation$q$,$q$html-forms$q$,$q$Forms and Semantic HTML$q$,$q$Form validation$q$,2,$q$Use built-in validation attributes and clear constraints.$q$,$q$Create a form with required fields and restrictive patterns.$q$,$q$qz0aGYrrlhU$q$),
($q$html-form-layouts$q$,$q$html-forms$q$,$q$Forms and Semantic HTML$q$,$q$Form layouts$q$,3,$q$Design usable, responsive forms.$q$,$q$Create a modern registration form with labels and spacing.$q$,$q$qz0aGYrrlhU$q$),
($q$html-semantics-introduction$q$,$q$html-forms$q$,$q$Forms and Semantic HTML$q$,$q$Introduction to semantic HTML$q$,4,$q$Understand why semantic tags improve meaning.$q$,$q$Rewrite a plain page with semantic structure.$q$,$q$qz0aGYrrlhU$q$),
($q$html-articles-sections-asides$q$,$q$html-forms$q$,$q$Forms and Semantic HTML$q$,$q$Articles, sections, and asides$q$,5,$q$Use article, section, and aside to organize content with meaning.$q$,$q$Write a blog landing page in semantic markup.$q$,$q$qz0aGYrrlhU$q$),
($q$html-header-footer-nav$q$,$q$html-forms$q$,$q$Forms and Semantic HTML$q$,$q$Header, footer, and navigation$q$,6,$q$Build top-level site infrastructure with semantic regions.$q$,$q$Create a complete homepage header and footer with navigation.$q$,$q$qz0aGYrrlhU$q$),
($q$html-main-and-figure$q$,$q$html-forms$q$,$q$Forms and Semantic HTML$q$,$q$Main and figure elements$q$,7,$q$Mark the primary content and supporting media clearly.$q$,$q$Build a page with a main content area and several figures.$q$,$q$qz0aGYrrlhU$q$),
($q$html-semantic-landmarks$q$,$q$html-forms$q$,$q$Forms and Semantic HTML$q$,$q$Semantic landmarks$q$,8,$q$Improve structure with landmarks for accessibility.$q$,$q$Create a landing page using the key semantic landmarks.$q$,$q$qz0aGYrrlhU$q$),
($q$html-syntax-best-practices$q$,$q$html-forms$q$,$q$Forms and Semantic HTML$q$,$q$HTML syntax and best practices$q$,9,$q$Write clean and maintainable HTML.$q$,$q$Refactor a messy page into clean, valid markup.$q$,$q$qz0aGYrrlhU$q$),
($q$html-embedded-media$q$,$q$html-forms$q$,$q$Forms and Semantic HTML$q$,$q$Embedded media$q$,10,$q$Add image, audio, and video content in a structured way.$q$,$q$Create a media page with one image, one audio file, and one video embed.$q$,$q$qz0aGYrrlhU$q$),
($q$html-meta-tags$q$,$q$html-advanced-layout$q$,$q$Advanced HTML Patterns$q$,$q$Meta tags and document metadata$q$,1,$q$Set up page metadata for SEO, the browser, and social sharing.$q$,$q$Create a webpage with a title, description, and social preview metadata.$q$,$q$qz0aGYrrlhU$q$),
($q$html-aria-and-accessibility$q$,$q$html-advanced-layout$q$,$q$Advanced HTML Patterns$q$,$q$ARIA and accessibility basics$q$,2,$q$Use accessible patterns to improve navigation for everyone.$q$,$q$Add accessible labels and landmark roles to a demo interface.$q$,$q$qz0aGYrrlhU$q$),
($q$html-anchors-and-bookmarks$q$,$q$html-advanced-layout$q$,$q$Advanced HTML Patterns$q$,$q$Anchors and bookmarks$q$,3,$q$Link to sections within a page with anchors.$q$,$q$Build a landing page with a sticky navigation and jump links.$q$,$q$qz0aGYrrlhU$q$),
($q$html-inline-vs-block$q$,$q$html-advanced-layout$q$,$q$Advanced HTML Patterns$q$,$q$Inline vs block elements$q$,4,$q$Learn how HTML elements flow in a document.$q$,$q$Create a short paragraph with inline and block elements side by side.$q$,$q$qz0aGYrrlhU$q$),
($q$html-attribute-practice$q$,$q$html-advanced-layout$q$,$q$Advanced HTML Patterns$q$,$q$Attributes in practice$q$,5,$q$Use attributes to add specific information and behavior.$q$,$q$Create a profile card with a title, image, and links.$q$,$q$qz0aGYrrlhU$q$),
($q$html-structure-checklist$q$,$q$html-advanced-layout$q$,$q$Advanced HTML Patterns$q$,$q$HTML structure checklist$q$,6,$q$Review quality checks before publishing a page.$q$,$q$Audit a page and fix validation and structure issues.$q$,$q$qz0aGYrrlhU$q$),
($q$html-quote-cite-code$q$,$q$html-advanced-layout$q$,$q$Advanced HTML Patterns$q$,$q$Quotes, citations, and code$q$,7,$q$Format references and code snippets correctly.$q$,$q$Write a note with a quote, a citation, and a short code sample.$q$,$q$qz0aGYrrlhU$q$),
($q$html-time-and-address$q$,$q$html-advanced-layout$q$,$q$Advanced HTML Patterns$q$,$q$Time and address content$q$,8,$q$Use semantic tags for dates and contact details.$q$,$q$Create a contact section with hours and address.$q$,$q$qz0aGYrrlhU$q$),
($q$html-typography-patterns$q$,$q$html-advanced-layout$q$,$q$Advanced HTML Patterns$q$,$q$Typography patterns$q$,9,$q$Apply meaningful markup to text content.$q$,$q$Build a mini article with highlighted phrases and definitions.$q$,$q$qz0aGYrrlhU$q$),
($q$html-portfolio-skeleton$q$,$q$html-advanced-layout$q$,$q$Advanced HTML Patterns$q$,$q$Portfolio skeleton$q$,10,$q$Build a simple portfolio layout with structured sections.$q$,$q$Create a one-page portfolio with about, work, skills, and contact content.$q$,$q$qz0aGYrrlhU$q$),
($q$html-pro-brand-landing-page$q$,$q$html-pro-lab$q$,$q$Pro HTML Lab$q$,$q$Pro brand landing page$q$,1,$q$Design a polished landing page for a business or personal brand.$q$,$q$Create a one-page brand landing page with hero, features, testimonials, and contact CTA.$q$,$q$qz0aGYrrlhU$q$),
($q$html-pro-portfolio-showcase$q$,$q$html-pro-lab$q$,$q$Pro HTML Lab$q$,$q$Pro portfolio showcase$q$,2,$q$Turn a basic portfolio into a polished showcase with stronger structure and presentation.$q$,$q$Design a portfolio with a hero section, project cards, and a working contact form.$q$,$q$qz0aGYrrlhU$q$),
($q$html-pro-form-system$q$,$q$html-pro-lab$q$,$q$Pro HTML Lab$q$,$q$Pro form system$q$,3,$q$Build conversion-focused form patterns and richer interaction design.$q$,$q$Create a multi-step booking or lead form with labels, validation, and button hierarchy.$q$,$q$qz0aGYrrlhU$q$),
($q$html-pro-content-blocks$q$,$q$html-pro-lab$q$,$q$Pro HTML Lab$q$,$q$Pro content blocks$q$,4,$q$Use structured sections to present feature sets and offer details.$q$,$q$Build a pricing or feature section with clear callouts and hierarchy.$q$,$q$qz0aGYrrlhU$q$),
($q$html-pro-testimonial-layout$q$,$q$html-pro-lab$q$,$q$Pro HTML Lab$q$,$q$Pro testimonial layout$q$,5,$q$Present trust signals and social proof with carefully structured content.$q$,$q$Create a testimonial section with names, roles, and quotes.$q$,$q$qz0aGYrrlhU$q$),
($q$html-pro-cta-journeys$q$,$q$html-pro-lab$q$,$q$Pro HTML Lab$q$,$q$Pro call-to-action journeys$q$,6,$q$Combine sections to guide a user through a decision path.$q$,$q$Create a product page with a hero, benefits, CTA, and final action block.$q$,$q$qz0aGYrrlhU$q$),
($q$html-pro-accessibility-audit$q$,$q$html-pro-lab$q$,$q$Pro HTML Lab$q$,$q$Pro accessibility audit$q$,7,$q$Review a design against quality, usability, and accessibility standards.$q$,$q$Audit an interface and fix missing labels, contrast issues, and structure problems.$q$,$q$qz0aGYrrlhU$q$),
($q$html-pro-card-grid$q$,$q$html-pro-lab$q$,$q$Pro HTML Lab$q$,$q$Pro card grid$q$,8,$q$Craft reusable content blocks that keep a layout elegant and scannable.$q$,$q$Create a responsive card grid for features, team members, or services.$q$,$q$qz0aGYrrlhU$q$),
($q$html-pro-launch-page$q$,$q$html-pro-lab$q$,$q$Pro HTML Lab$q$,$q$Pro launch page$q$,9,$q$Build a launch-focused web page for a product or service release.$q$,$q$Create a launch page with a strong headline, list of benefits, and a signup section.$q$,$q$qz0aGYrrlhU$q$),
($q$html-pro-case-study$q$,$q$html-pro-lab$q$,$q$Pro HTML Lab$q$,$q$Pro case study page$q$,10,$q$Package results into a persuasive, structured case study.$q$,$q$Design a case study page with challenge, process, results, and proof.$q$,$q$qz0aGYrrlhU$q$)
on conflict (slug) do nothing;

insert into public.lesson_answer_keys (lesson_slug, answer_keys) values
($q$html-introduction-websites$q$,array[1,1]),
($q$html-documents-and-structure$q$,array[1,1]),
($q$html-tags-elements-attributes$q$,array[2,0]),
($q$html-headings-and-paragraphs$q$,array[0,2]),
($q$html-text-formatting$q$,array[0,0]),
($q$html-links$q$,array[0,1]),
($q$html-internal-navigation$q$,array[0,1]),
($q$html-images$q$,array[0,2]),
($q$html-image-captions-and-figures$q$,array[1,0]),
($q$html-lists$q$,array[2,2]),
($q$html-tables-introduction$q$,array[0,0]),
($q$html-advanced-tables$q$,array[0,1]),
($q$html-table-accessibility$q$,array[0,2]),
($q$html-div-and-span$q$,array[0,0]),
($q$html-comments$q$,array[1,2]),
($q$html-forms-introduction$q$,array[0,2]),
($q$html-input-types$q$,array[1,2]),
($q$html-labels-and-form-accessibility$q$,array[2,1]),
($q$html-radio-and-checkboxes$q$,array[2,0]),
($q$html-select-textarea-buttons$q$,array[2,1]),
($q$html-fieldsets-and-legends$q$,array[0,2]),
($q$html-form-validation$q$,array[1,2]),
($q$html-form-layouts$q$,array[0,2]),
($q$html-semantics-introduction$q$,array[2,2]),
($q$html-articles-sections-asides$q$,array[1,2]),
($q$html-header-footer-nav$q$,array[2,2]),
($q$html-main-and-figure$q$,array[2,2]),
($q$html-semantic-landmarks$q$,array[0,0]),
($q$html-syntax-best-practices$q$,array[1,1]),
($q$html-embedded-media$q$,array[0,1]),
($q$html-meta-tags$q$,array[2,2]),
($q$html-aria-and-accessibility$q$,array[1,1]),
($q$html-anchors-and-bookmarks$q$,array[2,2]),
($q$html-inline-vs-block$q$,array[1,0]),
($q$html-attribute-practice$q$,array[0,2]),
($q$html-structure-checklist$q$,array[1,1]),
($q$html-quote-cite-code$q$,array[1,0]),
($q$html-time-and-address$q$,array[1,2]),
($q$html-typography-patterns$q$,array[2,0]),
($q$html-portfolio-skeleton$q$,array[0,2]),
($q$html-pro-brand-landing-page$q$,array[0,0]),
($q$html-pro-portfolio-showcase$q$,array[0,0]),
($q$html-pro-form-system$q$,array[0,1]),
($q$html-pro-content-blocks$q$,array[1,1]),
($q$html-pro-testimonial-layout$q$,array[1,0]),
($q$html-pro-cta-journeys$q$,array[1,0]),
($q$html-pro-accessibility-audit$q$,array[2,2]),
($q$html-pro-card-grid$q$,array[1,2]),
($q$html-pro-launch-page$q$,array[2,1]),
($q$html-pro-case-study$q$,array[1,0])
on conflict (lesson_slug) do nothing;

-- CMS articles (public can read published only; writes happen via the server with the service role).
create table if not exists public.cms_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{0,80}$'),
  title text not null, description text not null, content_md text not null,
  author text not null default 'TECHS WEB DEV SCHOOL', category text not null default 'general',
  tags text[] not null default '{}', featured_image_url text, seo_title text, seo_description text,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.cms_articles enable row level security;
drop policy if exists "Published articles are public" on public.cms_articles;
create policy "Published articles are public" on public.cms_articles for select to anon, authenticated using (status = 'published');
create index if not exists cms_articles_status_pub_idx on public.cms_articles (status, published_at desc);
create index if not exists cms_articles_category_idx on public.cms_articles (category);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  message text not null check (char_length(message) <= 300),
  active boolean not null default true, created_at timestamptz not null default now()
);
alter table public.announcements enable row level security;
drop policy if exists "Active announcements are public" on public.announcements;
create policy "Active announcements are public" on public.announcements for select to anon, authenticated using (active);

create table if not exists public.lesson_video_overrides (
  lesson_slug text primary key references public.lesson_catalog(slug) on delete cascade,
  video_id text not null check (video_id ~ '^[A-Za-z0-9_-]{11}$'),
  video_title text, video_channel text, updated_at timestamptz not null default now()
);
alter table public.lesson_video_overrides enable row level security;
drop policy if exists "Video overrides are public" on public.lesson_video_overrides;
create policy "Video overrides are public" on public.lesson_video_overrides for select to anon, authenticated using (true);

-- XP / streak source of truth. One XP award per (user, kind, ref): repeating a lesson cannot farm XP.
-- Day boundaries use a single policy timezone: Africa/Nairobi.
create table if not exists public.activity_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  activity_date date not null, kind text not null, ref text not null,
  xp integer not null check (xp >= 0), created_at timestamptz not null default now(),
  unique (user_id, kind, ref)
);
alter table public.activity_log enable row level security;
drop policy if exists "Activity is visible to its owner" on public.activity_log;
create policy "Activity is visible to its owner" on public.activity_log for select to authenticated using ((select auth.uid()) = user_id);
create index if not exists activity_log_user_date_idx on public.activity_log (user_id, activity_date);

create or replace function public.log_lesson_completion() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.completed and (tg_op = 'INSERT' or not old.completed) then
    insert into public.activity_log (user_id, activity_date, kind, ref, xp)
    values (new.user_id, (coalesce(new.completed_at, now()) at time zone 'Africa/Nairobi')::date, 'lesson', new.lesson_slug, 100)
    on conflict (user_id, kind, ref) do nothing;
  end if;
  return new;
end; $$;
drop trigger if exists lesson_progress_activity on public.lesson_progress;
create trigger lesson_progress_activity after insert or update on public.lesson_progress for each row execute function public.log_lesson_completion();

-- Backfill from existing completed lessons (no data is altered).
insert into public.activity_log (user_id, activity_date, kind, ref, xp)
select user_id, (coalesce(completed_at, now()) at time zone 'Africa/Nairobi')::date, 'lesson', lesson_slug, 100
from public.lesson_progress where completed on conflict (user_id, kind, ref) do nothing;

create or replace function public.my_dashboard() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  today date := (now() at time zone 'Africa/Nairobi')::date;
  v_xp integer; v_longest integer; v_current integer;
begin
  if uid is null then raise exception 'Sign in to view your dashboard'; end if;
  select coalesce(sum(xp), 0) into v_xp from public.activity_log where user_id = uid;
  with d as (select distinct activity_date as dte from public.activity_log where user_id = uid),
       g as (select dte, dte - (row_number() over (order by dte))::integer as grp from d),
       islands as (select max(dte) as e, count(*)::integer as n from g group by grp)
  select coalesce(max(n), 0), coalesce(max(n) filter (where e >= today - 1), 0) into v_longest, v_current from islands;
  return jsonb_build_object(
    'xp', v_xp, 'level', v_xp / 500 + 1, 'xp_into_level', v_xp % 500, 'xp_per_level', 500,
    'streak_current', v_current, 'streak_longest', v_longest, 'timezone', 'Africa/Nairobi',
    'lessons_completed', (select count(*) from public.lesson_progress where user_id = uid and completed),
    'average_best_score', (select coalesce(round(avg(best_score)), 0) from public.lesson_progress where user_id = uid and attempts > 0),
    'certificates', (select count(*) from public.certificates where user_id = uid and revoked_at is null),
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('date', dte, 'count', c) order by dte), '[]'::jsonb)
              from (select activity_date as dte, count(*) as c from public.activity_log where user_id = uid and activity_date > today - 84 group by activity_date) x),
    'courses', (select coalesce(jsonb_agg(jsonb_build_object('slug', course_slug, 'title', course_title, 'completed', done, 'total', total) order by course_title), '[]'::jsonb)
                from (select lc.course_slug, max(lc.course_title) as course_title, count(*)::integer as total, count(lp.lesson_slug)::integer as done
                      from public.lesson_catalog lc left join public.lesson_progress lp on lp.lesson_slug = lc.slug and lp.user_id = uid and lp.completed
                      group by lc.course_slug) c)
  );
end; $$;
revoke all on function public.my_dashboard() from public, anon;
grant execute on function public.my_dashboard() to authenticated;


-- ============ migrations/20261121_css_js_courses.sql ============
-- Migration 3: CSS Essentials and JavaScript Essentials courses (45 lessons).
-- ADDITIVE ONLY. Run after schema.sql and the earlier migrations. Safe to re-run.
-- Answer keys are the position of the correct option in the order served by curriculum.js (generated by tools/build.js).

insert into public.lesson_catalog (slug, course_slug, course_title, title, sort_order, description, task, video_id) values
($q$css-introduction$q$,$q$css-essentials$q$,$q$CSS Essentials$q$,$q$Introduction to CSS$q$,1,$q$Connect a stylesheet and style your first elements with rules.$q$,$q$Link a styles.css file to your page and style the body, headings and links.$q$,$q$qz0aGYrrlhU$q$),
($q$css-selectors-specificity$q$,$q$css-essentials$q$,$q$CSS Essentials$q$,$q$Selectors and specificity$q$,2,$q$Target elements with type, class, id, attribute and combinator selectors.$q$,$q$Style a card list using a class selector, a descendant selector and a :hover state.$q$,$q$qz0aGYrrlhU$q$),
($q$css-box-model$q$,$q$css-essentials$q$,$q$CSS Essentials$q$,$q$The box model$q$,3,$q$Understand content, padding, border and margin, and size boxes with confidence.$q$,$q$Build a card with padding, a border and margin, then switch box-sizing and compare.$q$,$q$qz0aGYrrlhU$q$),
($q$css-colors-typography$q$,$q$css-essentials$q$,$q$CSS Essentials$q$,$q$Colour and typography$q$,4,$q$Choose readable colours, web fonts and comfortable text settings.$q$,$q$Style an article with a readable font size, line height, line length and accessible colours.$q$,$q$qz0aGYrrlhU$q$),
($q$css-flexbox$q$,$q$css-essentials$q$,$q$CSS Essentials$q$,$q$Flexbox layout$q$,5,$q$Lay out rows and columns with flex containers and items.$q$,$q$Build a responsive navigation bar and a row of cards with flexbox.$q$,$q$qz0aGYrrlhU$q$),
($q$css-grid$q$,$q$css-essentials$q$,$q$CSS Essentials$q$,$q$CSS Grid layout$q$,6,$q$Build two-dimensional layouts with rows, columns and areas.$q$,$q$Create a responsive card grid that adapts without media queries.$q$,$q$qz0aGYrrlhU$q$),
($q$css-responsive-design$q$,$q$css-essentials$q$,$q$CSS Essentials$q$,$q$Responsive design$q$,7,$q$Make pages work on every screen with fluid layouts and media queries.$q$,$q$Make a two-column layout collapse to one column on phones.$q$,$q$qz0aGYrrlhU$q$),
($q$css-variables-theming$q$,$q$css-essentials$q$,$q$CSS Essentials$q$,$q$Variables and theming$q$,8,$q$Use custom properties to build a theme and a dark mode switch.$q$,$q$Define a colour palette with variables and add a prefers-color-scheme dark mode.$q$,$q$qz0aGYrrlhU$q$),
($q$css-transitions-animations$q$,$q$css-essentials$q$,$q$CSS Essentials$q$,$q$Transitions and animation$q$,9,$q$Add smooth motion with transitions, transforms and keyframes, accessibly.$q$,$q$Animate a button hover and a bouncing element, and respect reduced motion.$q$,$q$qz0aGYrrlhU$q$),
($q$css-positioning-layers$q$,$q$css-essentials$q$,$q$CSS Essentials$q$,$q$Positioning and layers$q$,10,$q$Use position, z-index and sticky headers without breaking layouts.$q$,$q$Build a sticky header and a badge positioned over the corner of a card.$q$,$q$qz0aGYrrlhU$q$),
($q$css-capstone-landing-page$q$,$q$css-essentials$q$,$q$CSS Essentials$q$,$q$Capstone: style a landing page$q$,11,$q$Combine layout, type, colour and responsiveness into one polished page.$q$,$q$Style the HTML landing page you built earlier: hero, feature grid, call to action and footer, mobile-first.$q$,$q$qz0aGYrrlhU$q$),
($q$js-introduction-console$q$,$q$javascript-essentials$q$,$q$JavaScript Essentials$q$,$q$Introduction to JavaScript$q$,1,$q$Run your first script and use the browser console.$q$,$q$Add a script to your page that logs a greeting and changes the page title.$q$,$q$qz0aGYrrlhU$q$),
($q$js-variables-types$q$,$q$javascript-essentials$q$,$q$JavaScript Essentials$q$,$q$Variables and data types$q$,2,$q$Store values with const and let and meet strings, numbers, booleans and more.$q$,$q$Create variables for your name, age and enrolled status and print them in a sentence.$q$,$q$qz0aGYrrlhU$q$),
($q$js-operators-conditions$q$,$q$javascript-essentials$q$,$q$JavaScript Essentials$q$,$q$Operators and conditions$q$,3,$q$Make decisions with comparisons, logical operators and if statements.$q$,$q$Write a grade checker that prints a message based on a score.$q$,$q$qz0aGYrrlhU$q$),
($q$js-functions$q$,$q$javascript-essentials$q$,$q$JavaScript Essentials$q$,$q$Functions$q$,4,$q$Package reusable logic with parameters, return values and arrow functions.$q$,$q$Write functions that calculate a total with VAT and format a price in KES.$q$,$q$qz0aGYrrlhU$q$),
($q$js-arrays-objects$q$,$q$javascript-essentials$q$,$q$JavaScript Essentials$q$,$q$Arrays and objects$q$,5,$q$Organise data with lists and key-value records.$q$,$q$Model three students as objects in an array and print each name and score.$q$,$q$qz0aGYrrlhU$q$),
($q$js-loops-array-methods$q$,$q$javascript-essentials$q$,$q$JavaScript Essentials$q$,$q$Loops and array methods$q$,6,$q$Process lists with for...of, map, filter and reduce.$q$,$q$From a list of prices, find those over 500, apply a discount and compute the total.$q$,$q$qz0aGYrrlhU$q$),
($q$js-dom-manipulation$q$,$q$javascript-essentials$q$,$q$JavaScript Essentials$q$,$q$The DOM$q$,7,$q$Select, create and change page elements from JavaScript.$q$,$q$Build a list that adds a new item to the page from a text box.$q$,$q$qz0aGYrrlhU$q$),
($q$js-events-forms$q$,$q$javascript-essentials$q$,$q$JavaScript Essentials$q$,$q$Events and forms$q$,8,$q$React to clicks and typing and handle form submissions.$q$,$q$Handle a form submit, validate the value and show a status message.$q$,$q$qz0aGYrrlhU$q$),
($q$js-fetch-async$q$,$q$javascript-essentials$q$,$q$JavaScript Essentials$q$,$q$Fetch, promises and async/await$q$,9,$q$Load data from an API without freezing the page.$q$,$q$Fetch a JSON list from a public API and render it, with loading and error states.$q$,$q$qz0aGYrrlhU$q$),
($q$js-storage-state$q$,$q$javascript-essentials$q$,$q$JavaScript Essentials$q$,$q$Storage and state$q$,10,$q$Remember user data with localStorage and keep UI in sync with state.$q$,$q$Build a to-do list that survives a page refresh.$q$,$q$qz0aGYrrlhU$q$),
($q$js-capstone-interactive-app$q$,$q$javascript-essentials$q$,$q$JavaScript Essentials$q$,$q$Capstone: build an interactive app$q$,11,$q$Combine the DOM, events, state, storage and fetch into a working mini app.$q$,$q$Build a task tracker with add, complete and delete actions that is saved in localStorage.$q$,$q$qz0aGYrrlhU$q$),
($q$sec-security-mindset$q$,$q$cybersecurity-fundamentals$q$,$q$Cybersecurity and Ethical Hacking Fundamentals$q$,$q$The security mindset and the CIA triad$q$,1,$q$Learn how defenders think: confidentiality, integrity and availability.$q$,$q$List the assets on your phone and note which of C, I or A matters most for each.$q$,$q$qz0aGYrrlhU$q$),
($q$sec-passwords-authentication$q$,$q$cybersecurity-fundamentals$q$,$q$Cybersecurity and Ethical Hacking Fundamentals$q$,$q$Passwords, hashing and multi-factor authentication$q$,2,$q$See why long unique passwords, hashing and MFA protect accounts.$q$,$q$Estimate the strength of three passwords and decide which should be replaced.$q$,$q$qz0aGYrrlhU$q$),
($q$sec-network-basics$q$,$q$cybersecurity-fundamentals$q$,$q$Cybersecurity and Ethical Hacking Fundamentals$q$,$q$Networks, IP addresses and ports$q$,3,$q$Understand how data travels: IP, DNS, TCP, ports and firewalls.$q$,$q$Name which ports a web server and an email server would listen on.$q$,$q$qz0aGYrrlhU$q$),
($q$sec-web-attacks-xss$q$,$q$cybersecurity-fundamentals$q$,$q$Cybersecurity and Ethical Hacking Fundamentals$q$,$q$Web security: XSS and safe output$q$,4,$q$See how cross-site scripting happens and how escaping prevents it.$q$,$q$Escape a user comment so a script tag is shown as text, not run.$q$,$q$qz0aGYrrlhU$q$),
($q$sec-injection-input-validation$q$,$q$cybersecurity-fundamentals$q$,$q$Cybersecurity and Ethical Hacking Fundamentals$q$,$q$Injection and input validation$q$,5,$q$Understand injection flaws and the habit of parameterised queries.$q$,$q$Write a validator that accepts only a safe username format.$q$,$q$qz0aGYrrlhU$q$),
($q$sec-encryption-https$q$,$q$cybersecurity-fundamentals$q$,$q$Cybersecurity and Ethical Hacking Fundamentals$q$,$q$Encryption, hashing and HTTPS$q$,6,$q$Tell encoding, hashing and encryption apart and see how HTTPS works.$q$,$q$Hash a string in the browser and explain why it cannot be reversed.$q$,$q$qz0aGYrrlhU$q$),
($q$sec-social-engineering-phishing$q$,$q$cybersecurity-fundamentals$q$,$q$Cybersecurity and Ethical Hacking Fundamentals$q$,$q$Social engineering and phishing$q$,7,$q$Spot phishing, scams and pressure tactics.$q$,$q$Review three messages and flag the red flags in each.$q$,$q$qz0aGYrrlhU$q$),
($q$sec-ethical-hacking-law-scope$q$,$q$cybersecurity-fundamentals$q$,$q$Cybersecurity and Ethical Hacking Fundamentals$q$,$q$Ethical hacking: law, scope and permission$q$,8,$q$Learn the rules that separate ethical hackers from criminals.$q$,$q$Write a one-paragraph scope statement for a mock security test of your own website.$q$,$q$qz0aGYrrlhU$q$),
($q$sec-recon-vulnerability-scanning$q$,$q$cybersecurity-fundamentals$q$,$q$Cybersecurity and Ethical Hacking Fundamentals$q$,$q$Reconnaissance and vulnerability assessment$q$,9,$q$Understand the stages of a security assessment and what scanners can and cannot do.$q$,$q$Draw the five stages of an assessment and match a safe tool to each.$q$,$q$qz0aGYrrlhU$q$),
($q$sec-owasp-top-10$q$,$q$cybersecurity-fundamentals$q$,$q$Cybersecurity and Ethical Hacking Fundamentals$q$,$q$The OWASP Top 10 and secure coding$q$,10,$q$Tour the most common web risks and the habits that prevent them.$q$,$q$Pick three OWASP categories and write one prevention habit for each.$q$,$q$qz0aGYrrlhU$q$),
($q$sec-capstone-defence-plan$q$,$q$cybersecurity-fundamentals$q$,$q$Cybersecurity and Ethical Hacking Fundamentals$q$,$q$Capstone: build a personal security plan$q$,11,$q$Combine everything into a practical defence plan and a small checker tool.$q$,$q$Create a security checklist for your own accounts and score yourself.$q$,$q$qz0aGYrrlhU$q$),
($q$adv-js-closures-scope$q$,$q$advanced-javascript$q$,$q$Advanced JavaScript$q$,$q$Scope and closures$q$,1,$q$Understand lexical scope and use closures to keep private state.$q$,$q$Build a counter factory whose count cannot be changed from outside.$q$,$q$qz0aGYrrlhU$q$),
($q$adv-js-this-prototypes-classes$q$,$q$advanced-javascript$q$,$q$Advanced JavaScript$q$,$q$this, prototypes and classes$q$,2,$q$Learn how objects inherit and what this really points to.$q$,$q$Create a class with a method and a subclass that extends it.$q$,$q$qz0aGYrrlhU$q$),
($q$adv-js-async-promises$q$,$q$advanced-javascript$q$,$q$Advanced JavaScript$q$,$q$Promises, async/await and the event loop$q$,3,$q$Control asynchronous code and understand the order things run.$q$,$q$Run three requests in parallel with Promise.all and handle one failure.$q$,$q$qz0aGYrrlhU$q$),
($q$adv-js-modules-tooling$q$,$q$advanced-javascript$q$,$q$Advanced JavaScript$q$,$q$Modules and modern tooling$q$,4,$q$Split code into modules and understand bundlers, npm and linting.$q$,$q$Split a small app into two modules with import and export.$q$,$q$qz0aGYrrlhU$q$),
($q$adv-js-error-handling-debugging$q$,$q$advanced-javascript$q$,$q$Advanced JavaScript$q$,$q$Error handling and debugging$q$,5,$q$Handle failure gracefully and debug with the browser tools.$q$,$q$Wrap a risky call in try/catch and create a custom error.$q$,$q$qz0aGYrrlhU$q$),
($q$adv-js-fetch-apis-json$q$,$q$advanced-javascript$q$,$q$Advanced JavaScript$q$,$q$Working with APIs and JSON$q$,6,$q$Fetch, validate and display data from REST APIs safely.$q$,$q$Fetch a list, handle loading and errors, and render it with textContent.$q$,$q$qz0aGYrrlhU$q$),
($q$adv-js-performance-patterns$q$,$q$advanced-javascript$q$,$q$Advanced JavaScript$q$,$q$Performance and clean-code patterns$q$,7,$q$Make pages faster and code easier to maintain.$q$,$q$Debounce a search input and memoise an expensive function.$q$,$q$qz0aGYrrlhU$q$),
($q$sql-intro-select$q$,$q$sql-essentials$q$,$q$SQL Essentials$q$,$q$Introduction to SQL and SELECT$q$,1,$q$Learn what databases are and read data with SELECT.$q$,$q$Write queries to list names and filter the top scores from a students table.$q$,$q$qz0aGYrrlhU$q$),
($q$sql-insert-update-delete$q$,$q$sql-essentials$q$,$q$SQL Essentials$q$,$q$INSERT, UPDATE and DELETE$q$,2,$q$Change data safely with INSERT, UPDATE and DELETE.$q$,$q$Add a student, fix a score and remove a duplicate, always with WHERE.$q$,$q$qz0aGYrrlhU$q$),
($q$sql-filtering-functions$q$,$q$sql-essentials$q$,$q$SQL Essentials$q$,$q$Filtering, patterns and aggregate functions$q$,3,$q$Use AND/OR, LIKE, IN and COUNT, SUM and AVG.$q$,$q$Count students per course and find the average score.$q$,$q$qz0aGYrrlhU$q$),
($q$sql-joins-relationships$q$,$q$sql-essentials$q$,$q$SQL Essentials$q$,$q$Relationships and JOINs$q$,4,$q$Connect tables with primary keys, foreign keys and JOIN.$q$,$q$Join students to courses and list who is enrolled where.$q$,$q$qz0aGYrrlhU$q$),
($q$sql-design-security$q$,$q$sql-essentials$q$,$q$SQL Essentials$q$,$q$Database design and SQL security$q$,5,$q$Design tables well and protect a database from misuse.$q$,$q$Design tables for a small school and list three security rules.$q$,$q$qz0aGYrrlhU$q$)
on conflict (slug) do update set course_slug=excluded.course_slug, course_title=excluded.course_title, title=excluded.title, sort_order=excluded.sort_order, description=excluded.description, task=excluded.task;

insert into public.lesson_answer_keys (lesson_slug, answer_keys) values
($q$css-introduction$q$,array[2,1,0,1]),
($q$css-selectors-specificity$q$,array[2,0,1,2]),
($q$css-box-model$q$,array[2,2,2,0]),
($q$css-colors-typography$q$,array[1,1,1,1]),
($q$css-flexbox$q$,array[0,0,0,0]),
($q$css-grid$q$,array[2,2,0,0]),
($q$css-responsive-design$q$,array[1,1,1,0]),
($q$css-variables-theming$q$,array[1,2,2,0]),
($q$css-transitions-animations$q$,array[2,0,2,2]),
($q$css-positioning-layers$q$,array[0,0,1,0]),
($q$css-capstone-landing-page$q$,array[1,0,2,0]),
($q$js-introduction-console$q$,array[2,2,0,1]),
($q$js-variables-types$q$,array[0,0,1,2]),
($q$js-operators-conditions$q$,array[1,0,0,1]),
($q$js-functions$q$,array[2,0,0,1]),
($q$js-arrays-objects$q$,array[1,2,2,1]),
($q$js-loops-array-methods$q$,array[0,0,2,2]),
($q$js-dom-manipulation$q$,array[0,2,1,0]),
($q$js-events-forms$q$,array[1,0,2,0]),
($q$js-fetch-async$q$,array[1,2,1,1]),
($q$js-storage-state$q$,array[1,1,1,1]),
($q$js-capstone-interactive-app$q$,array[0,2,1,1]),
($q$sec-security-mindset$q$,array[2,0,0,0,0]),
($q$sec-passwords-authentication$q$,array[0,2,1,2,1]),
($q$sec-network-basics$q$,array[0,2,2,1,1]),
($q$sec-web-attacks-xss$q$,array[0,0,1,0,2]),
($q$sec-injection-input-validation$q$,array[0,2,0,2,2]),
($q$sec-encryption-https$q$,array[0,0,1,2,2]),
($q$sec-social-engineering-phishing$q$,array[1,2,0,1,1]),
($q$sec-ethical-hacking-law-scope$q$,array[0,0,1,0,1]),
($q$sec-recon-vulnerability-scanning$q$,array[2,2,1,2,1]),
($q$sec-owasp-top-10$q$,array[1,0,1,2,0]),
($q$sec-capstone-defence-plan$q$,array[0,1,0,2,2]),
($q$adv-js-closures-scope$q$,array[0,2,2,1,0]),
($q$adv-js-this-prototypes-classes$q$,array[0,1,2,1,0]),
($q$adv-js-async-promises$q$,array[2,0,2,2,2]),
($q$adv-js-modules-tooling$q$,array[2,0,0,1,1]),
($q$adv-js-error-handling-debugging$q$,array[2,1,0,2,1]),
($q$adv-js-fetch-apis-json$q$,array[2,2,0,1,2]),
($q$adv-js-performance-patterns$q$,array[2,1,1,2,0]),
($q$sql-intro-select$q$,array[2,2,1,2,1]),
($q$sql-insert-update-delete$q$,array[0,1,1,1,2]),
($q$sql-filtering-functions$q$,array[0,2,0,2,2]),
($q$sql-joins-relationships$q$,array[0,2,0,2,2]),
($q$sql-design-security$q$,array[2,1,2,2,1])
on conflict (lesson_slug) do update set answer_keys=excluded.answer_keys;


-- ============ migrations/20261122_library.sql ============
-- Migration 4: free PDF course library (cybersecurity, ethical hacking, networking, web and more).
-- ADDITIVE ONLY. Run after the earlier migrations. Safe to re-run.
-- Files live in the public storage bucket "library": pdf/<uuid>.pdf, cover/<uuid>.<ext>, avatar/<uuid>.<ext>.
-- Only profiles.is_admin users can upload or delete files. Rows are written only by /api/admin (service role).

create table if not exists public.library_courses (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 160),
  description text not null check (char_length(description) between 10 and 400),
  category text not null check (category ~ '^[a-z0-9-]{2,40}$'),
  level text not null default 'beginner' check (level in ('beginner','intermediate','advanced')),
  uploader_name text not null check (char_length(uploader_name) between 2 and 80),
  uploader_photo_path text check (uploader_photo_path is null or uploader_photo_path ~ '^avatar/[0-9a-f-]{36}\.(jpg|png|webp)$'),
  cover_path text not null check (cover_path ~ '^cover/[0-9a-f-]{36}\.(jpg|png|webp)$'),
  pdf_path text not null check (pdf_path ~ '^pdf/[0-9a-f-]{36}\.pdf$'),
  pdf_bytes bigint check (pdf_bytes is null or pdf_bytes between 1 and 104857600),
  status text not null default 'published' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists library_courses_status_created_idx on public.library_courses (status, created_at desc);

alter table public.library_courses enable row level security;
drop policy if exists "Published library courses are public" on public.library_courses;
create policy "Published library courses are public" on public.library_courses for select to anon, authenticated using (status = 'published');
revoke all on public.library_courses from anon, authenticated;
grant select on public.library_courses to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('library', 'library', true, 104857600, array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read library files" on storage.objects;
create policy "Public can read library files" on storage.objects for select to anon, authenticated using (bucket_id = 'library');
drop policy if exists "Admins can upload library files" on storage.objects;
create policy "Admins can upload library files" on storage.objects for insert to authenticated with check (bucket_id = 'library' and exists (select 1 from public.profiles where id = (select auth.uid()) and is_admin));
drop policy if exists "Admins can delete library files" on storage.objects;
create policy "Admins can delete library files" on storage.objects for delete to authenticated using (bucket_id = 'library' and exists (select 1 from public.profiles where id = (select auth.uid()) and is_admin));


-- ============ migrations/20261123_assessment_blog.sql ============
-- Migration 5: practice grading (per-question marks for everyone) + starter blog articles.
-- ADDITIVE ONLY. Safe to re-run. Run after the earlier migrations.

-- Practice grading: returns the score and which questions were right, never the answer key itself.
-- Guests can check answers; saving progress and certificates still require sign-in (complete_lesson).
create or replace function public.grade_preview(p_lesson_slug text, p_answers jsonb)
returns table(score integer, results boolean[])
language plpgsql stable security definer set search_path = ''
as $$
declare
  expected integer[]; n integer; i integer; ok boolean[] := '{}'; hit integer := 0; picked integer;
begin
  select answer_keys into expected from public.lesson_answer_keys where lesson_slug = p_lesson_slug;
  if expected is null then raise exception 'Lesson assessment not found'; end if;
  n := cardinality(expected);
  if jsonb_typeof(p_answers) <> 'array' or jsonb_array_length(p_answers) <> n then raise exception 'Answer every question before submitting'; end if;
  for i in 1..n loop
    begin picked := (p_answers ->> (i - 1))::integer; exception when others then picked := -1; end;
    ok := ok || (picked = expected[i]);
    if picked = expected[i] then hit := hit + 1; end if;
  end loop;
  return query select round(hit * 100.0 / n)::integer, ok;
end $$;
revoke all on function public.grade_preview(text, jsonb) from public;
grant execute on function public.grade_preview(text, jsonb) to anon, authenticated;

-- Starter articles (original content) so /blog/ is never empty. Edit or unpublish them in the admin Articles tab.
insert into public.cms_articles (slug, title, description, content_md, author, category, tags, status, published_at) values
('how-to-start-learning-web-development', 'How to start learning web development', 'A calm, practical plan for your first 30 days of learning HTML, CSS and JavaScript.',
$md$## Start small, start today

You do not need a powerful computer or paid tools. A browser and a text editor are enough.

## A 30-day plan

- **Week 1:** HTML. Build a page about yourself with headings, lists, links and an image.
- **Week 2:** CSS. Style that page: colours, spacing, then a flexbox layout.
- **Week 3:** JavaScript. Make a button change something on the page.
- **Week 4:** Build one small project and put it online.

## Habits that help

- Code a little every day. Twenty minutes beats a four-hour weekend session.
- Type the code yourself instead of copying it.
- Break things on purpose, then fix them.
- Keep MDN open in a tab. It is the best free reference.

## Keep going

Follow the free courses on TechsWebDev in order, keep your streak alive and celebrate small wins.$md$, 'TECHS WEB DEV SCHOOL', 'web-development', array['beginners','html','css','javascript'], 'published', now()),
('cybersecurity-basics-everyone-should-know', 'Cybersecurity basics everyone should know', 'Six habits that protect your accounts and devices, explained in plain language.',
$md$## Security starts with habits

Most attacks succeed because of weak habits, not clever hacking. These six habits stop the majority of them.

## The six habits

- **Use a password manager** and a unique password for every account.
- **Turn on two-factor authentication** for email, banking and social accounts.
- **Update your devices.** Updates fix known security holes.
- **Think before you click.** Phishing messages create urgency on purpose.
- **Back up what matters** to a second place.
- **Use public Wi-Fi carefully.** Prefer mobile data for sensitive tasks.

## Learning security the right way

Ethical hacking means testing only systems you own or have written permission to test. Practise in legal labs and read the free PDF courses in our library.$md$, 'TECHS WEB DEV SCHOOL', 'cybersecurity', array['security','beginners','safety'], 'published', now()),
('why-semantic-html-matters', 'Why semantic HTML matters', 'Meaningful elements make pages easier to use, easier to find and easier to maintain.',
$md$## Meaning, not just looks

Semantic elements such as header, nav, main, article and footer describe what content is. Browsers, search engines and screen readers all use that meaning.

## Three quick wins

- Use one h1 and keep headings in order.
- Use button for actions and a for navigation.
- Give every image useful alt text and every input a label.

## Test it

Press Tab through your page. If you can reach and use everything with the keyboard, you are on the right track.$md$, 'TECHS WEB DEV SCHOOL', 'web-development', array['html','accessibility'], 'published', now()),
('debugging-like-a-detective', 'Debugging like a detective', 'A repeatable method for finding bugs without panic.',
$md$## Stay calm and be curious

Bugs are normal. The skill is finding them quickly.

## The method

- **Reproduce** the problem and write down the exact steps.
- **Read the error message.** It usually names the file and line.
- **Isolate.** Remove code until the bug disappears, then add it back.
- **Print values** with console.log to check your assumptions.
- **Change one thing at a time** and test again.
- **Explain it aloud.** Talking it through often reveals the mistake.

## After the fix

Write down what caused it. You will recognise the pattern next time.$md$, 'TECHS WEB DEV SCHOOL', 'productivity', array['debugging','javascript'], 'published', now())
on conflict (slug) do nothing;


-- ============ migrations/20261124_site_controls.sql ============
-- Migration 6: admin site controls (settings, notifications, CMS pages, certificate signatures).
-- ADDITIVE ONLY. Safe to re-run. Writes happen only through api/admin.js (service role) or admin-only storage policies.
create table if not exists public.site_settings (
  key text primary key check (key ~ '^[a-z_]{2,30}$'),
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
drop policy if exists "Anyone can read site settings" on public.site_settings;
create policy "Anyone can read site settings" on public.site_settings for select to anon, authenticated using (true);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  body text not null default '' check (char_length(body) <= 600),
  link_url text,
  kind text not null default 'info' check (kind in ('info','success','warning','promo')),
  audience text not null default 'all' check (audience in ('all','guests','members','pro')),
  pinned boolean not null default false,
  active boolean not null default true,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.notifications enable row level security;
drop policy if exists "Anyone can read live notifications" on public.notifications;
create policy "Anyone can read live notifications" on public.notifications for select to anon, authenticated
  using (active and starts_at <= now() and (ends_at is null or ends_at > now()));

create table if not exists public.cms_pages (
  slug text primary key check (slug ~ '^[a-z0-9][a-z0-9-]{0,60}$'),
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '' check (char_length(description) <= 300),
  body_md text not null default '' check (char_length(body_md) <= 60000),
  image_url text,
  published boolean not null default false,
  show_in_footer boolean not null default false,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
alter table public.cms_pages enable row level security;
drop policy if exists "Anyone can read published pages" on public.cms_pages;
create policy "Anyone can read published pages" on public.cms_pages for select to anon, authenticated using (published);

create table if not exists public.signatures (
  id uuid primary key default gen_random_uuid(),
  signer_name text not null check (char_length(signer_name) between 1 and 80),
  signer_title text not null default '' check (char_length(signer_title) <= 80),
  image_path text not null check (image_path ~ '^signature/[0-9a-f-]{36}\.(png|webp)$'),
  active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.signatures enable row level security;
drop policy if exists "Anyone can read active signatures" on public.signatures;
create policy "Anyone can read active signatures" on public.signatures for select to anon, authenticated using (active);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-assets', 'site-assets', true, 2097152, array['image/png','image/webp','image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = 2097152, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "Public can read site assets" on storage.objects;
create policy "Public can read site assets" on storage.objects for select to anon, authenticated using (bucket_id = 'site-assets');
drop policy if exists "Admins can upload site assets" on storage.objects;
create policy "Admins can upload site assets" on storage.objects for insert to authenticated with check (bucket_id = 'site-assets' and exists (select 1 from public.profiles where id = (select auth.uid()) and is_admin));
drop policy if exists "Admins can delete site assets" on storage.objects;
create policy "Admins can delete site assets" on storage.objects for delete to authenticated using (bucket_id = 'site-assets' and exists (select 1 from public.profiles where id = (select auth.uid()) and is_admin));


-- ============ migrations/20261125_account_invites_feedback.sql ============
-- Migration 7: short invite codes, account settings, feedback, safe profile rename. Safe to re-run.

-- 1) Short invite codes (6 characters, no look-alike letters). Old UUID links keep working.
create or replace function public.gen_invite_code()
returns text language plpgsql volatile set search_path = '' as $$
declare alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; code text; i int;
begin
  loop
    code := '';
    for i in 1..6 loop code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1); end loop;
    exit when not exists (select 1 from public.profiles where invite_code = code);
  end loop;
  return code;
end; $$;

alter table public.profiles add column if not exists invite_code text;
update public.profiles set invite_code = public.gen_invite_code() where invite_code is null;
alter table public.profiles alter column invite_code set default public.gen_invite_code();
create unique index if not exists profiles_invite_code_key on public.profiles (invite_code);

create or replace function public.claim_referral_code(p_code text)
returns integer language plpgsql security definer set search_path = '' as $$
declare v_inviter uuid;
begin
  if auth.uid() is null then raise exception 'Sign in to claim an invite'; end if;
  select id into v_inviter from public.profiles where invite_code = upper(btrim(coalesce(p_code, '')));
  if v_inviter is null then raise exception 'This invite link is not valid'; end if;
  return public.claim_referral(v_inviter);
end; $$;
revoke all on function public.claim_referral_code(text) from public, anon;
grant execute on function public.claim_referral_code(text) to authenticated;

-- 2) Rename yourself (profiles cannot be written directly).
create or replace function public.update_my_profile(p_display_name text)
returns text language plpgsql security definer set search_path = '' as $$
declare v_name text := btrim(coalesce(p_display_name, ''));
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if char_length(v_name) < 1 or char_length(v_name) > 60 then raise exception 'Name must be 1 to 60 characters'; end if;
  update public.profiles set display_name = v_name where id = auth.uid();
  return v_name;
end; $$;
revoke all on function public.update_my_profile(text) from public, anon;
grant execute on function public.update_my_profile(text) to authenticated;

-- 3) Per-user settings.
create table if not exists public.user_settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  email_updates boolean not null default true,
  notify_new_courses boolean not null default true,
  notify_streak boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.user_settings enable row level security;
drop policy if exists "Users read own settings" on public.user_settings;
create policy "Users read own settings" on public.user_settings for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Users insert own settings" on public.user_settings;
create policy "Users insert own settings" on public.user_settings for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "Users update own settings" on public.user_settings;
create policy "Users update own settings" on public.user_settings for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant select, insert, update on public.user_settings to authenticated;

-- 4) Feedback and Pro-access requests (submitted through a rate-limited function only).
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  kind text not null default 'feedback' check (kind in ('feedback','bug','idea','pro_request')),
  rating int check (rating between 1 and 5),
  message text not null check (char_length(message) between 3 and 2000),
  status text not null default 'new' check (status in ('new','read','done')),
  created_at timestamptz not null default now()
);
alter table public.feedback enable row level security;
drop policy if exists "Users read own feedback" on public.feedback;
create policy "Users read own feedback" on public.feedback for select to authenticated using (user_id = (select auth.uid()));
grant select on public.feedback to authenticated;

create or replace function public.submit_feedback(p_kind text, p_message text, p_rating int default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_msg text := btrim(coalesce(p_message, ''));
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if p_kind not in ('feedback','bug','idea','pro_request') then raise exception 'Unknown feedback type'; end if;
  if char_length(v_msg) < 3 or char_length(v_msg) > 2000 then raise exception 'Message must be 3 to 2000 characters'; end if;
  if (select count(*) from public.feedback where user_id = auth.uid() and created_at > now() - interval '1 day') >= 5 then
    raise exception 'You have sent several messages today. Please try again tomorrow.';
  end if;
  insert into public.feedback (user_id, kind, rating, message) values (auth.uid(), p_kind, case when p_rating between 1 and 5 then p_rating end, v_msg) returning id into v_id;
  return v_id;
end; $$;
revoke all on function public.submit_feedback(text, text, int) from public, anon;
grant execute on function public.submit_feedback(text, text, int) to authenticated;

notify pgrst, 'reload schema';

notify pgrst, 'reload schema';
