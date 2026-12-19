# HELTI

HELTI is an iOS and Android app built with Expo and Expo Router. Authentication uses Supabase email/password auth.

## Supabase setup

1. In your Supabase project, enable email/password sign-in and turn on **Confirm email** under **Authentication → Providers → Email**.
2. Keep the default confirmation and password recovery email templates using `{{ .ConfirmationURL }}`. The app supplies a redirect URL for each flow.
3. Under **Authentication → URL Configuration → Redirect URLs**, add these production/development-build URLs:

   ```text
   helti://auth/confirm
   helti://auth/reset-password
   ```

4. For Expo Go, add the development redirects as well. `npx expo start` prints the development URL (for example, `exp://192.168.1.20:8081`). Add these paths using that host and port:

   ```text
   exp://192.168.1.20:8081/--/auth/confirm
   exp://192.168.1.20:8081/--/auth/reset-password
   ```

   The host and port can change between runs. For local testing only, Supabase also supports the wildcard `exp://**/--/auth/**`; use exact URLs in production.
5. Add the values from `.env.example` to `.env.local`, preserving any other existing settings. Set your project URL and **publishable** key; the legacy anon key is also supported. Expo inlines `EXPO_PUBLIC_` values into the app bundle, so these must be public client credentials. **Never use a service-role key in the mobile app.**

`.env.local` is ignored by Git. If it already contains `NEXT_PUBLIC_SUPABASE_*` values, rename them to the `EXPO_PUBLIC_` names shown in `.env.example`. After changing environment values, restart Expo with `npx expo start`.

## Supabase data layer

Database types live in `src/lib/database.types.ts`; regenerate them from the local Supabase database with:

```bash
npx supabase start
npm run db:types
```

The script uses `supabase gen types typescript --local` and does not connect to a hosted project. Start the local stack before generating types.

Put domain query hooks under `src/features/<domain>/` and Supabase client/types in `src/lib/`. `useExercises` is the first example: its `['exercises']` query key is declared alongside the hook, and it returns rows ordered by name. Query functions throw Supabase errors so React Query exposes them through the query's `error` state.

The root `QueryProvider` owns the single query client, marks the app focused from React Native `AppState` changes, and uses a one-minute stale time. Stale queries can refresh when the app returns to the foreground. Signing out clears the query cache.

## Run and manually verify

Start the app and open it in Expo Go on a physical iOS phone and a physical Android phone on the same network:

```bash
npx expo start
```

Repeat these checks on both platforms:

1. Create an account with an email and password. Confirm the app shows a pending-verification state.
2. Resend the confirmation email, then open the email link on the same device. The link should return to HELTI and sign in the verified account.
3. Sign out, close and reopen the app, and verify that the signed-out state remains. Sign in again and confirm that the session is restored after restarting the app.
4. Request a password reset, open the email link on the same device, choose a new password, and sign in with it.
5. Try invalid form values and an unavailable network to check validation and error feedback.

In Expo Go, `expo-linking` generates `exp://` redirects for the running development server. Installed builds use the app's `helti` scheme. The same device must complete the PKCE confirmation or password-reset flow that it started.

## Working with Claude Code

`AGENTS.md` loads in every Claude Code session, so keep it short. Folder-specific rules live in `CLAUDE.md` files in `src/features/`, `src/components/`, and `supabase/`, and Claude loads each one only when it works in that folder. `.claude/settings.json` stops Claude from reading generated files, the lockfile, and `.env*.local`.

To keep token use down:

- Run `/clear` between unrelated tasks. Use `/compact` in long sessions.
- Use plan mode for larger changes to avoid rework.
- Switch to a smaller model with `/model` for simple edits.
- Turn off MCP servers this project doesn't need. Their tool definitions add context to every request.
- Check `/context` and `/cost` to see where tokens go.
- When Claude looks up an Expo API that changed, add a one-line note under **SDK 58 notes** in `AGENTS.md`.
