import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';
import { TaskCounts } from '../../utils/task';

interface ProgressSummaryInputs {
  counts: TaskCounts;
}

export function calcCompletionRatio(counts: TaskCounts): number {
  if (counts.total === 0) return 0;
  return Math.min(1, Math.max(0, counts.completed / counts.total));
}

export function ProgressSummary({ counts }: ProgressSummaryInputs) {
  const { colors } = useTheme();
  const ratio = calcCompletionRatio(counts);
  const fillRatio = useSharedValue(ratio);

  useEffect(() => {
    fillRatio.value = withTiming(ratio, { duration: 500 });
  }, [ratio, fillRatio]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${fillRatio.value * 100}%`,
  }));

  return (
    <View style={[sheet.box, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={sheet.captionRow}>
        <View style={sheet.titleGroup}>
          <Ionicons name="trending-up" size={18} color={colors.primary} />
          <Text style={[sheet.caption, { color: colors.text }]}>Прогресс</Text>
        </View>
        <Text style={[sheet.percent, { color: colors.primary }]}>{Math.round(ratio * 100)}%</Text>
      </View>
      <View style={[sheet.track, { backgroundColor: colors.primarySoft }]}>
        <Animated.View style={[sheet.fill, { backgroundColor: colors.primary }, fillStyle]} />
      </View>
      <Text style={[sheet.hint, { color: colors.textMuted }]}>
        Выполнено {counts.completed} из {counts.total}
      </Text>
    </View>
  );
}

const sheet = StyleSheet.create({
  box: { borderRadius: radius.md, padding: spacing.md, gap: spacing.sm, borderWidth: 1 },
  captionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  titleGroup: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm - 2 },
  caption: { fontSize: 15, fontWeight: '700' },
  percent: { fontSize: 18, fontWeight: '800' },
  track: { height: 10, borderRadius: 5, overflow: 'hidden' },
  fill: { height: 10, borderRadius: 5 },
  hint: { fontSize: 12 },
});
