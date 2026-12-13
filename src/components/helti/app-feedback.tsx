import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import { Surface, Text as PaperText, useTheme } from 'react-native-paper';

import type { HeltiTheme } from '@/paper-theme';

export type AppFeedbackVariant = 'info' | 'success' | 'warning' | 'error';

export type AppFeedbackProps = {
  message: ReactNode;
  variant?: AppFeedbackVariant;
};

export function AppFeedback({ message, variant = 'info' }: AppFeedbackProps) {
  const theme = useTheme<HeltiTheme>();
  const isUrgent = variant === 'warning' || variant === 'error';
  const palette = theme.helti.colors;
  const stylesByVariant = {
    info: { backgroundColor: palette.backgroundElement, color: palette.textSecondary },
    success: { backgroundColor: palette.successSurface, color: palette.successOnSurface },
    warning: { backgroundColor: palette.warningSurface, color: palette.warningOnSurface },
    error: { backgroundColor: palette.errorSurface, color: palette.errorOnSurface },
  };
  const colors = stylesByVariant[variant];

  useEffect(() => {
    if (Platform.OS === 'ios' && typeof message === 'string') {
      AccessibilityInfo.announceForAccessibility(message);
    }
  }, [message, variant]);

  return (
    <Surface
      accessible
      accessibilityRole={isUrgent ? 'alert' : undefined}
      accessibilityLiveRegion={
        Platform.OS === 'android' ? (isUrgent ? 'assertive' : 'polite') : undefined
      }
      elevation={0}
      style={{
        backgroundColor: colors.backgroundColor,
        borderRadius: theme.helti.radius.feedback,
        padding: theme.helti.spacing.three,
      }}>
      <PaperText variant="bodyMedium" style={{ color: colors.color }}>
        {message}
      </PaperText>
    </Surface>
  );
}
