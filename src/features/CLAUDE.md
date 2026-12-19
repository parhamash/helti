# Feature rules

- One folder per feature: `screens/`, `forms/`, `schemas.ts`, services (`<feature>-service.ts`), and query hooks (`use-<thing>.ts`).
- Routes in `src/app/` only re-export a screen from here. Keep logic out of `src/app/`.
- Forms use `react-hook-form` with `zodResolver`, and the schemas and inferred `*FormValues` types live in `schemas.ts`. Copy `auth/forms/sign-in-form.tsx`.
- Show submit errors with `AppFeedback`, and turn unknown errors into messages with `getErrorMessage` from `@/lib/errors`.
- Query hooks use TanStack Query. Declare query keys next to the hook (`<thing>QueryKeys`), call `getSupabaseClient()`, and `throw` Supabase errors. Copy `exercises/use-exercises.ts`.
- Take row types from `Database['public']['Tables'][...]` in `@/lib/database.types`. Don't hand-write them.
- Build UI from `@/components/helti`.
