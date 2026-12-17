begin;

select plan(18);

select has_table('public', 'muscles', 'muscle catalogue exists');
select has_table('public', 'exercise_muscles', 'exercise-muscle links exist');
select is((select count(*) from public.muscles), 18::bigint, 'the 18 starter muscles are seeded');
select is((select region from public.muscles where name = 'Chest'), 'chest', 'muscle region is assigned');

insert into public.exercises (id, name)
values ('00000000-0000-0000-0000-000000000011', 'Muscle test exercise');

insert into public.exercise_muscles (exercise_id, muscle_id, role)
select '00000000-0000-0000-0000-000000000011', id, 'primary'
from public.muscles
where name = 'Chest';

select throws_ok(
  $$insert into public.muscles (name, region) values ('Invalid region', 'upper_body')$$,
  '23514',
  null,
  'muscle region is constrained'
);
select throws_ok(
  $$insert into public.muscles (name, region) values ('   ', 'chest')$$,
  '23514',
  null,
  'muscle name cannot be blank'
);
select throws_ok(
  $$insert into public.muscles (name, region) values ('cHeSt', 'chest')$$,
  '23505',
  null,
  'muscle names are unique regardless of case'
);
select throws_ok(
  $$insert into public.exercise_muscles (exercise_id, muscle_id, role) select '00000000-0000-0000-0000-000000000011', id, 'assist' from public.muscles where name = 'Chest'$$,
  '23514',
  null,
  'muscle role is constrained'
);
select throws_ok(
  $$insert into public.exercise_muscles (exercise_id, muscle_id, role) select '00000000-0000-0000-0000-000000000011', id, 'secondary' from public.muscles where name = 'Chest'$$,
  '23505',
  null,
  'an exercise-muscle pair is unique'
);
select throws_ok(
  $$delete from public.muscles where name = 'Chest'$$,
  '23503',
  null,
  'a muscle used by an exercise cannot be deleted'
);

set local role authenticated;
select is((select count(*) from public.muscles), 18::bigint, 'authenticated users can read muscles');
select is((select count(*) from public.exercise_muscles), 1::bigint, 'authenticated users can read exercise-muscle links');
select throws_ok(
  $$insert into public.muscles (name, region) values ('Unauthorized muscle', 'chest')$$,
  '42501',
  null,
  'authenticated users cannot write muscles'
);
select throws_ok(
  $$insert into public.exercise_muscles (exercise_id, muscle_id, role) values ('00000000-0000-0000-0000-000000000011', (select id from public.muscles where name = 'Lats'), 'primary')$$,
  '42501',
  null,
  'authenticated users cannot write exercise-muscle links'
);
reset role;

set local role anon;
select is((select count(*) from public.muscles), 0::bigint, 'anonymous users cannot read muscles');
select is((select count(*) from public.exercise_muscles), 0::bigint, 'anonymous users cannot read exercise-muscle links');
select throws_ok(
  $$insert into public.muscles (name, region) values ('Anonymous muscle', 'chest')$$,
  '42501',
  null,
  'anonymous users cannot write muscles'
);
reset role;

delete from public.exercises where id = '00000000-0000-0000-0000-000000000011';
select is((select count(*) from public.exercise_muscles), 0::bigint, 'deleting an exercise removes its links');

select * from finish();
rollback;
