alter table public.routines
  add constraint routines_id_user_id_unique unique (id, user_id);

create table public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  routine_id uuid,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint workouts_end_after_start_check
    check (ended_at is null or ended_at >= started_at),
  constraint workouts_id_user_id_unique unique (id, user_id),
  constraint workouts_routine_owner_fkey
    foreign key (routine_id, user_id)
    references public.routines (id, user_id)
    on delete set null (routine_id)
);

create index workouts_user_started_at_idx
  on public.workouts (user_id, started_at desc);

create index workouts_routine_id_idx
  on public.workouts (routine_id);

create trigger handle_workouts_updated_at
  before update on public.workouts
  for each row
  execute function extensions.moddatetime(updated_at);

create table public.workout_exercises (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid not null,
  user_id uuid not null default auth.uid(),
  exercise_id uuid not null references public.exercises(id) on delete restrict,
  position integer not null,
  superset_group integer,
  target_rest_sec integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint workout_exercises_position_check check (position >= 1),
  constraint workout_exercises_superset_group_check
    check (superset_group is null or superset_group >= 1),
  constraint workout_exercises_target_rest_check
    check (target_rest_sec is null or target_rest_sec >= 0),
  constraint workout_exercises_workout_position_unique
    unique (workout_id, position)
    deferrable initially deferred,
  constraint workout_exercises_id_user_id_unique unique (id, user_id),
  constraint workout_exercises_workout_owner_fkey
    foreign key (workout_id, user_id)
    references public.workouts (id, user_id)
    on delete cascade
);

create index workout_exercises_user_id_idx
  on public.workout_exercises (user_id);

create index workout_exercises_exercise_id_idx
  on public.workout_exercises (exercise_id);

create trigger handle_workout_exercises_updated_at
  before update on public.workout_exercises
  for each row
  execute function extensions.moddatetime(updated_at);

create trigger reject_archived_workout_exercise
  before insert or update of exercise_id on public.workout_exercises
  for each row
  execute function public.reject_archived_exercise_link();

alter table public.workouts enable row level security;
alter table public.workout_exercises enable row level security;

create policy "Users can manage their own workouts"
  on public.workouts
  for all
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Users can manage exercises in their own workouts"
  on public.workout_exercises
  for all
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Supabase grants every privilege on new public tables to anon and authenticated
-- by default, so revoke from both before granting only what the app needs.
revoke all on table public.workouts, public.workout_exercises from anon, authenticated;
grant select, insert, update, delete on table public.workouts to authenticated;
grant select, insert, update, delete on table public.workout_exercises to authenticated;
