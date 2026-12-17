import type { Session } from '@supabase/supabase-js';

import { authStorage } from '@/lib/secure-storage';
import { getSupabaseClient } from '@/lib/supabase';

type AuthCallbackParams = Record<string, string | string[] | undefined>;
type CallbackType = 'email' | 'recovery';

export type AuthSession = {
  user: {
    id: string;
    email: string | null;
  };
};

export type AuthStateChange =
  | 'password-recovery'
  | 'signed-out'
  | 'signed-in'
  | 'initial'
  | 'other';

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

async function clearRecoveryFlag() {
  await authStorage.setPendingRecovery(false);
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

  async hasPendingRecovery() {
    return authStorage.hasPendingRecovery();
  },

  async clearPendingRecovery() {
    await clearRecoveryFlag();
  },

  async markPendingRecovery() {
    await authStorage.setPendingRecovery(true);
  },

  onAuthStateChange(callback: (session: AuthSession | null, change: AuthStateChange) => void) {
    const {
      data: { subscription },
    } = getSupabaseClient().auth.onAuthStateChange((event, session) => {
      const change =
        event === 'PASSWORD_RECOVERY'
          ? 'password-recovery'
          : event === 'SIGNED_OUT'
            ? 'signed-out'
            : event === 'SIGNED_IN'
              ? 'signed-in'
              : event === 'INITIAL_SESSION'
                ? 'initial'
                : 'other';
      callback(mapSession(session), change);
    });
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
    if (!error) {
      await clearRecoveryFlag();
      return;
    }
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
    await clearRecoveryFlag();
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
    await clearRecoveryFlag();
  },

  async signOutLocally() {
    try {
      const { error } = await getSupabaseClient().auth.signOut({ scope: 'local' });
      return error?.message ?? null;
    } finally {
      await clearRecoveryFlag();
    }
  },

  async completeCallback(params: AuthCallbackParams, expectedType: CallbackType) {
    const errorDescription = getParam(params, 'error_description');
    const error = getParam(params, 'error');
    if (error || errorDescription) {
      throw new Error(errorDescription ?? error);
    }

    const client = getSupabaseClient();
    const code = getParam(params, 'code');
    if (!code) {
      throw new Error('This link is missing its PKCE authorization code. Request a new link and try again.');
    }

    const flowId = getParam(params, 'sb_flow_id');
    if (!flowId) {
      throw new Error('This link is missing its PKCE flow ID. Request a new link and try again.');
    }

    const { data, error: exchangeError } = await client.auth.exchangeCodeForSession(code, {
      flowId,
    });
    if (exchangeError) throw exchangeError;
    if (!data.session) throw new Error('The authentication link did not create a session.');

    if (expectedType === 'recovery') await authStorage.setPendingRecovery(true);
  },
};
