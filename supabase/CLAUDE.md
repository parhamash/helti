# Supabase rules

- Never edit a migration that has been merged. Add a new one with `npx supabase migration new <snake_case_name>`.
- Every new table needs `enable row level security` and explicit policies in the same migration. Grant only what the app needs, `to authenticated`.
- Supabase grants every privilege, including `TRUNCATE`, on new `public` tables to `anon` and `authenticated` by default. Run `revoke all on table ... from anon, authenticated;` before your `grant` lines, or the grants change nothing.
- Put pgTAP tests in `tests/` and run them with `npx supabase test db`. Unique constraints that are `deferrable initially deferred` only fail at commit, so use `set constraints ... immediate` before asserting on them.
- Use the patterns from `migrations/20261213000925_create_exercises.sql`: `uuid` keys with `gen_random_uuid()`, `created_at`/`updated_at` as `timestamptz not null default now()`, the `moddatetime` trigger for `updated_at`, and named `check` constraints.
- After a schema change, run `npm run db:types` (the local stack must be running: `npx supabase start`) and commit `src/lib/database.types.ts`.
- Never put a service-role key in the app.
