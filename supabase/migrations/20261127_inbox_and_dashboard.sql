-- Migration 7: Personal user inbox notifications, read receipts, bookmarks & profile bio.
-- ADDITIVE ONLY. Safe to re-run.

alter table public.notifications
  add column if not exists recipient_id uuid references auth.users(id) on delete cascade;

alter table public.notifications
  drop constraint if exists notifications_audience_check;

alter table public.notifications
  add constraint notifications_audience_check
  check (audience in ('all', 'guests', 'members', 'pro', 'user'));

create index if not exists idx_notifications_recipient on public.notifications (recipient_id, created_at desc);

drop policy if exists "Anyone can read live notifications" on public.notifications;
create policy "Anyone can read live broadcast notifications"
  on public.notifications for select to anon
  using (recipient_id is null and active and starts_at <= now() and (ends_at is null or ends_at > now()));

drop policy if exists "Authenticated can read broadcast and own inbox notifications" on public.notifications;
create policy "Authenticated can read broadcast and own inbox notifications"
  on public.notifications for select to authenticated
  using (
    active and starts_at <= now() and (ends_at is null or ends_at > now())
    and (recipient_id is null or recipient_id = (select auth.uid()))
  );

create table if not exists public.notification_reads (
  user_id uuid not null references auth.users(id) on delete cascade,
  notification_id uuid not null references public.notifications(id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (user_id, notification_id)
);

alter table public.notification_reads enable row level security;
drop policy if exists "Users manage own notification reads" on public.notification_reads;
create policy "Users manage own notification reads"
  on public.notification_reads for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create table if not exists public.user_bookmarks (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_type text not null check (item_type in ('lesson', 'snippet', 'challenge')),
  item_slug text not null check (char_length(item_slug) between 1 and 120),
  note text not null default '' check (char_length(note) <= 2000),
  created_at timestamptz not null default now(),
  primary key (user_id, item_type, item_slug)
);

alter table public.user_bookmarks enable row level security;
drop policy if exists "Users manage own bookmarks" on public.user_bookmarks;
create policy "Users manage own bookmarks"
  on public.user_bookmarks for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
