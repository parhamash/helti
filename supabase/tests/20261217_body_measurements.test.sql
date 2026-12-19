begin;

select plan(16);

select has_table('public', 'body_measurements', 'body measurements table exists');
select has_index(
  'public',
  'body_measurements',
  'body_measurements_user_metric_measured_at_idx',
  'body measurements have a user and time-series index'
);

insert into auth.users (id, aud, role, email, encrypted_password)
values
  (
    '00000000-0000-0000-0000-000000000090',
    'authenticated',
    'authenticated',
    'measurement-test-one@example.invalid',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000091',
    'authenticated',
    'authenticated',
    'measurement-test-two@example.invalid',
    ''
  );

insert into public.body_measurements (id, user_id, metric, value)
values
  ('00000000-0000-0000-0000-000000000092', '00000000-0000-0000-0000-000000000090', 'weight_kg', 72.5),
  ('00000000-0000-0000-0000-000000000093', '00000000-0000-0000-0000-000000000090', 'body_fat_pct', 18),
  ('00000000-0000-0000-0000-000000000094', '00000000-0000-0000-0000-000000000090', 'waist_cm', 82),
  ('00000000-0000-0000-0000-000000000095', '00000000-0000-0000-0000-000000000090', 'chest_cm', 98),
  ('00000000-0000-0000-0000-000000000096', '00000000-0000-0000-0000-000000000090', 'hips_cm', 94),
  ('00000000-0000-0000-0000-000000000097', '00000000-0000-0000-0000-000000000090', 'arm_cm', 32),
  ('00000000-0000-0000-0000-000000000098', '00000000-0000-0000-0000-000000000090', 'thigh_cm', 55),
  ('00000000-0000-0000-0000-000000000099', '00000000-0000-0000-0000-000000000091', 'weight_kg', 80);

select is(
  (select count(*) from public.body_measurements where user_id = '00000000-0000-0000-0000-000000000090'),
  7::bigint,
  'all supported body measurement metrics are accepted'
);
select ok(
  (select measured_at is not null from public.body_measurements where id = '00000000-0000-0000-0000-000000000092'),
  'measurement time defaults to the current time'
);
select throws_ok(
  $$insert into public.body_measurements (user_id, metric, value) values ('00000000-0000-0000-0000-000000000090', 'height_cm', 170)$$,
  '23514',
  null,
  'measurement metric is constrained'
);
select throws_ok(
  $$insert into public.body_measurements (user_id, metric, value) values ('00000000-0000-0000-0000-000000000090', 'weight_kg', 0)$$,
  '23514',
  null,
  'measurement value must be positive'
);
select throws_ok(
  $$insert into public.body_measurements (user_id, metric, value) values ('00000000-0000-0000-0000-000000000090', 'weight_kg', -1)$$,
  '23514',
  null,
  'negative measurement values are rejected'
);
select throws_ok(
  $$insert into public.body_measurements (user_id, metric, value) values ('00000000-0000-0000-0000-000000000090', 'body_fat_pct', 100.01)$$,
  '23514',
  null,
  'body fat percentage cannot exceed 100'
);

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000090', true);

select is(
  (select count(*) from public.body_measurements),
  7::bigint,
  'users can read their own measurements'
);
select is(
  (select count(*) from public.body_measurements where id = '00000000-0000-0000-0000-000000000099'),
  0::bigint,
  'users cannot read another users measurements'
);
insert into public.body_measurements (id, user_id, metric, value)
values (
  '00000000-0000-0000-0000-000000000100',
  '00000000-0000-0000-0000-000000000090',
  'weight_kg',
  75
);
update public.body_measurements
set value = 76
where id = '00000000-0000-0000-0000-000000000100';
update public.body_measurements
set value = 88
where id = '00000000-0000-0000-0000-000000000099';
reset role;

select is(
  (select value from public.body_measurements where id = '00000000-0000-0000-0000-000000000100'),
  76::numeric,
  'users can insert and update their own measurements'
);
select is(
  (select value from public.body_measurements where id = '00000000-0000-0000-0000-000000000099'),
  80::numeric,
  'users cannot update another users measurements'
);
select lives_ok(
  $$delete from auth.users where id = '00000000-0000-0000-0000-000000000091'$$,
  'deleting a user succeeds'
);
select is(
  (select count(*) from public.body_measurements where user_id = '00000000-0000-0000-0000-000000000091'),
  0::bigint,
  'deleting a user removes their measurements'
);

set local role anon;
select throws_ok(
  $$select * from public.body_measurements$$,
  '42501',
  null,
  'anonymous users cannot read measurements'
);
select throws_ok(
  $$insert into public.body_measurements (user_id, metric, value) values ('00000000-0000-0000-0000-000000000090', 'weight_kg', 70)$$,
  '42501',
  null,
  'anonymous users cannot create measurements'
);
reset role;

select * from finish();
rollback;
