import type { PropsWithChildren } from 'react';
import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Surface, useTheme } from 'react-native-paper';

import type { HeltiTheme } from '@/paper-theme';

export type AppScreenProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
}>;

export function AppScreen({ children, style }: AppScreenProps) {
  const theme = useTheme<HeltiTheme>();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <Surface elevation={0} style={[styles.surface, style]}>
        {children}
      </Surface>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  surface: {
    flex: 1,
  },
});
