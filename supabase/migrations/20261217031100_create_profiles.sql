create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  unit_preference text not null default 'kg',
  timezone text not null default 'UTC',
  date_of_birth date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_unit_preference_check
    check (unit_preference in ('kg', 'lb')),
  constraint profiles_date_of_birth_check
    check (date_of_birth is null or date_of_birth < current_date)
);

create trigger handle_profiles_updated_at
  before update on public.profiles
  for each row
  execute function extensions.moddatetime(updated_at);

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

insert into public.profiles (id)
select id
from auth.users
on conflict (id) do nothing;

alter table public.profiles enable row level security;

create policy "Profiles are readable by their owner"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Profiles are updatable by their owner"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Supabase grants every privilege on new public tables to anon and authenticated
-- by default, so revoke from both before granting only what the app needs.
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (name, unit_preference, timezone, date_of_birth)
  on table public.profiles
  to authenticated;
