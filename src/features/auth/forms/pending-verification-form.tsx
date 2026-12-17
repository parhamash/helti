import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { AppButton, AppFeedback } from '@/components/helti';
import { authService } from '@/features/auth/auth-service';
import { emailFormSchema, type EmailFormValues } from '@/features/auth/schemas';
import { getEmailConfirmationRedirectUrl } from '@/lib/auth-links';
import { getErrorMessage } from '@/lib/errors';

import { AuthTextField } from './auth-text-field';

type PendingVerificationFormProps = {
  email: string;
  onBack: () => void;
  onFeedback: (message: string) => void;
};

export function PendingVerificationForm({
  email,
  onBack,
  onFeedback,
}: PendingVerificationFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { control, handleSubmit } = useForm<EmailFormValues>({
    defaultValues: { email },
    resolver: zodResolver(emailFormSchema),
  });

  async function submit(values: EmailFormValues) {
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      await authService.resendConfirmation(values.email, getEmailConfirmationRedirectUrl());
      onFeedback('If this account is waiting for verification, a new confirmation email has been sent.');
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
        }}>
        {isSubmitting ? 'Sending…' : 'Resend confirmation email'}
      </AppButton>
      <AppButton variant="text" onPress={onBack}>
        Back to sign in
      </AppButton>
    </>
  );
}
