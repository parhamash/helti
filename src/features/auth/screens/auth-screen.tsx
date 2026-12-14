import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { AppButton, AppFeedback, AppScreen, AppText } from '@/components/helti';
import { ForgotPasswordForm } from '@/features/auth/forms/forgot-password-form';
import { PendingVerificationForm } from '@/features/auth/forms/pending-verification-form';
import { SignInForm } from '@/features/auth/forms/sign-in-form';
import { SignUpForm } from '@/features/auth/forms/sign-up-form';
import { useAuth } from '@/providers/auth-provider';

type AuthMode = 'signIn' | 'signUp' | 'forgotPassword' | 'pendingVerification';

export function AuthScreen() {
  const { initializationError, notice, clearNotice } = useAuth();
  const [mode, setMode] = useState<AuthMode>('signIn');
  const [pendingEmail, setPendingEmail] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setFeedback(null);
    clearNotice();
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
            {initializationError && <AppFeedback variant="error" message={initializationError} />}
            {notice && <AppFeedback variant="warning" message={notice} />}
            {feedback && <AppFeedback variant="success" message={feedback} />}

            {mode === 'signIn' && (
              <SignInForm
                onForgotPassword={() => changeMode('forgotPassword')}
                onPendingVerification={(email) => {
                  setPendingEmail(email);
                  changeMode('pendingVerification');
                  setFeedback('Verify your email before signing in. You can resend the confirmation below.');
                }}
                onSignUp={() => changeMode('signUp')}
              />
            )}
            {mode === 'signUp' && (
              <>
                <SignUpForm
                  onPendingVerification={(email) => {
                    setPendingEmail(email);
                    changeMode('pendingVerification');
                    setFeedback('Check your email for a confirmation link before signing in.');
                  }}
                />
                <AppButton variant="text" onPress={() => changeMode('signIn')}>
                  Back to sign in
                </AppButton>
              </>
            )}
            {mode === 'forgotPassword' && (
              <ForgotPasswordForm
                onBack={() => changeMode('signIn')}
                onFeedback={setFeedback}
              />
            )}
            {mode === 'pendingVerification' && (
              <>
                <AppText variant="body" style={styles.centeredText}>
                  If the address below is awaiting verification, open its confirmation link on this
                  device to verify your account.
                </AppText>
                <PendingVerificationForm
                  email={pendingEmail}
                  onBack={() => changeMode('signIn')}
                  onFeedback={setFeedback}
                />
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
});
