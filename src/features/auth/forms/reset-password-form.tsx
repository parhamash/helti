import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { AppButton, AppFeedback } from '@/components/helti';
import { authService } from '@/features/auth/auth-service';
import { resetPasswordSchema, type ResetPasswordFormValues } from '@/features/auth/schemas';
import { getErrorMessage } from '@/lib/errors';

import { AuthTextField } from './auth-text-field';

type ResetPasswordFormProps = {
  onComplete: () => void;
};

export function ResetPasswordForm({ onComplete }: ResetPasswordFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { control, handleSubmit } = useForm<ResetPasswordFormValues>({
    defaultValues: { password: '', confirmPassword: '' },
    resolver: zodResolver(resetPasswordSchema),
  });

  async function submit(values: ResetPasswordFormValues) {
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      await authService.updatePassword(values.password);
      onComplete();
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
        autoComplete="new-password"
        control={control}
        label="New password"
        name="password"
        placeholder="At least 8 characters"
        secureTextEntry
        textContentType="newPassword"
      />
      <AuthTextField
        autoCapitalize="none"
        autoComplete="new-password"
        control={control}
        label="Confirm new password"
        name="confirmPassword"
        placeholder="Re-enter your password"
        secureTextEntry
        textContentType="newPassword"
      />
      <AppButton
        loading={isSubmitting}
        onPress={() => {
          void handleSubmit(submit)();
        }}>
        {isSubmitting ? 'Updating password…' : 'Update password'}
      </AppButton>
    </>
  );
}
