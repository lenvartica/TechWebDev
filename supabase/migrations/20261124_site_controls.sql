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
