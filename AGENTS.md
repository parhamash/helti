This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Where things live

Go straight to these paths instead of searching the whole tree.

- `src/app/`: Expo Router routes only. Route files re-export screens from `src/features/` (for example, `src/app/auth/confirm.tsx`).
- `src/features/<feature>/`: one folder per feature, holding `screens/`, `forms/`, `schemas.ts` (zod), services, and query hooks (`use-<thing>.ts`).
- `src/components/helti/`: shared themed UI (`AppButton`, `AppText`, `AppTextInput`, `AppFeedback`, `AppScreen`). Import from `@/components/helti`.
- `src/lib/`: the Supabase client (`supabase.ts`), generated database types (`database.types.ts`), errors, secure storage, and auth links.
- `src/providers/`: `ThemeProvider`, `QueryProvider` (TanStack Query), and `AuthProvider` (`useAuth`), wired up in `src/app/_layout.tsx`.
- `src/constants/theme.ts`, `src/paper-theme.ts`: design tokens and the React Native Paper theme (`HeltiTheme`).
- `supabase/migrations/`: database schema. For column names and types, read `src/lib/database.types.ts` first. It's shorter than the migrations.

Patterns to copy:

- Form: `src/features/auth/forms/sign-in-form.tsx`
- Query hook: `src/features/exercises/use-exercises.ts`
- Migration: `supabase/migrations/20261213000925_create_exercises.sql`

`node_modules/`, `dist/`, `.expo/`, `ios/`, `android/`, and `package-lock.json` are generated, so don't read them.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release, and this project uses **SDK 58**. APIs you remember may be renamed, moved, or removed. Before writing code that touches an Expo, EAS, or React Native API you are not sure about:

1. Check **SDK 58 notes** below first.
2. Use the Expo plugin's skills when one covers the task.
3. Otherwise, fetch only the page you need from `https://docs.expo.dev/versions/v58.0.0/`. Use `https://docs.expo.dev/llms.txt` only to find a page you can't locate.

### SDK 58 notes

When you find an API that differs from what you expected, add a one-line note here, so later sessions don't need to look it up again.

## Commands

```bash
npx expo install <package>  # ALWAYS use instead of npm add; resolves SDK-compatible versions
npx expo start              # start the dev server
npm run check               # lint + typecheck; run before declaring any task done
npm run db:types            # regenerate src/lib/database.types.ts (local Supabase must be running)
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

## Navigation & Routing

- Use **Expo Router** for all navigation. Every file in `src/app/` is a route, and `_layout.tsx` files define navigators. Keep non-route code outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.

## Building with EAS

Use EAS to build and submit (`npx eas-cli@latest build`, `submit`) and to ship OTA updates (`update`). No local Xcode or Android Studio is needed.

## Rules

- `ios/` and `android/` are generated (Continuous Native Generation). Never create or edit them by hand. Configure native behavior in `app.json` and config plugins.
- Expo Go includes only its bundled native modules. After adding a library with native code, the app needs a development build (`npx expo run:ios|android` or `eas build --profile development`).
- Prefer recommended Expo modules over third-party libraries.
- Folder-specific rules live in `CLAUDE.md` files in `src/features/`, `src/components/`, and `supabase/`.
