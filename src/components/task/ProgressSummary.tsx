import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';
import { motion, timing } from '../../theme/motion';
import { radius, spacing } from '../../theme/spacing';
import { typo } from '../../theme/typography';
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
    fillRatio.set(withTiming(ratio, timing(motion.slow)));
  }, [ratio, fillRatio]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${fillRatio.value * 100}%`,
  }));

  const stats = [
    { label: 'Активные', value: counts.active },
    { label: 'Готово', value: counts.completed },
    { label: 'Всего', value: counts.total },
  ];

  return (
    <View style={[sheet.box, { backgroundColor: colors.hero }]}>
      <View style={sheet.topRow}>
        <View>
          <Text style={[typo.label, { color: colors.onHeroMuted }]}>Прогресс</Text>
          <Text style={[sheet.percent, { color: colors.heroAccent }]}>
            {Math.round(ratio * 100)}
            <Text style={sheet.percentSign}>%</Text>
          </Text>
        </View>
        <View style={sheet.stats}>
          {stats.map((stat) => (
            <View key={stat.label} style={sheet.stat}>
              <Text style={[sheet.statValue, { color: colors.onHero }]}>{stat.value}</Text>
              <Text style={[sheet.statLabel, { color: colors.onHeroMuted }]}>{stat.label}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={sheet.track}>
        <Animated.View style={[sheet.fill, { backgroundColor: colors.heroAccent }, fillStyle]} />
      </View>
    </View>
  );
}

const sheet = StyleSheet.create({
  box: { borderRadius: radius.lg, padding: spacing.md + 4, gap: spacing.md },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  percent: { fontSize: 48, fontWeight: '800', letterSpacing: -1.5, lineHeight: 54, marginTop: spacing.xs },
  percentSign: { fontSize: 24, letterSpacing: 0 },
  stats: { flexDirection: 'row', gap: spacing.md + 2, paddingBottom: spacing.sm },
  stat: { alignItems: 'flex-end' },
  statValue: { fontSize: 18, fontWeight: '800', fontVariant: ['tabular-nums'] },
  statLabel: { fontSize: 11, fontWeight: '600' },
  track: { height: 4, borderRadius: 2, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.12)' },
  fill: { height: 4, borderRadius: 2 },
});
