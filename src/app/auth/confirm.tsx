import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { completeAuthCallback } from '@/lib/auth-links';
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
      promise = completeAuthCallback(params, 'email');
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
    <View style={styles.container}>
      {callbackError ? (
        <>
          <Text accessibilityRole="alert" style={styles.error}>
            {callbackError}
          </Text>
          <Pressable accessibilityRole="button" onPress={() => router.replace('/')}>
            <Text style={styles.link}>Return to HELTI</Text>
          </Pressable>
        </>
      ) : (
        <>
          <ActivityIndicator color="#111111" size="large" />
          <Text style={styles.message}>Verifying your email…</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    flex: 1,
    gap: 16,
    justifyContent: 'center',
    padding: 24,
  },
  message: {
    color: '#222222',
    fontSize: 16,
    textAlign: 'center',
  },
  error: {
    color: '#9B1C1C',
    fontSize: 16,
    textAlign: 'center',
  },
  link: {
    color: '#111111',
    fontSize: 16,
    textDecorationLine: 'underline',
  },
});
