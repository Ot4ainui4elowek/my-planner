import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../theme/spacing';

interface LoadingStateInputs {
  label?: string;
  fill?: boolean;
}

export function LoadingState({ label, fill = false }: LoadingStateInputs) {
  const { colors } = useTheme();
  return (
    <View style={[sheet.box, fill && sheet.fill]}>
      <ActivityIndicator size="large" color={colors.primary} />
      {!!label && <Text style={{ color: colors.textMuted }}>{label}</Text>}
    </View>
  );
}

const sheet = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.lg },
  fill: { flex: 1 },
});
