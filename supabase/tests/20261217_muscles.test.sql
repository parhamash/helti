begin;

select plan(17);

select has_table('public', 'muscles', 'muscle catalogue exists');
select has_table('public', 'exercise_muscles', 'exercise-muscle links exist');

insert into public.muscles (id, name, region)
values ('00000000-0000-0000-0000-000000000012', 'Test chest', 'chest');
select is((select region from public.muscles where name = 'Test chest'), 'chest', 'muscle region is stored');

insert into public.exercises (id, name)
values ('00000000-0000-0000-0000-000000000011', 'Muscle test exercise');

insert into public.exercise_muscles (exercise_id, muscle_id, role)
select '00000000-0000-0000-0000-000000000011', id, 'primary'
from public.muscles
where name = 'Test chest';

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
  $$insert into public.muscles (name, region) values ('tEsT cHeSt', 'chest')$$,
  '23505',
  null,
  'muscle names are unique regardless of case'
);
select throws_ok(
  $$insert into public.exercise_muscles (exercise_id, muscle_id, role) select '00000000-0000-0000-0000-000000000011', id, 'assist' from public.muscles where name = 'Test chest'$$,
  '23514',
  null,
  'muscle role is constrained'
);
select throws_ok(
  $$insert into public.exercise_muscles (exercise_id, muscle_id, role) select '00000000-0000-0000-0000-000000000011', id, 'secondary' from public.muscles where name = 'Test chest'$$,
  '23505',
  null,
  'an exercise-muscle pair is unique'
);
select throws_ok(
  $$delete from public.muscles where name = 'Test chest'$$,
  '23503',
  null,
  'a muscle used by an exercise cannot be deleted'
);

set local role authenticated;
select is((select count(*) from public.muscles), 1::bigint, 'authenticated users can read muscles');
select is((select count(*) from public.exercise_muscles), 1::bigint, 'authenticated users can read exercise-muscle links');
select throws_ok(
  $$insert into public.muscles (name, region) values ('Unauthorized muscle', 'chest')$$,
  '42501',
  null,
  'authenticated users cannot write muscles'
);
select throws_ok(
  $$insert into public.exercise_muscles (exercise_id, muscle_id, role) values ('00000000-0000-0000-0000-000000000011', (select id from public.muscles where name = 'Test chest'), 'primary')$$,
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
