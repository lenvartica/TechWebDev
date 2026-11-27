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
