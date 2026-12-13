import type { PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { HeltiThemes } from '@/paper-theme';

export function ThemeProvider({ children }: PropsWithChildren) {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? HeltiThemes.dark : HeltiThemes.light;

  return <PaperProvider theme={theme}>{children}</PaperProvider>;
}
