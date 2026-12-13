import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';

import { AppButton, AppFeedback, AppScreen, AppText, AppTextInput } from '@/components/helti';
import { completeAuthCallback } from '@/lib/auth-links';
import { getErrorMessage } from '@/lib/errors';
import { getSupabaseClient } from '@/lib/supabase';

type CallbackState = 'processing' | 'ready' | 'error';

export default function ResetPasswordScreen() {
  const { code, error, error_description, token_hash, type } = useLocalSearchParams<{
    code?: string;
    error?: string;
    error_description?: string;
    token_hash?: string;
    type?: string;
  }>();
  const callbackRef = useRef<{ key: string; promise: Promise<void> } | null>(null);
  const [callbackState, setCallbackState] = useState<CallbackState>('processing');
  const [callbackError, setCallbackError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const params = { code, error, error_description, token_hash, type };
    const key = JSON.stringify(params);
    let promise = callbackRef.current?.key === key ? callbackRef.current.promise : null;

    if (!promise) {
      promise = completeAuthCallback(params, 'recovery');
      callbackRef.current = { key, promise };
    }

    void promise
      .then(() => {
        if (active) setCallbackState('ready');
      })
      .catch((callbackFailure: unknown) => {
        if (active) {
          setCallbackError(getErrorMessage(callbackFailure));
          setCallbackState('error');
        }
      });

    return () => {
      active = false;
    };
  }, [code, error, error_description, token_hash, type]);

  async function updatePassword() {
    setFormError(null);
    if (password.length < 8) {
      setFormError('Use a password with at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setFormError('The passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error: updateError } = await getSupabaseClient().auth.updateUser({ password });
      if (updateError) throw updateError;
      router.replace('/');
    } catch (failure) {
      setFormError(getErrorMessage(failure));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AppScreen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoider}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.form}>
            <AppText variant="title" style={styles.centeredText}>
              Choose a new password
            </AppText>
            {callbackState === 'processing' && (
              <>
                <ActivityIndicator size="large" />
                <AppText variant="body" style={styles.centeredText}>
                  Validating your reset link…
                </AppText>
              </>
            )}
            {callbackState === 'error' && (
              <>
                <AppFeedback variant="error" message={callbackError} />
                <AppText variant="body" style={styles.centeredText}>
                  The link may have expired. Request a new password reset email and try again.
                </AppText>
                <AppButton variant="text" onPress={() => router.replace('/')}>
                  Return to sign in
                </AppButton>
              </>
            )}
            {callbackState === 'ready' && (
              <>
                {formError && <AppFeedback variant="error" message={formError} />}
                <AppText variant="label">New password</AppText>
                <AppTextInput
                  autoCapitalize="none"
                  autoComplete="new-password"
                  onChangeText={setPassword}
                  placeholder="At least 8 characters"
                  secureTextEntry
                  textContentType="newPassword"
                  value={password}
                />
                <AppText variant="label">Confirm new password</AppText>
                <AppTextInput
                  autoCapitalize="none"
                  autoComplete="new-password"
                  onChangeText={setConfirmPassword}
                  placeholder="Re-enter your password"
                  secureTextEntry
                  textContentType="newPassword"
                  value={confirmPassword}
                />
                <AppButton loading={isSubmitting} onPress={updatePassword}>
                  {isSubmitting ? 'Updating password…' : 'Update password'}
                </AppButton>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  keyboardAvoider: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  form: {
    alignSelf: 'center',
    gap: 12,
    maxWidth: 420,
    width: '100%',
  },
  centeredText: {
    textAlign: 'center',
  },
});
