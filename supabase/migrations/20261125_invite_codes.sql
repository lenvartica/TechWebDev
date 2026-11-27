-- Short invite codes: every profile gets a 6-character code (e.g. UP5EJT) so invite links look like /i/UP5EJT.
-- Old links (/invite=<user id>) keep working. Run once in Supabase -> SQL Editor.

alter table public.profiles add column if not exists invite_code text;

-- Letters and digits without look-alikes (no 0/O, 1/I/L).
create or replace function public.generate_invite_code()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  code text;
  i int;
begin
  loop
    code := '';
    for i in 1..6 loop
      code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.profiles where invite_code = code);
  end loop;
  return code;
end;
$$;
revoke all on function public.generate_invite_code() from public, anon, authenticated;

-- Give every existing profile a code (one row at a time so codes never collide).
do $$
declare r record;
begin
  for r in select id from public.profiles where invite_code is null loop
    update public.profiles set invite_code = public.generate_invite_code() where id = r.id;
  end loop;
end $$;

create unique index if not exists profiles_invite_code_key on public.profiles (invite_code);
alter table public.profiles alter column invite_code set not null;

-- New accounts get a code automatically.
create or replace function public.set_invite_code()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.invite_code is null then new.invite_code := public.generate_invite_code(); end if;
  return new;
end;
$$;
revoke all on function public.set_invite_code() from public, anon, authenticated;

drop trigger if exists profiles_set_invite_code on public.profiles;
create trigger profiles_set_invite_code before insert on public.profiles
for each row execute procedure public.set_invite_code();

-- Public lookup used by the /i/<code> page: returns only the inviter's id (already what /invite=<id> links contain).
create or replace function public.resolve_invite_code(p_code text)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select id from public.profiles where invite_code = upper(btrim(p_code)) limit 1;
$$;
revoke all on function public.resolve_invite_code(text) from public;
grant execute on function public.resolve_invite_code(text) to anon, authenticated;
-- Browsers cannot edit profiles (update is revoked), so nobody can change or claim another user's code.
