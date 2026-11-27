import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';
import { enterFade } from '../../theme/motion';
import { radius, spacing } from '../../theme/spacing';
import { typo } from '../../theme/typography';
import { AppButton, IconName } from './AppButton';

interface EmptyStateInputs {
  icon?: IconName;
  title: string;
  description?: string;
  actionLabel?: string;
  actionIcon?: IconName;
  onAction?: () => void;
}

export function EmptyState({ icon, title, description, actionLabel, actionIcon, onAction }: EmptyStateInputs) {
  const { colors } = useTheme();
  return (
    <Animated.View entering={enterFade} style={sheet.box}>
      {!!icon && (
        <View style={[sheet.iconTile, { borderColor: colors.border, backgroundColor: colors.card }]}>
          <Ionicons name={icon} size={28} color={colors.primary} />
        </View>
      )}
      <Text style={[typo.title, sheet.center, { color: colors.text }]}>{title}</Text>
      {!!description && <Text style={[sheet.description, { color: colors.textMuted }]}>{description}</Text>}
      {!!actionLabel && !!onAction && (
        <View style={sheet.action}>
          <AppButton icon={actionIcon} label={actionLabel} onPress={onAction} />
        </View>
      )}
    </Animated.View>
  );
}

const sheet = StyleSheet.create({
  box: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl, paddingHorizontal: spacing.lg },
  iconTile: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  center: { textAlign: 'center' },
  description: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  action: { alignSelf: 'stretch', marginTop: spacing.sm },
});
