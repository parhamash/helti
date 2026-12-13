import {
  configureFonts,
  MD3DarkTheme,
  MD3LightTheme,
  type MD3Theme,
} from 'react-native-paper';

import { Colors, Fonts, Radius, Spacing, Typography, type ColorScheme } from '@/constants/theme';

export type HeltiTheme = MD3Theme & {
  helti: {
    colors: (typeof Colors)[ColorScheme];
    spacing: typeof Spacing;
    radius: typeof Radius;
    typography: typeof Typography;
  };
};

const systemFonts = configureFonts({
  config: { fontFamily: Fonts.sans ?? 'sans-serif' },
});

const fonts: MD3Theme['fonts'] = {
  ...systemFonts,
  displayLarge: { ...systemFonts.displayLarge, ...Typography.display },
  headlineLarge: { ...systemFonts.headlineLarge, ...Typography.title },
  titleLarge: { ...systemFonts.titleLarge, ...Typography.heading },
  bodyLarge: { ...systemFonts.bodyLarge, ...Typography.body },
  bodyMedium: { ...systemFonts.bodyMedium, ...Typography.label },
  bodySmall: { ...systemFonts.bodySmall, ...Typography.caption },
  labelLarge: { ...systemFonts.labelLarge, ...Typography.button },
};

function createTheme(scheme: ColorScheme, baseTheme: MD3Theme): HeltiTheme {
  const palette = Colors[scheme];

  return {
    ...baseTheme,
    dark: scheme === 'dark',
    roundness: Radius.button,
    colors: {
      ...baseTheme.colors,
      primary: palette.primary,
      onPrimary: palette.onPrimary,
      primaryContainer: palette.backgroundSelected,
      onPrimaryContainer: palette.text,
      secondary: palette.textSecondary,
      onSecondary: palette.background,
      secondaryContainer: palette.backgroundElement,
      onSecondaryContainer: palette.text,
      tertiary: palette.textSecondary,
      onTertiary: palette.background,
      tertiaryContainer: palette.backgroundSelected,
      onTertiaryContainer: palette.text,
      background: palette.background,
      onBackground: palette.text,
      surface: palette.background,
      onSurface: palette.text,
      surfaceVariant: palette.backgroundElement,
      onSurfaceVariant: palette.textSecondary,
      surfaceDisabled: palette.backgroundElement,
      onSurfaceDisabled: palette.disabled,
      error: palette.error,
      onError: palette.onError,
      errorContainer: palette.errorSurface,
      onErrorContainer: palette.errorOnSurface,
      outline: palette.border,
      outlineVariant: palette.backgroundSelected,
      inverseSurface: palette.text,
      inverseOnSurface: palette.background,
      inversePrimary: palette.primary,
      elevation: {
        ...baseTheme.colors.elevation,
        level1: palette.backgroundElement,
        level2: palette.backgroundElement,
        level3: palette.backgroundElement,
        level4: palette.backgroundSelected,
        level5: palette.backgroundSelected,
      },
    },
    fonts,
    helti: {
      colors: palette,
      spacing: Spacing,
      radius: Radius,
      typography: Typography,
    },
  };
}

export const HeltiThemes = {
  light: createTheme('light', MD3LightTheme),
  dark: createTheme('dark', MD3DarkTheme),
} satisfies Record<ColorScheme, HeltiTheme>;
