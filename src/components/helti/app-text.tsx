import type { ComponentProps } from 'react';
import { Text as PaperText, useTheme } from 'react-native-paper';

import type { HeltiTheme } from '@/paper-theme';

export type AppTextVariant = keyof HeltiTheme['helti']['typography'];

export type AppTextTone =
  | 'text'
  | 'textSecondary'
  | 'primary'
  | 'success'
  | 'warning'
  | 'error'
  | 'disabled';

export type AppTextProps = Omit<ComponentProps<typeof PaperText>, 'theme' | 'variant'> & {
  variant?: AppTextVariant;
  tone?: AppTextTone;
};

export function AppText({ style, tone = 'text', variant = 'body', ...props }: AppTextProps) {
  const theme = useTheme<HeltiTheme>();
  const colors = {
    text: theme.helti.colors.text,
    textSecondary: theme.helti.colors.textSecondary,
    primary: theme.helti.colors.primary,
    success: theme.helti.colors.success,
    warning: theme.helti.colors.warning,
    error: theme.helti.colors.error,
    disabled: theme.helti.colors.disabled,
  };

  return (
    <PaperText
      {...props}
      style={[theme.helti.typography[variant], { color: colors[tone] }, style]}
    />
  );
}
