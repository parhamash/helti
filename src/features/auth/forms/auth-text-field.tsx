import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { AppText, AppTextInput } from '@/components/helti';
import type { AppTextInputProps } from '@/components/helti';

type AuthTextFieldProps<TFieldValues extends FieldValues> = Pick<
  AppTextInputProps,
  | 'autoCapitalize'
  | 'autoComplete'
  | 'autoCorrect'
  | 'accessibilityLabel'
  | 'keyboardType'
  | 'placeholder'
  | 'secureTextEntry'
  | 'textContentType'
> & {
  control: Control<TFieldValues>;
  label: string;
  name: FieldPath<TFieldValues>;
};

export function AuthTextField<TFieldValues extends FieldValues>({
  autoCapitalize,
  autoComplete,
  autoCorrect,
  control,
  keyboardType,
  label,
  name,
  placeholder,
  secureTextEntry,
  textContentType,
}: AuthTextFieldProps<TFieldValues>) {
  return (
    <>
      <AppText variant="label">{label}</AppText>
      <Controller
        control={control}
        name={name}
        render={({ field, fieldState }) => (
          <AppTextInput
            autoCapitalize={autoCapitalize}
            autoComplete={autoComplete}
            autoCorrect={autoCorrect}
            accessibilityLabel={label}
            errorText={fieldState.error?.message}
            keyboardType={keyboardType}
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            placeholder={placeholder}
            secureTextEntry={secureTextEntry}
            textContentType={textContentType}
            value={typeof field.value === 'string' ? field.value : ''}
          />
        )}
      />
    </>
  );
}
