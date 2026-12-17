import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';

import { AppButton, AppFeedback, AppScreen, AppText } from '@/components/helti';
import { authService } from '@/features/auth/auth-service';
import { ResetPasswordForm } from '@/features/auth/forms/reset-password-form';
import { getErrorMessage } from '@/lib/errors';
import { useAuth } from '@/providers/auth-provider';

type CallbackState = 'processing' | 'ready' | 'error';

export default function ResetPasswordScreen() {
  const { code, error, error_description, sb_flow_id } = useLocalSearchParams<{
    code?: string;
    error?: string;
    error_description?: string;
    sb_flow_id?: string;
  }>();
  const callbackRef = useRef<{ key: string; promise: Promise<void> } | null>(null);
  const [callbackState, setCallbackState] = useState<CallbackState>('processing');
  const [callbackError, setCallbackError] = useState<string | null>(null);
  const { clearRecoveryPending, isLoading, recoveryPending } = useAuth();

  useEffect(() => {
    if (!code) return;
    let active = true;
    const params = { code, error, error_description, sb_flow_id };
    const key = JSON.stringify(params);
    let promise = callbackRef.current?.key === key ? callbackRef.current.promise : null;

    if (!promise) {
      promise = authService.completeCallback(params, 'recovery');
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
  }, [code, error, error_description, sb_flow_id]);

  const missingCodeError =
    error_description ??
    error ??
    'This link is missing its PKCE authorization code. Request a new link and try again.';
  const displayCallbackState =
    !code && !isLoading ? (recoveryPending ? 'ready' : 'error') : callbackState;
  const displayCallbackError =
    !code && !isLoading && !recoveryPending ? missingCodeError : callbackError;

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
            {displayCallbackState === 'processing' && (
              <>
                <ActivityIndicator size="large" />
                <AppText variant="body" style={styles.centeredText}>
                  Validating your reset link…
                </AppText>
              </>
            )}
            {displayCallbackState === 'error' && (
              <>
                <AppFeedback variant="error" message={displayCallbackError} />
                <AppText variant="body" style={styles.centeredText}>
                  The link may have expired. Request a new password reset email and try again.
                </AppText>
                <AppButton variant="text" onPress={() => router.replace('/')}>
                  Return to sign in
                </AppButton>
              </>
            )}
            {displayCallbackState === 'ready' && (
              <ResetPasswordForm
                onComplete={() => {
                  clearRecoveryPending();
                  router.replace('/');
                }}
              />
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
