import type { ComponentProps } from 'react';
import { View } from 'react-native';
import { HelperText, TextInput as PaperTextInput, useTheme } from 'react-native-paper';

import type { HeltiTheme } from '@/paper-theme';

export type AppTextInputProps = Omit<
  ComponentProps<typeof PaperTextInput>,
  'error' | 'mode' | 'theme'
> & {
  helperText?: string;
  errorText?: string;
};

export function AppTextInput({
  disabled,
  errorText,
  helperText,
  outlineStyle,
  ...props
}: AppTextInputProps) {
  const theme = useTheme<HeltiTheme>();
  const message = errorText || helperText;
  // Paper ignores outlineColor when disabled (and hides the outline in dark mode), so set it here.
  const disabledOutline = disabled ? { borderColor: theme.helti.colors.borderDisabled } : undefined;

  return (
    <View>
      <PaperTextInput
        {...props}
        disabled={disabled}
        mode="outlined"
        error={Boolean(errorText)}
        outlineStyle={[{ borderRadius: theme.helti.radius.input }, disabledOutline, outlineStyle]}
      />
      {message && (
        <HelperText type={errorText ? 'error' : 'info'} visible padding="none">
          {message}
        </HelperText>
      )}
    </View>
  );
}
