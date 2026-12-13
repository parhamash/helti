create extension if not exists moddatetime schema extensions;

create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint exercises_name_not_blank check (btrim(name) <> '')
);

create unique index exercises_name_lower_unique_idx
  on public.exercises (lower(name));

alter table public.exercises enable row level security;

create policy "Exercises are readable by authenticated users"
  on public.exercises
  for select
  to authenticated
  using (true);

create trigger handle_exercises_updated_at
  before update on public.exercises
  for each row
  execute function extensions.moddatetime(updated_at);
