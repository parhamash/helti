begin;

select plan(24);

select has_table('public', 'equipment', 'equipment catalogue exists');
select has_column('public', 'exercises', 'equipment_id', 'exercises can reference equipment');
select has_column('public', 'exercises', 'tracking_type', 'tracking type is stored');
select has_column('public', 'exercises', 'load_type', 'load type is stored');
select has_column('public', 'exercises', 'implement_count', 'implement count is stored');
select has_column('public', 'exercises', 'is_unilateral', 'unilateral tracking is stored');
select has_column('public', 'exercises', 'archived_at', 'exercise archive time is stored');

insert into public.equipment (id, name)
values ('00000000-0000-0000-0000-000000000001', 'Dumbbell');

insert into public.exercises (id, name, equipment_id)
values ('00000000-0000-0000-0000-000000000002', 'Dumbbell press', '00000000-0000-0000-0000-000000000001');

select is(
  (select tracking_type from public.exercises where id = '00000000-0000-0000-0000-000000000002'),
  'reps_weight',
  'tracking type defaults to reps and weight'
);
select is(
  (select load_type from public.exercises where id = '00000000-0000-0000-0000-000000000002'),
  'external',
  'load type defaults to external'
);
select is(
  (select implement_count from public.exercises where id = '00000000-0000-0000-0000-000000000002'),
  1::smallint,
  'implement count defaults to one'
);
select is(
  (select is_unilateral from public.exercises where id = '00000000-0000-0000-0000-000000000002'),
  false,
  'unilateral tracking defaults to false'
);
select is(
  (select equipment_id from public.exercises where id = '00000000-0000-0000-0000-000000000002'),
  '00000000-0000-0000-0000-000000000001'::uuid,
  'equipment can be assigned'
);
insert into public.exercises (id, name)
values ('00000000-0000-0000-0000-000000000003', 'Bodyweight squat');
select is(
  (select equipment_id from public.exercises where id = '00000000-0000-0000-0000-000000000003'),
  null::uuid,
  'equipment is optional'
);

select throws_ok(
  $$insert into public.equipment (name) values ('   ')$$,
  '23514',
  null,
  'equipment names cannot be blank'
);
select throws_ok(
  $$insert into public.equipment (name) values ('dUmBbElL')$$,
  '23505',
  null,
  'equipment names are unique regardless of case'
);
select throws_ok(
  $$insert into public.exercises (name, tracking_type) values ('Invalid tracking', 'reps')$$,
  '23514',
  null,
  'tracking type is constrained'
);
select throws_ok(
  $$insert into public.exercises (name, load_type) values ('Invalid load', 'body_weight')$$,
  '23514',
  null,
  'load type is constrained'
);
select throws_ok(
  $$insert into public.exercises (name, implement_count) values ('Invalid implements', 0)$$,
  '23514',
  null,
  'implement count is constrained'
);
select throws_ok(
  $$delete from public.equipment where id = '00000000-0000-0000-0000-000000000001'$$,
  '23503',
  null,
  'equipment in use cannot be deleted'
);

set local role authenticated;
select is((select count(*) from public.equipment), 1::bigint, 'authenticated users can read equipment');
select is((select count(*) from public.exercises), 2::bigint, 'authenticated users can read exercises');
select throws_ok(
  $$insert into public.equipment (name) values ('Unauthorized equipment')$$,
  '42501',
  null,
  'authenticated users cannot write equipment'
);
reset role;

set local role anon;
select is((select count(*) from public.equipment), 0::bigint, 'anonymous users cannot read equipment');
select throws_ok(
  $$insert into public.equipment (name) values ('Anonymous equipment')$$,
  '42501',
  null,
  'anonymous users cannot write equipment'
);
reset role;

select * from finish();
rollback;
