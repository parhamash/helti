create table public.muscles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  region text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint muscles_name_not_blank check (btrim(name) <> ''),
  constraint muscles_region_check
    check (region in ('chest', 'back', 'shoulders', 'arms', 'core', 'legs'))
);

create unique index muscles_name_lower_unique_idx
  on public.muscles (lower(name));

create trigger handle_muscles_updated_at
  before update on public.muscles
  for each row
  execute function extensions.moddatetime(updated_at);

alter table public.muscles enable row level security;

create policy "Muscles are readable by authenticated users"
  on public.muscles
  for select
  to authenticated
  using (true);

create table public.exercise_muscles (
  exercise_id uuid not null references public.exercises(id) on delete cascade,
  muscle_id uuid not null references public.muscles(id) on delete restrict,
  role text not null,
  constraint exercise_muscles_pkey primary key (exercise_id, muscle_id),
  constraint exercise_muscles_role_check check (role in ('primary', 'secondary'))
);

create index exercise_muscles_muscle_id_idx
  on public.exercise_muscles (muscle_id);

alter table public.exercise_muscles enable row level security;

create policy "Exercise muscles are readable by authenticated users"
  on public.exercise_muscles
  for select
  to authenticated
  using (true);

insert into public.muscles (name, region)
values
  ('Chest', 'chest'),
  ('Lats', 'back'),
  ('Upper back', 'back'),
  ('Traps', 'back'),
  ('Lower back', 'back'),
  ('Front delts', 'shoulders'),
  ('Side delts', 'shoulders'),
  ('Rear delts', 'shoulders'),
  ('Biceps', 'arms'),
  ('Triceps', 'arms'),
  ('Forearms', 'arms'),
  ('Abs', 'core'),
  ('Obliques', 'core'),
  ('Quads', 'legs'),
  ('Hamstrings', 'legs'),
  ('Glutes', 'legs'),
  ('Calves', 'legs'),
  ('Adductors', 'legs');
