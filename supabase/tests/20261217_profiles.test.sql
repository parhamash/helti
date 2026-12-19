begin;

select plan(19);

select has_table('public', 'profiles', 'profiles table exists');
select has_column('public', 'profiles', 'date_of_birth', 'date of birth is stored');
select ok(
  not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'profiles'
      and column_name = 'email'
  ),
  'email is not copied into profiles'
);
select ok(
  exists (
    select 1
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname = 'handle_new_user'
      and p.prosecdef
      and p.proconfig @> array['search_path=""']
  ),
  'signup trigger function is security definer with an empty search path'
);

insert into auth.users (id, aud, role, email, encrypted_password)
values
  (
    '00000000-0000-0000-0000-000000000026',
    'authenticated',
    'authenticated',
    'profile-test-one@example.invalid',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000027',
    'authenticated',
    'authenticated',
    'profile-test-two@example.invalid',
    ''
  );

select is(
  (select count(*) from public.profiles where id in (
    '00000000-0000-0000-0000-000000000026',
    '00000000-0000-0000-0000-000000000027'
  )),
  2::bigint,
  'signup trigger creates a profile for each new auth user'
);
select is(
  (select unit_preference from public.profiles where id = '00000000-0000-0000-0000-000000000026'),
  'kg',
  'unit preference defaults to kg'
);
select is(
  (select timezone from public.profiles where id = '00000000-0000-0000-0000-000000000026'),
  'UTC',
  'timezone defaults to UTC'
);
select is(
  (select date_of_birth from public.profiles where id = '00000000-0000-0000-0000-000000000026'),
  null::date,
  'date of birth is initially nullable'
);

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000026', true);

select is(
  (select count(*) from public.profiles where id in (
    '00000000-0000-0000-0000-000000000026',
    '00000000-0000-0000-0000-000000000027'
  )),
  1::bigint,
  'users can read only their own profile'
);
select throws_ok(
  $$insert into public.profiles (id) values ('00000000-0000-0000-0000-000000000026')$$,
  '42501',
  null,
  'authenticated users cannot insert profiles'
);
select throws_ok(
  $$delete from public.profiles where id = '00000000-0000-0000-0000-000000000026'$$,
  '42501',
  null,
  'authenticated users cannot delete profiles'
);
select throws_ok(
  $$update public.profiles set created_at = now() - interval '1 year' where id = '00000000-0000-0000-0000-000000000026'$$,
  '42501',
  null,
  'authenticated users cannot change profile timestamps'
);
select throws_ok(
  $$update public.profiles set unit_preference = 'stones' where id = '00000000-0000-0000-0000-000000000026'$$,
  '23514',
  null,
  'unit preference is constrained'
);

update public.profiles
set name = 'Updated profile'
where id = '00000000-0000-0000-0000-000000000026';
update public.profiles
set unit_preference = 'lb'
where id = '00000000-0000-0000-0000-000000000026';
update public.profiles
set name = 'Unauthorized update'
where id = '00000000-0000-0000-0000-000000000027';
reset role;

select is(
  (select unit_preference from public.profiles where id = '00000000-0000-0000-0000-000000000026'),
  'lb',
  'unit preference can be changed to lb'
);
select is(
  (select name from public.profiles where id = '00000000-0000-0000-0000-000000000026'),
  'Updated profile',
  'users can update their own profile'
);
select is(
  (select name from public.profiles where id = '00000000-0000-0000-0000-000000000027'),
  null::text,
  'users cannot update another profile'
);
select throws_ok(
  $$update public.profiles set date_of_birth = current_date + 1 where id = '00000000-0000-0000-0000-000000000026'$$,
  '23514',
  null,
  'date of birth cannot be in the future'
);

set local role anon;
select throws_ok(
  $$select * from public.profiles$$,
  '42501',
  null,
  'anonymous users cannot read profiles'
);
select throws_ok(
  $$update public.profiles set name = 'Anonymous update'$$,
  '42501',
  null,
  'anonymous users cannot update profiles'
);
reset role;

select * from finish();
rollback;
