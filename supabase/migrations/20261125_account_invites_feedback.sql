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
