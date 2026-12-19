begin;

select plan(29);

select has_table('public', 'workouts', 'workouts table exists');
select has_table('public', 'workout_exercises', 'workout exercise links exist');
select has_column('public', 'workout_exercises', 'user_id', 'workout exercises carry their owner');

insert into auth.users (id, aud, role, email, encrypted_password)
values
  (
    '00000000-0000-0000-0000-000000000050',
    'authenticated',
    'authenticated',
    'workout-test-one@example.invalid',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000051',
    'authenticated',
    'authenticated',
    'workout-test-two@example.invalid',
    ''
  );

insert into public.exercises (id, name)
values
  ('00000000-0000-0000-0000-000000000052', 'Workout test exercise one'),
  ('00000000-0000-0000-0000-000000000053', 'Workout test archived exercise'),
  ('00000000-0000-0000-0000-000000000054', 'Workout test existing history');

insert into public.routines (id, user_id, name)
values
  (
    '00000000-0000-0000-0000-000000000055',
    '00000000-0000-0000-0000-000000000050',
    'Workout owner routine'
  ),
  (
    '00000000-0000-0000-0000-000000000056',
    '00000000-0000-0000-0000-000000000051',
    'Other user routine'
  ),
  (
    '00000000-0000-0000-0000-000000000057',
    '00000000-0000-0000-0000-000000000050',
    'Routine to delete'
  );

insert into public.workouts (id, user_id, routine_id, started_at)
values
  (
    '00000000-0000-0000-0000-000000000060',
    '00000000-0000-0000-0000-000000000050',
    null,
    '2026-12-17 10:00:00+00'
  ),
  (
    '00000000-0000-0000-0000-000000000061',
    '00000000-0000-0000-0000-000000000050',
    '00000000-0000-0000-0000-000000000055',
    '2026-12-17 11:00:00+00'
  ),
  (
    '00000000-0000-0000-0000-000000000062',
    '00000000-0000-0000-0000-000000000051',
    '00000000-0000-0000-0000-000000000056',
    '2026-12-17 12:00:00+00'
  ),
  (
    '00000000-0000-0000-0000-000000000063',
    '00000000-0000-0000-0000-000000000050',
    '00000000-0000-0000-0000-000000000057',
    '2026-12-17 13:00:00+00'
  ),
  (
    '00000000-0000-0000-0000-000000000068',
    '00000000-0000-0000-0000-000000000050',
    null,
    '2026-12-17 14:00:00+00'
  );

insert into public.workout_exercises (id, workout_id, user_id, exercise_id, position, target_rest_sec)
values
  (
    '00000000-0000-0000-0000-000000000064',
    '00000000-0000-0000-0000-000000000060',
    '00000000-0000-0000-0000-000000000050',
    '00000000-0000-0000-0000-000000000052',
    1,
    60
  ),
  (
    '00000000-0000-0000-0000-000000000065',
    '00000000-0000-0000-0000-000000000060',
    '00000000-0000-0000-0000-000000000050',
    '00000000-0000-0000-0000-000000000054',
    2,
    60
  ),
  (
    '00000000-0000-0000-0000-000000000066',
    '00000000-0000-0000-0000-000000000062',
    '00000000-0000-0000-0000-000000000051',
    '00000000-0000-0000-0000-000000000052',
    1,
    60
  ),
  (
    '00000000-0000-0000-0000-000000000069',
    '00000000-0000-0000-0000-000000000068',
    '00000000-0000-0000-0000-000000000050',
    '00000000-0000-0000-0000-000000000052',
    1,
    60
  );

update public.exercises
set archived_at = now()
where id in (
  '00000000-0000-0000-0000-000000000053',
  '00000000-0000-0000-0000-000000000054'
);

