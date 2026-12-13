import type { ComponentProps } from 'react';
import { StyleSheet } from 'react-native';
import { Button as PaperButton, useTheme } from 'react-native-paper';

import type { HeltiTheme } from '@/paper-theme';

export type AppButtonVariant = 'primary' | 'secondary' | 'text';

export type AppButtonProps = Omit<ComponentProps<typeof PaperButton>, 'mode' | 'theme'> & {
  variant?: AppButtonVariant;
};

const modes = {
  primary: 'contained',
  secondary: 'outlined',
  text: 'text',
} as const;

export function AppButton({
  contentStyle,
  disabled,
  loading,
  style,
  variant = 'primary',
  ...props
}: AppButtonProps) {
  const theme = useTheme<HeltiTheme>();

  return (
    <PaperButton
      {...props}
      mode={modes[variant]}
      disabled={Boolean(disabled || loading)}
      loading={loading}
      style={[{ borderRadius: theme.helti.radius.button }, style]}
      contentStyle={[styles.content, contentStyle]}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    minHeight: 48,
  },
});
