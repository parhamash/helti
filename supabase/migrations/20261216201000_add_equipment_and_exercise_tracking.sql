create table public.equipment (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint equipment_name_not_blank check (btrim(name) <> '')
);

create unique index equipment_name_lower_unique_idx
  on public.equipment (lower(name));

alter table public.equipment enable row level security;

create policy "Equipment is readable by authenticated users"
  on public.equipment
  for select
  to authenticated
  using (true);

create trigger handle_equipment_updated_at
  before update on public.equipment
  for each row
  execute function extensions.moddatetime(updated_at);

alter table public.exercises
  add column equipment_id uuid references public.equipment(id) on delete restrict,
  add column tracking_type text not null default 'reps_weight',
  add column load_type text not null default 'external',
  add column implement_count smallint not null default 1,
  add column is_unilateral boolean not null default false,
  add column archived_at timestamptz,
  add constraint exercises_tracking_type_check
    check (tracking_type in ('reps_weight', 'duration', 'distance_duration')),
  add constraint exercises_load_type_check
    check (load_type in ('external', 'bodyweight', 'assisted')),
  add constraint exercises_implement_count_check
    check (implement_count between 1 and 2);
