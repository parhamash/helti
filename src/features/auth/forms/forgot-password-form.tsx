import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { AppButton, AppFeedback } from '@/components/helti';
import { authService } from '@/features/auth/auth-service';
import { emailFormSchema, type EmailFormValues } from '@/features/auth/schemas';
import { getPasswordResetRedirectUrl } from '@/lib/auth-links';
import { getErrorMessage } from '@/lib/errors';

import { AuthTextField } from './auth-text-field';

type ForgotPasswordFormProps = {
  onBack: () => void;
  onFeedback: (message: string) => void;
};

export function ForgotPasswordForm({ onBack, onFeedback }: ForgotPasswordFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { control, handleSubmit } = useForm<EmailFormValues>({
    defaultValues: { email: '' },
    resolver: zodResolver(emailFormSchema),
  });

  async function submit(values: EmailFormValues) {
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      await authService.requestPasswordReset(values.email, getPasswordResetRedirectUrl());
      onFeedback('If an account exists for this address, password reset instructions have been sent.');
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
      <AppButton
        loading={isSubmitting}
        onPress={() => {
          void handleSubmit(submit)();
        }}
        style={{ marginTop: 8 }}>
        {isSubmitting ? 'Sending…' : 'Send reset link'}
      </AppButton>
      <AppButton variant="text" onPress={onBack}>
        Back to sign in
      </AppButton>
    </>
  );
}
