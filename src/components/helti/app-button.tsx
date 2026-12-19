import type { ComponentProps } from 'react';
import { StyleSheet } from 'react-native';
import { Button as PaperButton, useTheme } from 'react-native-paper';

import type { HeltiTheme } from '@/paper-theme';

export type AppButtonVariant = 'primary' | 'accent' | 'secondary' | 'text';

export type AppButtonProps = Omit<ComponentProps<typeof PaperButton>, 'mode' | 'theme'> & {
  variant?: AppButtonVariant;
};

const modes = {
  primary: 'contained',
  accent: 'contained',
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
  const isDisabled = Boolean(disabled || loading);
  const accentColors =
    variant === 'accent'
      ? { buttonColor: theme.helti.colors.accent, textColor: theme.helti.colors.onAccent }
      : undefined;
  // Paper's disabled outline is nearly invisible, so use the theme's stronger disabled border.
  const disabledOutline =
    variant === 'secondary' && isDisabled
      ? { borderColor: theme.helti.colors.borderDisabled }
      : undefined;

  return (
    <PaperButton
      {...accentColors}
      {...props}
      mode={modes[variant]}
      disabled={isDisabled}
      loading={loading}
      style={[{ borderRadius: theme.helti.radius.button }, disabledOutline, style]}
      contentStyle={[styles.content, contentStyle]}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    minHeight: 48,
  },
});
