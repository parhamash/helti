create table public.sets (
  id uuid primary key default gen_random_uuid(),
  workout_exercise_id uuid not null,
  user_id uuid not null default auth.uid(),
  set_number smallint not null,
  set_type text not null default 'working',
  reps smallint,
  weight_kg numeric(6, 2),
  duration_sec integer,
  distance_m numeric(9, 2),
  rpe numeric(3, 1),
  rest_after_sec integer,
  rest_type text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sets_number_check check (set_number >= 1),
  constraint sets_type_check
    check (set_type in ('warmup', 'working', 'drop', 'failure')),
  constraint sets_reps_check check (reps is null or reps >= 0),
  constraint sets_weight_check check (weight_kg is null or weight_kg >= 0),
  constraint sets_duration_check check (duration_sec is null or duration_sec >= 0),
  constraint sets_distance_check check (distance_m is null or distance_m >= 0),
  constraint sets_rpe_check check (rpe is null or rpe between 1 and 10),
  constraint sets_rest_after_check check (rest_after_sec is null or rest_after_sec >= 0),
  constraint sets_rest_type_check
    check (rest_type is null or rest_type in ('passive', 'active', 'rest_pause')),
  constraint sets_requires_measurement_check
    check (reps is not null or duration_sec is not null or distance_m is not null),
  constraint sets_workout_exercise_number_unique
    unique (workout_exercise_id, set_number)
    deferrable initially deferred,
  constraint sets_workout_exercise_owner_fkey
    foreign key (workout_exercise_id, user_id)
    references public.workout_exercises (id, user_id)
    on delete cascade
);

create index sets_user_workout_exercise_idx
  on public.sets (user_id, workout_exercise_id);

create trigger handle_sets_updated_at
  before update on public.sets
  for each row
  execute function extensions.moddatetime(updated_at);

alter table public.sets enable row level security;

create policy "Users can manage their own sets"
  on public.sets
  for all
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Supabase grants every privilege on new public tables to anon and authenticated
-- by default, so revoke from both before granting only what the app needs.
revoke all on table public.sets from anon, authenticated;
grant select, insert, update, delete on table public.sets to authenticated;
