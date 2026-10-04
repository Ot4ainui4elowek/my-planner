import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';

interface AppInputInputs extends Omit<TextInputProps, 'style'> {
  label: string;
  errorText?: string;
}

export function AppInput({ label, errorText, ...inputRest }: AppInputInputs) {
  const { colors } = useTheme();
  return (
    <View style={sheet.wrapper}>
      <Text style={[sheet.label, { color: colors.textMuted }]}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.textMuted}
        {...inputRest}
        style={[
          sheet.field,
          { borderColor: errorText ? colors.danger : colors.border, color: colors.text, backgroundColor: colors.card },
        ]}
      />
      {!!errorText && <Text style={[sheet.error, { color: colors.danger }]}>{errorText}</Text>}
    </View>
  );
}

const sheet = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  label: { fontSize: 13, fontWeight: '600' },
  field: {
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md - 2,
    paddingVertical: spacing.sm + 4,
    fontSize: 15,
  },
  error: { fontSize: 12 },
});
