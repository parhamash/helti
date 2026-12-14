import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { AppButton, AppFeedback } from '@/components/helti';
import { authService } from '@/features/auth/auth-service';
import { getEmailConfirmationRedirectUrl } from '@/lib/auth-links';
import { getErrorMessage } from '@/lib/errors';
import { signUpSchema, type SignUpFormValues } from '@/features/auth/schemas';

import { AuthTextField } from './auth-text-field';

type SignUpFormProps = {
  onPendingVerification: (email: string) => void;
};

export function SignUpForm({ onPendingVerification }: SignUpFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { control, handleSubmit } = useForm<SignUpFormValues>({
    defaultValues: { email: '', password: '', confirmPassword: '' },
    resolver: zodResolver(signUpSchema),
  });

  async function submit(values: SignUpFormValues) {
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const session = await authService.signUp(
        values.email,
        values.password,
        getEmailConfirmationRedirectUrl(),
      );
      if (!session) onPendingVerification(values.email);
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
        autoComplete="new-password"
        control={control}
        label="Password"
        name="password"
        placeholder="At least 8 characters"
        secureTextEntry
        textContentType="newPassword"
      />
      <AuthTextField
        autoCapitalize="none"
        autoComplete="new-password"
        control={control}
        label="Confirm password"
        name="confirmPassword"
        placeholder="Re-enter your password"
        secureTextEntry
        textContentType="newPassword"
      />
      <AppButton
        loading={isSubmitting}
        onPress={() => {
          void handleSubmit(submit)();
        }}
        style={{ marginTop: 8 }}>
        {isSubmitting ? 'Creating account…' : 'Create account'}
      </AppButton>
    </>
  );
}
