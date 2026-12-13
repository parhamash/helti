import * as Linking from 'expo-linking';

import { getSupabaseClient } from './supabase';

type AuthCallbackParams = Record<string, string | string[] | undefined>;
type CallbackType = 'email' | 'recovery';

function getParam(params: AuthCallbackParams, key: string) {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

export function getEmailConfirmationRedirectUrl() {
  return Linking.createURL('auth/confirm');
}

export function getPasswordResetRedirectUrl() {
  return Linking.createURL('auth/reset-password');
}

export async function completeAuthCallback(
  params: AuthCallbackParams,
  expectedType: CallbackType,
) {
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
}
