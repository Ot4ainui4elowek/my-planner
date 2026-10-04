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
    <View style={[sheet.box, { backgroundColor: colors.card }]}>
      <View style={sheet.captionRow}>
        <Text style={[sheet.caption, { color: colors.text }]}>Прогресс</Text>
        <Text style={[sheet.caption, { color: colors.textMuted }]}>
          {counts.completed} из {counts.total} · {Math.round(ratio * 100)}%
        </Text>
      </View>
      <View style={[sheet.track, { backgroundColor: colors.border }]}>
        <Animated.View style={[sheet.fill, { backgroundColor: colors.success }, fillStyle]} />
      </View>
    </View>
  );
}

const sheet = StyleSheet.create({
  box: { borderRadius: radius.md, padding: spacing.sm + 4, gap: spacing.sm },
  captionRow: { flexDirection: 'row', justifyContent: 'space-between' },
  caption: { fontSize: 14, fontWeight: '600' },
  track: { height: 10, borderRadius: 5, overflow: 'hidden' },
  fill: { height: 10, borderRadius: 5 },
});
