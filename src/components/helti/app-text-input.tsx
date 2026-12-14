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

export function AppTextInput({ errorText, helperText, outlineStyle, ...props }: AppTextInputProps) {
  const theme = useTheme<HeltiTheme>();
  const message = errorText || helperText;

  return (
    <View>
      <PaperTextInput
        {...props}
        mode="outlined"
        error={Boolean(errorText)}
        outlineStyle={[{ borderRadius: theme.helti.radius.input }, outlineStyle]}
      />
      {message && (
        <HelperText type={errorText ? 'error' : 'info'} visible padding="none">
          {message}
        </HelperText>
      )}
    </View>
  );
}
