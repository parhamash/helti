begin;

select plan(28);

select has_table('public', 'sets', 'sets table exists');
select has_column('public', 'sets', 'user_id', 'sets carry their owner');
select ok(
  exists (
    select 1
    from pg_constraint
    where conrelid = 'public.sets'::regclass
      and conname = 'sets_workout_exercise_number_unique'
      and condeferrable
      and condeferred
  ),
  'set numbers are initially deferred'
);

insert into auth.users (id, aud, role, email, encrypted_password)
values
  (
    '00000000-0000-0000-0000-000000000070',
    'authenticated',
    'authenticated',
    'set-test-one@example.invalid',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000071',
    'authenticated',
    'authenticated',
    'set-test-two@example.invalid',
    ''
  );

insert into public.exercises (id, name)
values ('00000000-0000-0000-0000-000000000072', 'Set test exercise');

insert into public.routines (id, user_id, name)
values
  (
    '00000000-0000-0000-0000-000000000073',
    '00000000-0000-0000-0000-000000000070',
    'Set test routine one'
  ),
  (
    '00000000-0000-0000-0000-000000000074',
    '00000000-0000-0000-0000-000000000071',
    'Set test routine two'
  );

insert into public.workouts (id, user_id, routine_id)
values
  (
    '00000000-0000-0000-0000-000000000075',
    '00000000-0000-0000-0000-000000000070',
    '00000000-0000-0000-0000-000000000073'
  ),
  (
    '00000000-0000-0000-0000-000000000076',
    '00000000-0000-0000-0000-000000000071',
    '00000000-0000-0000-0000-000000000074'
  );

insert into public.workout_exercises (id, workout_id, user_id, exercise_id, position)
values
  (
    '00000000-0000-0000-0000-000000000077',
    '00000000-0000-0000-0000-000000000075',
    '00000000-0000-0000-0000-000000000070',
    '00000000-0000-0000-0000-000000000072',
    1
  ),
  (
    '00000000-0000-0000-0000-000000000078',
    '00000000-0000-0000-0000-000000000076',
    '00000000-0000-0000-0000-000000000071',
    '00000000-0000-0000-0000-000000000072',
    1
  );

insert into public.sets (id, workout_exercise_id, user_id, set_number, reps, weight_kg)
values
  (
    '00000000-0000-0000-0000-000000000079',
    '00000000-0000-0000-0000-000000000077',
    '00000000-0000-0000-0000-000000000070',
    1,
    10,
    20
  ),
  (
    '00000000-0000-0000-0000-000000000080',
    '00000000-0000-0000-0000-000000000077',
    '00000000-0000-0000-0000-000000000070',
    2,
    8,
    22
  ),
  (
    '00000000-0000-0000-0000-000000000081',
    '00000000-0000-0000-0000-000000000078',
    '00000000-0000-0000-0000-000000000071',
    1,
    6,
    15
  );

