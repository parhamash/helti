import type { Session } from '@supabase/supabase-js';

import { getSupabaseClient } from '@/lib/supabase';

type AuthCallbackParams = Record<string, string | string[] | undefined>;
type CallbackType = 'email' | 'recovery';

export type AuthSession = {
  user: {
    id: string;
    email: string | null;
  };
};

function getParam(params: AuthCallbackParams, key: string) {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

function mapSession(session: Session | null): AuthSession | null {
  if (!session) return null;
  return {
    user: {
      id: session.user.id,
      email: session.user.email ?? null,
    },
  };
}

export const authService = {
  initialize() {
    getSupabaseClient();
  },

  async getSession(): Promise<AuthSession | null> {
    const { data, error } = await getSupabaseClient().auth.getSession();
    if (error) throw error;
    return mapSession(data.session);
  },

  onAuthStateChange(callback: (session: AuthSession | null) => void) {
    const {
      data: { subscription },
    } = getSupabaseClient().auth.onAuthStateChange((_event, session) =>
      callback(mapSession(session)),
    );
    return subscription;
  },

  startAutoRefresh() {
    getSupabaseClient().auth.startAutoRefresh();
  },

  stopAutoRefresh() {
    getSupabaseClient().auth.stopAutoRefresh();
  },

  async signIn(email: string, password: string) {
    const { error } = await getSupabaseClient().auth.signInWithPassword({ email, password });
    if (!error) return;
    if (
      error.code === 'email_not_confirmed' ||
      error.message.toLowerCase().includes('email not confirmed')
    ) {
      return 'email-not-confirmed';
    }
    throw error;
  },

  async signUp(email: string, password: string, emailRedirectTo: string) {
    const { data, error } = await getSupabaseClient().auth.signUp({
      email,
      password,
      options: { emailRedirectTo },
    });
    if (error) throw error;
    return data.session;
  },

  async requestPasswordReset(email: string, redirectTo: string) {
    const { error } = await getSupabaseClient().auth.resetPasswordForEmail(email, { redirectTo });
    if (error) throw error;
  },

  async resendConfirmation(email: string, emailRedirectTo: string) {
    const { error } = await getSupabaseClient().auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo },
    });
    if (error) throw error;
  },

  async updatePassword(password: string) {
    const { error } = await getSupabaseClient().auth.updateUser({ password });
    if (error) throw error;
  },

  async signOutLocally() {
    const { error } = await getSupabaseClient().auth.signOut({ scope: 'local' });
    return error?.message ?? null;
  },

  async completeCallback(params: AuthCallbackParams, expectedType: CallbackType) {
    const errorDescription = getParam(params, 'error_description');
    const error = getParam(params, 'error');
    if (error || errorDescription) {
      throw new Error(errorDescription ?? error);
    }

    const client = getSupabaseClient();
    const code = getParam(params, 'code');
    if (code) {
      const { data, error: exchangeError } = await client.auth.exchangeCodeForSession(code);
      if (exchangeError) throw exchangeError;
      if (!data.session) throw new Error('The authentication link did not create a session.');
      return;
    }

    const tokenHash = getParam(params, 'token_hash');
    const type = getParam(params, 'type');
    if (!tokenHash) {
      throw new Error('This authentication link is missing its code. Request a new link and try again.');
    }

    let verificationType: 'email' | 'recovery' | 'signup';
    if (expectedType === 'recovery') {
      if (type && type !== 'recovery') {
        throw new Error('This link is not a password reset link.');
      }
      verificationType = 'recovery';
    } else if (type !== 'email' && type !== 'signup') {
      throw new Error('This link is not an email confirmation link.');
    } else {
      verificationType = type;
    }

    const { data, error: verifyError } = await client.auth.verifyOtp({
      token_hash: tokenHash,
      type: verificationType,
    });
    if (verifyError) throw verifyError;
    if (!data.session) throw new Error('The authentication link did not create a session.');
  },
};
