import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoider}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.form}>
            <Text style={styles.title}>Choose a new password</Text>
            {callbackState === 'processing' && (
              <>
                <ActivityIndicator color="#111111" size="large" />
                <Text style={styles.message}>Validating your reset link…</Text>
              </>
            )}
            {callbackState === 'error' && (
              <>
                <Text accessibilityRole="alert" style={styles.error}>
                  {callbackError}
                </Text>
                <Text style={styles.message}>
                  The link may have expired. Request a new password reset email and try again.
                </Text>
                <TextButton label="Return to sign in" onPress={() => router.replace('/')} />
              </>
            )}
            {callbackState === 'ready' && (
              <>
                {formError && (
                  <Text accessibilityRole="alert" style={styles.error}>
                    {formError}
                  </Text>
                )}
                <Text style={styles.label}>New password</Text>
                <TextInput
                  autoCapitalize="none"
                  autoComplete="new-password"
                  onChangeText={setPassword}
                  placeholder="At least 8 characters"
                  placeholderTextColor="#737373"
                  secureTextEntry
                  style={styles.input}
                  textContentType="newPassword"
                  value={password}
                />
                <Text style={styles.label}>Confirm new password</Text>
                <TextInput
                  autoCapitalize="none"
                  autoComplete="new-password"
                  onChangeText={setConfirmPassword}
                  placeholder="Re-enter your password"
                  placeholderTextColor="#737373"
                  secureTextEntry
                  style={styles.input}
                  textContentType="newPassword"
                  value={confirmPassword}
                />
                <Pressable
                  accessibilityRole="button"
                  disabled={isSubmitting}
                  onPress={updatePassword}
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed && !isSubmitting && styles.pressed,
                    isSubmitting && styles.disabled,
                  ]}>
                  {isSubmitting && <ActivityIndicator color="#FFFFFF" size="small" />}
                  <Text style={styles.primaryButtonText}>
                    {isSubmitting ? 'Updating password…' : 'Update password'}
                  </Text>
                </Pressable>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function TextButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.textButton}>
      <Text style={styles.link}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#FFFFFF',
    flex: 1,
  },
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
  title: {
    color: '#111111',
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    color: '#333333',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
  label: {
    color: '#222222',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderColor: '#B8B8B8',
    borderRadius: 10,
    borderWidth: 1,
    color: '#111111',
    fontSize: 16,
    minHeight: 50,
    paddingHorizontal: 14,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#111111',
    borderRadius: 10,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    minHeight: 50,
    marginTop: 12,
    paddingHorizontal: 16,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  textButton: {
    alignSelf: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 12,
  },
  link: {
    color: '#111111',
    fontSize: 16,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  error: {
    backgroundColor: '#FFF0F0',
    borderRadius: 8,
    color: '#9B1C1C',
    padding: 12,
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.6,
  },
});
