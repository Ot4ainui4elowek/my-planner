import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../theme/spacing';
import { AppButton, IconName } from './AppButton';

interface EmptyStateInputs {
  icon?: IconName;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon, title, description, actionLabel, onAction }: EmptyStateInputs) {
  const { colors } = useTheme();
  return (
    <View style={sheet.box}>
      {!!icon && (
        <View style={[sheet.iconCircle, { backgroundColor: colors.primarySoft }]}>
          <Ionicons name={icon} size={34} color={colors.primary} />
        </View>
      )}
      <Text style={[sheet.title, { color: colors.text }]}>{title}</Text>
      {!!description && <Text style={[sheet.description, { color: colors.textMuted }]}>{description}</Text>}
      {!!actionLabel && !!onAction && <AppButton label={actionLabel} onPress={onAction} />}
    </View>
  );
}

const sheet = StyleSheet.create({
  box: { alignItems: 'center', gap: spacing.sm, padding: spacing.lg },
  iconCircle: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  description: { fontSize: 14, textAlign: 'center' },
});
