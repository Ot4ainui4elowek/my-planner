import { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';
import { typo } from '../../theme/typography';

interface AppInputInputs extends Omit<TextInputProps, 'style'> {
  label: string;
  errorText?: string;
}

export function AppInput({ label, errorText, onFocus, onBlur, ...inputRest }: AppInputInputs) {
  const { colors } = useTheme();
  const [isFocused, setFocused] = useState(false);
  const frameColor = errorText ? colors.danger : isFocused ? colors.primary : colors.border;

  return (
    <View style={sheet.wrapper}>
      <Text style={[typo.label, { color: colors.textMuted }]}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.ring}
        {...inputRest}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        style={[sheet.field, { borderColor: frameColor, color: colors.text, backgroundColor: colors.card }]}
      />
      {!!errorText && <Text style={[sheet.error, { color: colors.danger }]}>{errorText}</Text>}
    </View>
  );
}

const sheet = StyleSheet.create({
  wrapper: { gap: spacing.sm - 2 },
  field: {
    borderWidth: 1.5,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md - 2,
    minHeight: 50,
    fontSize: 15,
  },
  error: { fontSize: 12, fontWeight: '600' },
});
