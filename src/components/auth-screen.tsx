import { useState } from 'react';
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

import { useAuth } from '@/providers/auth-provider';
import { getEmailConfirmationRedirectUrl, getPasswordResetRedirectUrl } from '@/lib/auth-links';
import { getErrorMessage } from '@/lib/errors';
import { getSupabaseClient } from '@/lib/supabase';

type AuthMode = 'signIn' | 'signUp' | 'forgotPassword' | 'pendingVerification';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthScreen() {
  const { initializationError, notice, clearNotice } = useAuth();
  const [mode, setMode] = useState<AuthMode>('signIn');
  const [email, setEmail] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setErrorMessage(null);
    setFeedback(null);
    clearNotice();
  }

  async function handleSubmit() {
    const normalizedEmail = email.trim();
    setErrorMessage(null);
    setFeedback(null);
    clearNotice();

    if (!emailPattern.test(normalizedEmail)) {
      setErrorMessage('Enter a valid email address.');
      return;
    }

    if (mode === 'signUp') {
      if (password.length < 8) {
        setErrorMessage('Use a password with at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage('The passwords do not match.');
        return;
      }
    } else if (mode === 'signIn' && password.length === 0) {
      setErrorMessage('Enter your password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const auth = getSupabaseClient().auth;

      if (mode === 'signIn') {
        const { error } = await auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (error) {
          if (
            error.code === 'email_not_confirmed' ||
            error.message.toLowerCase().includes('email not confirmed')
          ) {
            setPendingEmail(normalizedEmail);
            setMode('pendingVerification');
            setFeedback('Verify your email before signing in. You can resend the confirmation below.');
            return;
          }
          throw error;
        }
        return;
      }

      if (mode === 'signUp') {
        const { data, error } = await auth.signUp({
          email: normalizedEmail,
          password,
          options: { emailRedirectTo: getEmailConfirmationRedirectUrl() },
        });
        if (error) throw error;

        if (!data.session) {
          setPendingEmail(normalizedEmail);
          setMode('pendingVerification');
          setFeedback('Check your email for a confirmation link before signing in.');
        }
        return;
      }

      const { error } = await auth.resetPasswordForEmail(normalizedEmail, {
        redirectTo: getPasswordResetRedirectUrl(),
      });
      if (error) throw error;
      setFeedback('If an account exists for this address, password reset instructions have been sent.');
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function resendConfirmation() {
    const normalizedEmail = pendingEmail.trim();
    setErrorMessage(null);
    setFeedback(null);
    clearNotice();

    if (!emailPattern.test(normalizedEmail)) {
      setErrorMessage('Enter a valid email address before requesting another confirmation.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await getSupabaseClient().auth.resend({
        type: 'signup',
        email: normalizedEmail,
        options: { emailRedirectTo: getEmailConfirmationRedirectUrl() },
      });
      if (error) throw error;
      setFeedback('If this account is waiting for verification, a new confirmation email has been sent.');
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  const title =
    mode === 'signUp'
      ? 'Create your account'
      : mode === 'forgotPassword'
        ? 'Reset your password'
        : mode === 'pendingVerification'
          ? 'Check your email'
          : 'Sign in';

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoider}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          <View style={styles.form}>
            <Text style={styles.brand}>HELTI</Text>
            <Text style={styles.title}>{title}</Text>

            {initializationError && (
              <Text accessibilityRole="alert" style={styles.error}>
                {initializationError}
              </Text>
            )}
            {notice && <Text style={styles.notice}>{notice}</Text>}
            {errorMessage && (
              <Text accessibilityRole="alert" style={styles.error}>
                {errorMessage}
              </Text>
            )}
            {feedback && <Text style={styles.feedback}>{feedback}</Text>}

            {mode === 'pendingVerification' ? (
              <>
                <Text style={styles.body}>
                  Confirmation instructions were sent to {pendingEmail}. Open the link on this
                  device to verify your account.
                </Text>
                <ActionButton
                  disabled={isSubmitting}
                  label={isSubmitting ? 'Sending…' : 'Resend confirmation email'}
                  onPress={resendConfirmation}
                />
                <TextButton label="Back to sign in" onPress={() => changeMode('signIn')} />
              </>
            ) : (
              <>
                <Text style={styles.label}>Email</Text>
                <TextInput
                  autoCapitalize="none"
                  autoComplete="email"
                  autoCorrect={false}
                  keyboardType="email-address"
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  placeholderTextColor="#737373"
                  style={styles.input}
                  textContentType="emailAddress"
                  value={email}
                />

                {mode !== 'forgotPassword' && (
                  <>
                    <Text style={styles.label}>Password</Text>
                    <TextInput
                      autoCapitalize="none"
                      autoComplete={mode === 'signUp' ? 'new-password' : 'current-password'}
                      onChangeText={setPassword}
                      placeholder={mode === 'signUp' ? 'At least 8 characters' : 'Password'}
                      placeholderTextColor="#737373"
                      secureTextEntry
                      style={styles.input}
                      textContentType={mode === 'signUp' ? 'newPassword' : 'password'}
                      value={password}
                    />
                  </>
                )}

                {mode === 'signUp' && (
                  <>
                    <Text style={styles.label}>Confirm password</Text>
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
                  </>
                )}

                <ActionButton
                  disabled={isSubmitting}
                  label={
                    isSubmitting
                      ? mode === 'signUp'
                        ? 'Creating account…'
                        : mode === 'forgotPassword'
                          ? 'Sending…'
                          : 'Signing in…'
                      : mode === 'signUp'
                        ? 'Create account'
                        : mode === 'forgotPassword'
                          ? 'Send reset link'
                          : 'Sign in'
                  }
                  onPress={handleSubmit}
                />

                {mode === 'signIn' && (
                  <>
                    <TextButton
                      label="Forgot password?"
                      onPress={() => changeMode('forgotPassword')}
                    />
                    <TextButton
                      label="Create an account"
                      onPress={() => changeMode('signUp')}
                    />
                  </>
                )}
                {mode !== 'signIn' && (
                  <TextButton label="Back to sign in" onPress={() => changeMode('signIn')} />
                )}
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function ActionButton({
  disabled,
  label,
  onPress,
}: {
  disabled: boolean;
  label: string;
  onPress: () => void | Promise<void>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryButton,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}>
      {disabled && <ActivityIndicator color="#FFFFFF" size="small" />}
      <Text style={styles.primaryButtonText}>{label}</Text>
    </Pressable>
  );
}

function TextButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.textButton}>
      <Text style={styles.textButtonLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardAvoider: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  form: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 420,
    gap: 12,
  },
  brand: {
    color: '#111111',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  title: {
    color: '#111111',
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  body: {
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
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  textButtonLabel: {
    color: '#222222',
    fontSize: 15,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  error: {
    backgroundColor: '#FFF0F0',
    borderRadius: 8,
    color: '#9B1C1C',
    padding: 12,
  },
  feedback: {
    backgroundColor: '#EEF8F0',
    borderRadius: 8,
    color: '#185C2C',
    padding: 12,
  },
  notice: {
    backgroundColor: '#FFF7E5',
    borderRadius: 8,
    color: '#684A00',
    padding: 12,
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.6,
  },
});
