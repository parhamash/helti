create table public.routines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint routines_name_not_blank check (btrim(name) <> '')
);

create index routines_user_id_idx
  on public.routines (user_id);

create trigger handle_routines_updated_at
  before update on public.routines
  for each row
  execute function extensions.moddatetime(updated_at);

create table public.routine_exercises (
  id uuid primary key default gen_random_uuid(),
  routine_id uuid not null references public.routines(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id) on delete restrict,
  position integer not null,
  superset_group integer,
  target_sets smallint,
  target_reps_min smallint,
  target_reps_max smallint,
  target_rest_sec integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint routine_exercises_position_check check (position >= 1),
  constraint routine_exercises_superset_group_check
    check (superset_group is null or superset_group >= 1),
  constraint routine_exercises_target_sets_check
    check (target_sets is null or target_sets >= 1),
  constraint routine_exercises_target_reps_min_check
    check (target_reps_min is null or target_reps_min >= 1),
  constraint routine_exercises_target_reps_max_check
    check (target_reps_max is null or target_reps_max >= 1),
  constraint routine_exercises_target_reps_range_check
    check (
      target_reps_min is null
      or target_reps_max is null
      or target_reps_max >= target_reps_min
    ),
  constraint routine_exercises_target_rest_check
    check (target_rest_sec is null or target_rest_sec >= 0),
  constraint routine_exercises_routine_position_unique
    unique (routine_id, position)
    deferrable initially deferred
);

create index routine_exercises_exercise_id_idx
  on public.routine_exercises (exercise_id);

create trigger handle_routine_exercises_updated_at
  before update on public.routine_exercises
  for each row
  execute function extensions.moddatetime(updated_at);

create function public.reject_archived_exercise_link()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  exercise_archived_at timestamptz;
begin
  if tg_op = 'INSERT' then
    select archived_at
    into exercise_archived_at
    from public.exercises
    where id = new.exercise_id
    for share;
  elsif new.exercise_id is distinct from old.exercise_id then
    select archived_at
    into exercise_archived_at
    from public.exercises
    where id = new.exercise_id
    for share;
  end if;

  if exercise_archived_at is not null then
    raise exception using
      errcode = '23514',
      message = 'Archived exercises cannot be linked';
  end if;

  return new;
end;
$$;

create trigger reject_archived_routine_exercise
  before insert or update of exercise_id on public.routine_exercises
  for each row
  execute function public.reject_archived_exercise_link();

alter table public.routines enable row level security;
alter table public.routine_exercises enable row level security;

create policy "Users can manage their own routines"
  on public.routines
  for all
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Users can manage exercises in their own routines"
  on public.routine_exercises
  for all
  to authenticated
  using (
    exists (
      select 1
      from public.routines
      where routines.id = routine_exercises.routine_id
        and routines.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.routines
      where routines.id = routine_exercises.routine_id
        and routines.user_id = (select auth.uid())
    )
  );

-- Supabase grants every privilege on new public tables to anon and authenticated
-- by default, so revoke from both before granting only what the app needs.
revoke all on table public.routines, public.routine_exercises from anon, authenticated;
grant select, insert, update, delete on table public.routines to authenticated;
grant select, insert, update, delete on table public.routine_exercises to authenticated;
