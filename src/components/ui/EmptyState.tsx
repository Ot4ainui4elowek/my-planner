import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../theme/spacing';
import { AppButton } from './AppButton';

interface EmptyStateInputs {
  icon?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon, title, description, actionLabel, onAction }: EmptyStateInputs) {
  const { colors } = useTheme();
  return (
    <View style={sheet.box}>
      {!!icon && <Text style={sheet.icon}>{icon}</Text>}
      <Text style={[sheet.title, { color: colors.text }]}>{title}</Text>
      {!!description && <Text style={[sheet.description, { color: colors.textMuted }]}>{description}</Text>}
      {!!actionLabel && !!onAction && <AppButton label={actionLabel} onPress={onAction} />}
    </View>
  );
}

const sheet = StyleSheet.create({
  box: { alignItems: 'center', gap: spacing.sm, padding: spacing.lg },
  icon: { fontSize: 36 },
  title: { fontSize: 18, fontWeight: '600', textAlign: 'center' },
  description: { fontSize: 14, textAlign: 'center' },
});
