# Component rules

- Use the shared components in `helti/` (`AppButton`, `AppText`, `AppTextInput`, `AppFeedback`, `AppScreen`) and export new shared components from `helti/index.ts`.
- Style with the Paper theme: `useTheme<HeltiTheme>()` from `react-native-paper`, then `theme.helti.colors`, `spacing`, `radius`, and `typography`. Don't hard-code colors.
- `themed-text.tsx`, `themed-view.tsx`, `hint-row.tsx`, `web-badge.tsx`, `animated-icon*`, `external-link.tsx`, and `ui/collapsible.tsx` are Expo starter code (see #15). Don't use them in new code.
- Keep touch targets at least 48px high, and set `accessibilityLabel` on inputs and icon-only buttons.
