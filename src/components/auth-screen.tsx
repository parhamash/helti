import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { AppButton, AppFeedback, AppScreen, AppText, AppTextInput } from '@/components/helti';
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
    <AppScreen>
      <KeyboardAvoidingView
        style={styles.keyboardAvoider}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          <View style={styles.form}>
            <AppText variant="heading" style={styles.centeredText}>
              HELTI
            </AppText>
            <AppText variant="title" style={styles.centeredText}>
              {title}
            </AppText>

            {initializationError && (
              <AppFeedback variant="error" message={initializationError} />
            )}
            {notice && (
              <AppFeedback variant="warning" message={notice} />
            )}
            {errorMessage && (
              <AppFeedback variant="error" message={errorMessage} />
            )}
            {feedback && (
              <AppFeedback variant="success" message={feedback} />
            )}

            {mode === 'pendingVerification' ? (
              <>
                <AppText variant="body" style={styles.centeredText}>
                  Confirmation instructions were sent to {pendingEmail}. Open the link on this
                  device to verify your account.
                </AppText>
                <AppButton loading={isSubmitting} onPress={resendConfirmation}>
                  {isSubmitting ? 'Sending…' : 'Resend confirmation email'}
                </AppButton>
                <AppButton variant="text" onPress={() => changeMode('signIn')}>
                  Back to sign in
                </AppButton>
              </>
            ) : (
              <>
                <AppText variant="label">Email</AppText>
                <AppTextInput
                  autoCapitalize="none"
                  autoComplete="email"
                  autoCorrect={false}
                  keyboardType="email-address"
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  textContentType="emailAddress"
                  value={email}
                />

                {mode !== 'forgotPassword' && (
                  <>
                    <AppText variant="label">Password</AppText>
                    <AppTextInput
                      autoCapitalize="none"
                      autoComplete={mode === 'signUp' ? 'new-password' : 'current-password'}
                      onChangeText={setPassword}
                      placeholder={mode === 'signUp' ? 'At least 8 characters' : 'Password'}
                      secureTextEntry
                      textContentType={mode === 'signUp' ? 'newPassword' : 'password'}
                      value={password}
                    />
                  </>
                )}

                {mode === 'signUp' && (
                  <>
                    <AppText variant="label">Confirm password</AppText>
                    <AppTextInput
                      autoCapitalize="none"
                      autoComplete="new-password"
                      onChangeText={setConfirmPassword}
                      placeholder="Re-enter your password"
                      secureTextEntry
                      textContentType="newPassword"
                      value={confirmPassword}
                    />
                  </>
                )}

                <AppButton
                  loading={isSubmitting}
                  onPress={handleSubmit}
                  style={styles.actionButton}>
                  {isSubmitting
                    ? mode === 'signUp'
                      ? 'Creating account…'
                      : mode === 'forgotPassword'
                        ? 'Sending…'
                        : 'Signing in…'
                    : mode === 'signUp'
                      ? 'Create account'
                      : mode === 'forgotPassword'
                        ? 'Send reset link'
                        : 'Sign in'}
                </AppButton>

                {mode === 'signIn' && (
                  <>
                    <AppButton
                      variant="text"
                      onPress={() => changeMode('forgotPassword')}>
                      Forgot password?
                    </AppButton>
                    <AppButton variant="text" onPress={() => changeMode('signUp')}>
                      Create an account
                    </AppButton>
                  </>
                )}
                {mode !== 'signIn' && (
                  <AppButton variant="text" onPress={() => changeMode('signIn')}>
                    Back to sign in
                  </AppButton>
                )}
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
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  form: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 420,
    gap: 12,
  },
  centeredText: {
    textAlign: 'center',
  },
  actionButton: {
    marginTop: 8,
  },
});
