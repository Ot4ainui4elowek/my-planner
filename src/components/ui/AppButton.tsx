import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';

export type AppButtonVariant = 'primary' | 'secondary' | 'danger';

interface AppButtonInputs {
  label: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  disabled?: boolean;
  compact?: boolean;
}

export function AppButton({ label, onPress, variant = 'primary', disabled = false, compact = false }: AppButtonInputs) {
  const { colors } = useTheme();

  const surface =
    variant === 'primary'
      ? { backgroundColor: colors.primary, borderColor: colors.primary }
      : variant === 'danger'
        ? { backgroundColor: colors.danger, borderColor: colors.danger }
        : { backgroundColor: 'transparent', borderColor: colors.border };
  const labelColor = variant === 'secondary' ? colors.text : colors.onPrimary;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[sheet.base, compact && sheet.compact, surface, disabled && sheet.disabled]}
    >
      <Text style={[sheet.label, compact && sheet.labelCompact, { color: labelColor }]}>{label}</Text>
    </Pressable>
  );
}

const sheet = StyleSheet.create({
  base: {
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
  },
  compact: { paddingVertical: spacing.sm - 2, paddingHorizontal: spacing.sm + 2 },
  disabled: { opacity: 0.45 },
  label: { fontSize: 15, fontWeight: '600' },
  labelCompact: { fontSize: 13 },
});
