import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';
import { Surface, Text as PaperText, useTheme } from 'react-native-paper';

import type { HeltiTheme } from '@/paper-theme';

export type AppFeedbackVariant = 'info' | 'success' | 'warning' | 'error';

const icons: Record<AppFeedbackVariant, SymbolViewProps['name']> = {
  info: { ios: 'info.circle', android: 'info', web: 'info' },
  success: { ios: 'checkmark.circle', android: 'check_circle', web: 'check_circle' },
  warning: { ios: 'exclamationmark.triangle', android: 'warning', web: 'warning' },
  error: { ios: 'xmark.octagon', android: 'error', web: 'error' },
};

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
      <View style={[styles.row, { gap: theme.helti.spacing.two }]}>
        {/* The icon repeats the message type for sighted users; screen readers read the message. */}
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <SymbolView name={icons[variant]} size={20} tintColor={colors.color} />
        </View>
        <PaperText variant="bodyMedium" style={[styles.message, { color: colors.color }]}>
          {message}
        </PaperText>
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'flex-start',
    flexDirection: 'row',
  },
  message: {
    flex: 1,
  },
});
