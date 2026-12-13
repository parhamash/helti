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
