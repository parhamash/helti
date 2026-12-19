create table public.body_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  measured_at timestamptz not null default now(),
  metric text not null,
  value numeric(7, 2) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint body_measurements_metric_check
    check (
      metric in (
        'weight_kg',
        'body_fat_pct',
        'waist_cm',
        'chest_cm',
        'hips_cm',
        'arm_cm',
        'thigh_cm'
      )
    ),
  constraint body_measurements_value_check check (value > 0),
  constraint body_measurements_body_fat_pct_check
    check (metric <> 'body_fat_pct' or value <= 100)
);

create index body_measurements_user_metric_measured_at_idx
  on public.body_measurements (user_id, metric, measured_at desc);

create trigger handle_body_measurements_updated_at
  before update on public.body_measurements
  for each row
  execute function extensions.moddatetime(updated_at);

alter table public.body_measurements enable row level security;

create policy "Users can manage their own body measurements"
  on public.body_measurements
  for all
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Supabase grants every privilege on new public tables to anon and authenticated
-- by default, so revoke from both before granting only what the app needs.
revoke all on table public.body_measurements from anon, authenticated;
grant select, insert, update, delete on table public.body_measurements to authenticated;
