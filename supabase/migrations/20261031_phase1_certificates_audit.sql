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
