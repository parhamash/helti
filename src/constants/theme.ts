import '@/global.css';

import { Platform } from 'react-native';

// Accent candidates from the Penpot design system (`docs/design.md`).
// To change the app's accent, change `ActiveAccent`; each mode keeps AA contrast for its text color.
export const AccentPalettes = {
  volt: {
    light: { accent: '#4D7C0F', onAccent: '#FFFFFF' },
    dark: { accent: '#C6F432', onAccent: '#000000' },
  },
  ignite: {
    light: { accent: '#C2410C', onAccent: '#FFFFFF' },
    dark: { accent: '#FF7A45', onAccent: '#000000' },
  },
  violet: {
    light: { accent: '#7C3AED', onAccent: '#FFFFFF' },
    dark: { accent: '#A78BFA', onAccent: '#000000' },
  },
} as const;

export type AccentName = keyof typeof AccentPalettes;

export const ActiveAccent: AccentName = 'volt';

const accent = AccentPalettes[ActiveAccent];

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
    primary: '#111111',
    onPrimary: '#FFFFFF',
    accent: accent.light.accent,
    onAccent: accent.light.onAccent,
    border: '#8B8D98',
    borderDisabled: '#B8B8B8',
    disabled: '#737373',
    success: '#185C2C',
    successSurface: '#EEF8F0',
    successOnSurface: '#185C2C',
    warning: '#684A00',
    warningSurface: '#FFF7E5',
    warningOnSurface: '#684A00',
    error: '#9B1C1C',
    onError: '#FFFFFF',
    errorSurface: '#FFF0F0',
    errorOnSurface: '#9B1C1C',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
    primary: '#FFFFFF',
    onPrimary: '#000000',
    accent: accent.dark.accent,
    onAccent: accent.dark.onAccent,
    border: '#60646C',
    borderDisabled: '#45484E',
    disabled: '#B0B4BA',
    success: '#8ED99A',
    successSurface: '#153E20',
    successOnSurface: '#C7F5CD',
    warning: '#F3CC7A',
    warningSurface: '#3E300B',
    warningOnSurface: '#FFE2A4',
    error: '#FFB4AB',
    onError: '#690005',
    errorSurface: '#690005',
    errorOnSurface: '#FFB4AB',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;
export type ColorScheme = keyof typeof Colors;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'sans-serif',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

// Existing 4-point spacing scale, with a 2-point half-step.
export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  input: 10,
  button: 10,
  surface: 12,
  feedback: 8,
} as const;

export const Typography = {
  display: { fontSize: 32, lineHeight: 40, fontWeight: '700' },
  title: { fontSize: 26, lineHeight: 32, fontWeight: '700' },
  heading: { fontSize: 20, lineHeight: 28, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '400' },
  button: { fontSize: 16, lineHeight: 24, fontWeight: '600' },
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
