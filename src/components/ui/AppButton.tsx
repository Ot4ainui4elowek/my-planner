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
        ? { backgroundColor: 'transparent', borderColor: colors.danger }
        : { backgroundColor: colors.card, borderColor: colors.border };
  const labelColor =
    variant === 'secondary' ? colors.text : variant === 'danger' ? colors.danger : colors.onPrimary;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        sheet.base,
        compact && sheet.compact,
        surface,
        pressed && sheet.pressed,
        disabled && sheet.disabled,
      ]}
    >
      {!!icon && <Ionicons name={icon} size={compact ? 15 : 18} color={labelColor} />}
      <Text style={[sheet.label, compact && sheet.labelCompact, { color: labelColor }]}>{label}</Text>
    </Pressable>
  );
}

const sheet = StyleSheet.create({
  base: {
    flexDirection: 'row',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderRadius: radius.sm,
    minHeight: 50,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compact: { minHeight: 34, paddingHorizontal: spacing.sm + 4 },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.4 },
  label: { fontSize: 15, fontWeight: '700', letterSpacing: 0.2 },
  labelCompact: { fontSize: 13 },
});
