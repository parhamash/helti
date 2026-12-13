import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { Surface, Text as PaperText, useTheme } from 'react-native-paper';

import { Radius, Spacing } from '@/constants/theme';
import type { HeltiTheme } from '@/paper-theme';

export type AppFeedbackVariant = 'info' | 'success' | 'warning' | 'error';

export type AppFeedbackProps = {
  message: ReactNode;
  variant?: AppFeedbackVariant;
};

export function AppFeedback({ message, variant = 'info' }: AppFeedbackProps) {
  const theme = useTheme<HeltiTheme>();
  const palette = theme.helti.colors;
  const stylesByVariant = {
    info: { backgroundColor: palette.backgroundElement, color: palette.textSecondary },
    success: { backgroundColor: palette.successSurface, color: palette.successOnSurface },
    warning: { backgroundColor: palette.warningSurface, color: palette.warningOnSurface },
    error: { backgroundColor: palette.errorSurface, color: palette.errorOnSurface },
  };
  const colors = stylesByVariant[variant];

  return (
    <Surface
      accessibilityRole="alert"
      elevation={0}
      style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
      <PaperText variant="bodyMedium" style={{ color: colors.color }}>
        {message}
      </PaperText>
    </Surface>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Radius.feedback,
    padding: Spacing.three,
  },
});
