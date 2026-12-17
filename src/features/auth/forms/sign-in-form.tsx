import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { AppButton, AppFeedback } from '@/components/helti';
import { authService } from '@/features/auth/auth-service';
import { signInSchema, type SignInFormValues } from '@/features/auth/schemas';
import { getErrorMessage } from '@/lib/errors';

import { AuthTextField } from './auth-text-field';

type SignInFormProps = {
  onForgotPassword: () => void;
  onPendingVerification: (email: string) => void;
  onSignUp: () => void;
};

export function SignInForm({
  onForgotPassword,
  onPendingVerification,
  onSignUp,
}: SignInFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { control, handleSubmit } = useForm<SignInFormValues>({
    defaultValues: { email: '', password: '' },
    resolver: zodResolver(signInSchema),
  });

  async function submit(values: SignInFormValues) {
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const result = await authService.signIn(values.email, values.password);
      if (result === 'email-not-confirmed') {
        onPendingVerification(values.email);
      }
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      {errorMessage && <AppFeedback variant="error" message={errorMessage} />}
      <AuthTextField
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        control={control}
        keyboardType="email-address"
        label="Email"
        name="email"
        placeholder="you@example.com"
        textContentType="emailAddress"
      />
      <AuthTextField
        autoCapitalize="none"
        autoComplete="current-password"
        control={control}
        label="Password"
        name="password"
        placeholder="Password"
        secureTextEntry
        textContentType="password"
      />
      <AppButton
        loading={isSubmitting}
        onPress={() => {
          void handleSubmit(submit)();
        }}
        style={{ marginTop: 8 }}>
        {isSubmitting ? 'Signing in…' : 'Sign in'}
      </AppButton>
      <AppButton variant="text" onPress={onForgotPassword}>
        Forgot password?
      </AppButton>
      <AppButton variant="text" onPress={onSignUp}>
        Create an account
      </AppButton>
    </>
  );
}
