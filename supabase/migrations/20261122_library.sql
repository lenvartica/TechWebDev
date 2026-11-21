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
