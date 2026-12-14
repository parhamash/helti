import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';

import { AppButton, AppFeedback, AppScreen, AppText } from '@/components/helti';
import { authService } from '@/features/auth/auth-service';
import { getErrorMessage } from '@/lib/errors';

export default function ConfirmEmailScreen() {
  const { code, error, error_description, token_hash, type } = useLocalSearchParams<{
    code?: string;
    error?: string;
    error_description?: string;
    token_hash?: string;
    type?: string;
  }>();
  const callbackRef = useRef<{ key: string; promise: Promise<void> } | null>(null);
  const [callbackError, setCallbackError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const params = { code, error, error_description, token_hash, type };
    const key = JSON.stringify(params);
    let promise = callbackRef.current?.key === key ? callbackRef.current.promise : null;

    if (!promise) {
      promise = authService.completeCallback(params, 'email');
      callbackRef.current = { key, promise };
    }

    void promise
      .then(() => {
        if (active) router.replace('/');
      })
      .catch((callbackFailure: unknown) => {
        if (active) setCallbackError(getErrorMessage(callbackFailure));
      });

    return () => {
      active = false;
    };
  }, [code, error, error_description, token_hash, type]);

  return (
    <AppScreen style={styles.container}>
      {callbackError ? (
        <>
          <AppFeedback variant="error" message={callbackError} />
          <AppButton variant="text" onPress={() => router.replace('/')}>
            Return to HELTI
          </AppButton>
        </>
      ) : (
        <>
          <ActivityIndicator size="large" />
          <AppText variant="body" style={styles.message}>
            Verifying your email…
          </AppText>
        </>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 16,
    justifyContent: 'center',
    padding: 24,
  },
  message: {
    textAlign: 'center',
  },
});