select throws_ok(
  $$insert into public.workouts (user_id, routine_id, started_at) values ('00000000-0000-0000-0000-000000000050', '00000000-0000-0000-0000-000000000056', now())$$,
  '23503',
  null,
  'a workout cannot reference another users routine'
);
select throws_ok(
  $$insert into public.workouts (user_id, started_at, ended_at) values ('00000000-0000-0000-0000-000000000050', '2026-12-17 10:00:00+00', '2026-12-17 09:59:59+00')$$,
  '23514',
  null,
  'workout end time cannot precede start time'
);
select is(
  (select count(*) from public.workouts where id = '00000000-0000-0000-0000-000000000060' and routine_id is null),
  1::bigint,
  'freestyle workouts can have no routine'
);
select is(
  (select count(*) from public.workouts where id = '00000000-0000-0000-0000-000000000061' and routine_id = '00000000-0000-0000-0000-000000000055'),
  1::bigint,
  'workouts can reference the owners own routine'
);
select lives_ok(
  $$delete from public.routines where id = '00000000-0000-0000-0000-000000000057'$$,
  'deleting a routine preserves the workout'
);
select is(
  (select count(*) from public.workouts where id = '00000000-0000-0000-0000-000000000063' and routine_id is null and user_id = '00000000-0000-0000-0000-000000000050'),
  1::bigint,
  'deleting a routine clears only the routine reference'
);
select lives_ok(
  $$delete from public.workouts where id = '00000000-0000-0000-0000-000000000068'$$,
  'deleting a workout succeeds'
);
select is(
  (select count(*) from public.workout_exercises where workout_id = '00000000-0000-0000-0000-000000000068'),
  0::bigint,
  'deleting a workout removes its exercise links'
);
select throws_ok(
  $$insert into public.workout_exercises (workout_id, user_id, exercise_id, position) values ('00000000-0000-0000-0000-000000000060', '00000000-0000-0000-0000-000000000050', '00000000-0000-0000-0000-000000000053', 3)$$,
  '23514',
  null,
  'archived exercises cannot be added to workouts'
);
select throws_ok(
  $$update public.workout_exercises set exercise_id = '00000000-0000-0000-0000-000000000053' where id = '00000000-0000-0000-0000-000000000064'$$,
  '23514',
  null,
  'an existing workout link cannot be changed to an archived exercise'
);
select lives_ok(
  $$update public.workout_exercises set target_rest_sec = 90 where id = '00000000-0000-0000-0000-000000000065'$$,
  'existing links to archived exercises remain editable'
);
select is(
  (select target_rest_sec from public.workout_exercises where id = '00000000-0000-0000-0000-000000000065'),
  90,
  'updates to existing archived workout links are stored'
);
select lives_ok(
  $$update public.workout_exercises set position = case position when 1 then 2 when 2 then 1 end where workout_id = '00000000-0000-0000-0000-000000000060' and position in (1, 2)$$,
  'workout exercises can be reordered without intermediate unique conflicts'
);
select is(
  (select position from public.workout_exercises where id = '00000000-0000-0000-0000-000000000064'),
  2,
  'first workout exercise moved to the second position'
);
select is(
  (select position from public.workout_exercises where id = '00000000-0000-0000-0000-000000000065'),
  1,
  'second workout exercise moved to the first position'
);

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000050', true);

select is(
  (select count(*) from public.workouts),
  3::bigint,
  'users can read their own workouts'
);
select is(
  (select count(*) from public.workouts where id = '00000000-0000-0000-0000-000000000062'),
  0::bigint,
  'users cannot read another users workout'
);
select is(
  (select count(*) from public.workout_exercises),
  2::bigint,
  'users can read workout exercises for their workouts'
);
select is(
  (select count(*) from public.workout_exercises where id = '00000000-0000-0000-0000-000000000066'),
  0::bigint,
  'users cannot read another users workout exercises'
);
select throws_ok(
  $$insert into public.workout_exercises (workout_id, exercise_id, position) values ('00000000-0000-0000-0000-000000000062', '00000000-0000-0000-0000-000000000052', 2)$$,
  '23503',
  null,
  'workout exercise owner must match the workout owner'
);
insert into public.workout_exercises (id, workout_id, exercise_id, position)
values (
  '00000000-0000-0000-0000-000000000067',
  '00000000-0000-0000-0000-000000000060',
  '00000000-0000-0000-0000-000000000052',
  3
);
update public.workouts
set notes = 'Unauthorized change'
where id = '00000000-0000-0000-0000-000000000062';
reset role;

select is(
  (select user_id from public.workout_exercises where id = '00000000-0000-0000-0000-000000000067'),
  '00000000-0000-0000-0000-000000000050'::uuid,
  'workout exercise owner defaults to the current user'
);
select is(
  (select notes from public.workouts where id = '00000000-0000-0000-0000-000000000062'),
  null::text,
  'users cannot update another users workout'
);

set local role anon;
select throws_ok(
  $$select * from public.workouts$$,
  '42501',
  null,
  'anonymous users cannot read workouts'
);
select throws_ok(
  $$insert into public.workouts (user_id) values ('00000000-0000-0000-0000-000000000050')$$,
  '42501',
  null,
  'anonymous users cannot create workouts'
);
select throws_ok(
  $$select * from public.workout_exercises$$,
  '42501',
  null,
  'anonymous users cannot read workout exercises'
);
select throws_ok(
  $$insert into public.workout_exercises (workout_id, exercise_id, position) values ('00000000-0000-0000-0000-000000000060', '00000000-0000-0000-0000-000000000052', 4)$$,
  '42501',
  null,
  'anonymous users cannot create workout exercises'
);
reset role;

select * from finish();
rollback;
