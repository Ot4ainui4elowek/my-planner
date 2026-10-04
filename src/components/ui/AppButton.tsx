import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';

export type AppButtonVariant = 'primary' | 'secondary' | 'danger';
export type IconName = keyof typeof Ionicons.glyphMap;

interface AppButtonInputs {
  label: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  icon?: IconName;
  disabled?: boolean;
  compact?: boolean;
}

export function AppButton({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  compact = false,
}: AppButtonInputs) {
  const { colors } = useTheme();

  const surface =
    variant === 'primary'
      ? { backgroundColor: colors.primary, borderColor: colors.primary }
      : variant === 'danger'
        ? { backgroundColor: colors.danger, borderColor: colors.danger }
        : { backgroundColor: colors.card, borderColor: colors.border };
  const labelColor = variant === 'secondary' ? colors.text : colors.onPrimary;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[sheet.base, compact && sheet.compact, surface, disabled && sheet.disabled]}
    >
      {!!icon && <Ionicons name={icon} size={compact ? 16 : 20} color={labelColor} />}
      <Text style={[sheet.label, compact && sheet.labelCompact, { color: labelColor }]}>{label}</Text>
    </Pressable>
  );
}

const sheet = StyleSheet.create({
  base: {
    flexDirection: 'row',
    gap: spacing.sm - 2,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm + 6,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compact: { paddingVertical: spacing.sm - 1, paddingHorizontal: spacing.sm + 4 },
  disabled: { opacity: 0.45 },
  label: { fontSize: 15, fontWeight: '700' },
  labelCompact: { fontSize: 13 },
});
