begin;

select plan(25);

select has_table('public', 'routines', 'routines table exists');
select has_table('public', 'routine_exercises', 'routine exercise links exist');
select ok(
  exists (
    select 1
    from pg_constraint
    where conrelid = 'public.routine_exercises'::regclass
      and conname = 'routine_exercises_routine_position_unique'
      and condeferrable
      and condeferred
  ),
  'routine exercise positions are initially deferred'
);

insert into auth.users (id, aud, role, email, encrypted_password)
values
  (
    '00000000-0000-0000-0000-000000000029',
    'authenticated',
    'authenticated',
    'routine-test-one@example.invalid',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000030',
    'authenticated',
    'authenticated',
    'routine-test-two@example.invalid',
    ''
  );

insert into public.exercises (id, name)
values
  ('00000000-0000-0000-0000-000000000031', 'Routine test exercise one'),
  ('00000000-0000-0000-0000-000000000032', 'Routine test archived exercise'),
  ('00000000-0000-0000-0000-000000000033', 'Routine test existing history');

insert into public.routines (id, user_id, name)
values
  (
    '00000000-0000-0000-0000-000000000034',
    '00000000-0000-0000-0000-000000000029',
    'Repeated routine'
  ),
  (
    '00000000-0000-0000-0000-000000000035',
    '00000000-0000-0000-0000-000000000029',
    'Repeated routine'
  ),
  (
    '00000000-0000-0000-0000-000000000036',
    '00000000-0000-0000-0000-000000000030',
    'Other user routine'
  );

insert into public.routine_exercises (id, routine_id, exercise_id, position, target_sets)
values
  (
    '00000000-0000-0000-0000-000000000037',
    '00000000-0000-0000-0000-000000000034',
    '00000000-0000-0000-0000-000000000031',
    1,
    3
  ),
  (
    '00000000-0000-0000-0000-000000000038',
    '00000000-0000-0000-0000-000000000034',
    '00000000-0000-0000-0000-000000000033',
    2,
    2
  ),
  (
    '00000000-0000-0000-0000-000000000039',
    '00000000-0000-0000-0000-000000000036',
    '00000000-0000-0000-0000-000000000031',
    1,
    3
  );

update public.exercises
set archived_at = now()
where id in (
  '00000000-0000-0000-0000-000000000032',
  '00000000-0000-0000-0000-000000000033'
);

select is(
  (select count(*) from public.routines where user_id = '00000000-0000-0000-0000-000000000029' and name = 'Repeated routine'),
  2::bigint,
  'routine names can be repeated by the same user'
);
select throws_ok(
  $$insert into public.routines (user_id, name) values ('00000000-0000-0000-0000-000000000029', '   ')$$,
  '23514',
  null,
  'routine names cannot be blank'
);
select throws_ok(
  $$insert into public.routine_exercises (routine_id, exercise_id, position) values ('00000000-0000-0000-0000-000000000034', '00000000-0000-0000-0000-000000000032', 3)$$,
  '23514',
  null,
  'archived exercises cannot be added to a routine'
);
select throws_ok(
  $$update public.routine_exercises set exercise_id = '00000000-0000-0000-0000-000000000032' where id = '00000000-0000-0000-0000-000000000037'$$,
  '23514',
  null,
  'an existing link cannot be changed to an archived exercise'
);
select throws_ok(
  $$insert into public.routine_exercises (routine_id, exercise_id, position, target_sets) values ('00000000-0000-0000-0000-000000000034', '00000000-0000-0000-0000-000000000031', 3, 0)$$,
  '23514',
  null,
  'target sets must be positive'
);
select throws_ok(
  $$insert into public.routine_exercises (routine_id, exercise_id, position, target_reps_min, target_reps_max) values ('00000000-0000-0000-0000-000000000034', '00000000-0000-0000-0000-000000000031', 3, 8, 6)$$,
  '23514',
  null,
  'maximum reps cannot be below minimum reps'
);
select lives_ok(
  $$update public.routine_exercises set target_sets = 4 where id = '00000000-0000-0000-0000-000000000038'$$,
  'existing links to archived exercises remain editable'
);
select is(
  (select target_sets from public.routine_exercises where id = '00000000-0000-0000-0000-000000000038'),
  4::smallint,
  'updates to existing archived exercise links are stored'
);
select lives_ok(
  $$update public.routine_exercises set position = case position when 1 then 2 when 2 then 1 end where routine_id = '00000000-0000-0000-0000-000000000034' and position in (1, 2)$$,
  'routine exercises can be reordered without intermediate unique conflicts'
);
select is(
  (select position from public.routine_exercises where id = '00000000-0000-0000-0000-000000000037'),
  2,
  'first routine exercise moved to the second position'
);
select is(
  (select position from public.routine_exercises where id = '00000000-0000-0000-0000-000000000038'),
  1,
  'second routine exercise moved to the first position'
);

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000029', true);

select is(
  (select count(*) from public.routines),
  2::bigint,
  'users can read their own routines'
);
select is(
  (select count(*) from public.routines where id = '00000000-0000-0000-0000-000000000036'),
  0::bigint,
  'users cannot read another users routine'
);
select is(
  (select count(*) from public.routine_exercises),
  2::bigint,
  'users can read exercises in their own routines'
);
select is(
  (select count(*) from public.routine_exercises where id = '00000000-0000-0000-0000-000000000039'),
  0::bigint,
  'users cannot read another users routine exercises'
);
select throws_ok(
  $$insert into public.routine_exercises (routine_id, exercise_id, position) values ('00000000-0000-0000-0000-000000000036', '00000000-0000-0000-0000-000000000031', 2)$$,
  '42501',
  null,
  'users cannot add exercises to another users routine'
);

insert into public.routines (id, user_id, name)
values (
  '00000000-0000-0000-0000-000000000040',
  '00000000-0000-0000-0000-000000000029',
  'Owner-created routine'
);
update public.routines
set name = 'Unauthorized change'
where id = '00000000-0000-0000-0000-000000000036';
reset role;

select is(
  (select count(*) from public.routines where id = '00000000-0000-0000-0000-000000000040'),
  1::bigint,
  'users can create their own routines'
);
select is(
  (select name from public.routines where id = '00000000-0000-0000-0000-000000000036'),
  'Other user routine',
  'users cannot update another users routine'
);

set local role anon;
select throws_ok(
  $$select * from public.routines$$,
  '42501',
  null,
  'anonymous users cannot read routines'
);
select throws_ok(
  $$insert into public.routines (user_id, name) values ('00000000-0000-0000-0000-000000000029', 'Anonymous routine')$$,
  '42501',
  null,
  'anonymous users cannot create routines'
);
select throws_ok(
  $$select * from public.routine_exercises$$,
  '42501',
  null,
  'anonymous users cannot read routine exercises'
);
select throws_ok(
  $$insert into public.routine_exercises (routine_id, exercise_id, position) values ('00000000-0000-0000-0000-000000000034', '00000000-0000-0000-0000-000000000031', 3)$$,
  '42501',
  null,
  'anonymous users cannot create routine exercises'
);
reset role;

select * from finish();
rollback;