select is(
  (select set_type from public.sets where id = '00000000-0000-0000-0000-000000000079'),
  'working',
  'set type defaults to working'
);
select throws_ok(
  $$insert into public.sets (workout_exercise_id, user_id, set_number, reps) values ('00000000-0000-0000-0000-000000000077', '00000000-0000-0000-0000-000000000070', 3, -1)$$,
  '23514',
  null,
  'repetitions cannot be negative'
);
select throws_ok(
  $$insert into public.sets (workout_exercise_id, user_id, set_number, reps, weight_kg) values ('00000000-0000-0000-0000-000000000077', '00000000-0000-0000-0000-000000000070', 3, 1, -0.01)$$,
  '23514',
  null,
  'weight cannot be negative'
);
select throws_ok(
  $$insert into public.sets (workout_exercise_id, user_id, set_number, duration_sec) values ('00000000-0000-0000-0000-000000000077', '00000000-0000-0000-0000-000000000070', 3, -1)$$,
  '23514',
  null,
  'duration cannot be negative'
);
select throws_ok(
  $$insert into public.sets (workout_exercise_id, user_id, set_number, distance_m) values ('00000000-0000-0000-0000-000000000077', '00000000-0000-0000-0000-000000000070', 3, -0.01)$$,
  '23514',
  null,
  'distance cannot be negative'
);
select throws_ok(
  $$insert into public.sets (workout_exercise_id, user_id, set_number, reps, rpe) values ('00000000-0000-0000-0000-000000000077', '00000000-0000-0000-0000-000000000070', 3, 1, 10.1)$$,
  '23514',
  null,
  'perceived effort is bounded'
);
select throws_ok(
  $$insert into public.sets (workout_exercise_id, user_id, set_number, reps, rest_after_sec) values ('00000000-0000-0000-0000-000000000077', '00000000-0000-0000-0000-000000000070', 3, 1, -1)$$,
  '23514',
  null,
  'rest duration cannot be negative'
);
select throws_ok(
  $$insert into public.sets (workout_exercise_id, user_id, set_number, reps, rest_type) values ('00000000-0000-0000-0000-000000000077', '00000000-0000-0000-0000-000000000070', 3, 1, 'inactive')$$,
  '23514',
  null,
  'rest type is constrained'
);
select throws_ok(
  $$insert into public.sets (workout_exercise_id, user_id, set_number, weight_kg) values ('00000000-0000-0000-0000-000000000077', '00000000-0000-0000-0000-000000000070', 3, 12)$$,
  '23514',
  null,
  'a set requires repetitions, duration, or distance'
);
select throws_ok(
  $$insert into public.sets (workout_exercise_id, user_id, set_number, set_type, reps) values ('00000000-0000-0000-0000-000000000077', '00000000-0000-0000-0000-000000000070', 3, 'cardio', 1)$$,
  '23514',
  null,
  'set type is constrained'
);
select throws_ok(
  $$insert into public.sets (workout_exercise_id, user_id, set_number, reps) values ('00000000-0000-0000-0000-000000000077', '00000000-0000-0000-0000-000000000070', 0, 1)$$,
  '23514',
  null,
  'set number must be positive'
);
-- The constraint is deferred to commit, which never happens in this rolled-back
-- test, so check it immediately for this one statement.
set constraints public.sets_workout_exercise_number_unique immediate;
select throws_ok(
  $$insert into public.sets (workout_exercise_id, user_id, set_number, reps) values ('00000000-0000-0000-0000-000000000077', '00000000-0000-0000-0000-000000000070', 1, 1)$$,
  '23505',
  null,
  'set numbers are unique within a workout exercise'
);
set constraints public.sets_workout_exercise_number_unique deferred;
select throws_ok(
  $$insert into public.sets (workout_exercise_id, user_id, set_number, reps) values ('00000000-0000-0000-0000-000000000078', '00000000-0000-0000-0000-000000000070', 2, 1)$$,
  '23503',
  null,
  'set owner must match the workout exercise owner'
);
select lives_ok(
  $$update public.sets set set_number = case set_number when 1 then 2 when 2 then 1 end where workout_exercise_id = '00000000-0000-0000-0000-000000000077' and set_number in (1, 2)$$,
  'set numbers can be reordered without intermediate unique conflicts'
);
select is(
  (select set_number from public.sets where id = '00000000-0000-0000-0000-000000000079'),
  2::smallint,
  'first set moved to the second number'
);
select is(
  (select set_number from public.sets where id = '00000000-0000-0000-0000-000000000080'),
  1::smallint,
  'second set moved to the first number'
);

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000070', true);

select is(
  (select count(*) from public.sets),
  2::bigint,
  'users can read their own sets'
);
select is(
  (select count(*) from public.sets where id = '00000000-0000-0000-0000-000000000081'),
  0::bigint,
  'users cannot read another users sets'
);
select throws_ok(
  $$insert into public.sets (workout_exercise_id, set_number, reps) values ('00000000-0000-0000-0000-000000000078', 2, 5)$$,
  '23503',
  null,
  'sets cannot be added to another users workout exercise'
);
insert into public.sets (id, workout_exercise_id, set_number, reps)
values (
  '00000000-0000-0000-0000-000000000082',
  '00000000-0000-0000-0000-000000000077',
  3,
  12
);
update public.sets
set reps = 99
where id = '00000000-0000-0000-0000-000000000081';
reset role;

select is(
  (select user_id from public.sets where id = '00000000-0000-0000-0000-000000000082'),
  '00000000-0000-0000-0000-000000000070'::uuid,
  'set owner defaults to the current user'
);
select is(
  (select reps from public.sets where id = '00000000-0000-0000-0000-000000000081'),
  6::smallint,
  'users cannot update another users sets'
);
select lives_ok(
  $$delete from public.workouts where id = '00000000-0000-0000-0000-000000000076'$$,
  'deleting a workout succeeds'
);
select is(
  (select count(*) from public.sets where id = '00000000-0000-0000-0000-000000000081'),
  0::bigint,
  'deleting a workout removes its sets'
);

set local role anon;
select throws_ok(
  $$select * from public.sets$$,
  '42501',
  null,
  'anonymous users cannot read sets'
);
select throws_ok(
  $$insert into public.sets (workout_exercise_id, set_number, reps) values ('00000000-0000-0000-0000-000000000077', 4, 5)$$,
  '42501',
  null,
  'anonymous users cannot create sets'
);
reset role;

select * from finish();
rollback;
