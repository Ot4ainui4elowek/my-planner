import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { PRIORITY_LABELS, priorityColor } from '../../constants/priority';
import { useTheme } from '../../context/ThemeContext';
import { motion, timing } from '../../theme/motion';
import { radius, spacing } from '../../theme/spacing';
import { typo } from '../../theme/typography';
import { Task } from '../../types/task';
import { formatIsoDate } from '../../utils/date';
import { isOverdue } from '../../utils/task';
import { AppButton } from '../ui/AppButton';

interface TaskCardInputs {
  task: Task;
  onOpen: (id: string) => void;
  onEdit: (id: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TaskCard({ task, onOpen, onEdit, onToggle, onDelete }: TaskCardInputs) {
  const { colors } = useTheme();
  const isDone = task.status === 'completed';
  const overdue = isOverdue(task);
  const accent = priorityColor(task.priority, colors);
  const [isExpanded, setExpanded] = useState(false);

  const doneProgress = useSharedValue(isDone ? 1 : 0);
  const expansion = useSharedValue(0);
  const detailsHeight = useSharedValue(0);

  useEffect(() => {
    doneProgress.set(withTiming(isDone ? 1 : 0, timing(motion.base)));
  }, [isDone, doneProgress]);

  const surfaceStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(doneProgress.value, [0, 1], [colors.card, colors.doneSurface]),
  }));

  const contentStyle = useAnimatedStyle(() => ({
    opacity: interpolate(doneProgress.value, [0, 1], [1, 0.55]),
  }));

  const markerStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(doneProgress.value, [0, 1], [colors.card, colors.success]),
    borderColor: interpolateColor(doneProgress.value, [0, 1], [colors.ring, colors.success]),
  }));

  const checkStyle = useAnimatedStyle(() => ({
    opacity: doneProgress.value,
  }));

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${expansion.value * 180}deg` }],
  }));

  const detailsStyle = useAnimatedStyle(() => ({
    height: expansion.value * detailsHeight.value,
    opacity: expansion.value,
  }));

  const toggleDetails = () => {
    const nextState = !isExpanded;
    setExpanded(nextState);
    expansion.set(withTiming(nextState ? 1 : 0, timing(motion.base)));
  };

  const measureDetails = (event: LayoutChangeEvent) => {
    detailsHeight.set(event.nativeEvent.layout.height);
  };

  return (
    <Animated.View style={[sheet.card, { borderColor: colors.border }, surfaceStyle]}>
      <View style={[sheet.stripe, { backgroundColor: isDone ? colors.border : accent }]} />
      <View style={sheet.body}>
        <View style={sheet.topRow}>
          <Pressable accessibilityRole="checkbox" hitSlop={10} onPress={() => onToggle(task.id)}>
            <Animated.View style={[sheet.marker, markerStyle]}>
              <Animated.View style={checkStyle}>
                <Ionicons name="checkmark" size={14} color="#FFFFFF" />
              </Animated.View>
            </Animated.View>
          </Pressable>
          <Pressable style={sheet.info} onPress={() => onOpen(task.id)}>
            <Animated.View style={contentStyle}>
              <Text numberOfLines={2} style={[sheet.title, { color: colors.text }, isDone && sheet.titleDone]}>
                {task.title}
              </Text>
              <View style={sheet.meta}>
                <Text style={[sheet.subject, { color: colors.textMuted }]} numberOfLines={1}>
                  {task.subject}
                </Text>
                <View style={[sheet.tag, { borderColor: accent }]}>
                  <Text style={[sheet.tagText, { color: accent }]}>{PRIORITY_LABELS[task.priority]}</Text>
                </View>
                {overdue && (
                  <View style={[sheet.tag, { borderColor: colors.danger, backgroundColor: colors.danger }]}>
                    <Text style={[sheet.tagText, sheet.tagTextInverse]}>Просрочена</Text>
                  </View>
                )}
              </View>
            </Animated.View>
          </Pressable>
          <Pressable
            accessibilityLabel={isExpanded ? 'Скрыть подробности' : 'Подробнее'}
            hitSlop={8}
            onPress={toggleDetails}
            style={[sheet.more, { borderColor: colors.border }]}
          >
            <Animated.View style={chevronStyle}>
              <Ionicons name="chevron-down" size={16} color={colors.textMuted} />
            </Animated.View>
          </Pressable>
        </View>
        <Animated.View style={[sheet.detailsClip, detailsStyle]}>
          <View style={sheet.detailsInner} onLayout={measureDetails}>
            <View style={[sheet.divider, { backgroundColor: colors.border }]} />
            <View style={sheet.detailGrid}>
              <View style={sheet.detailCell}>
                <Text style={[typo.label, { color: colors.textMuted }]}>Создана</Text>
                <Text style={[sheet.detailValue, { color: colors.text }]}>
                  {new Date(task.createdAt).toLocaleDateString('ru-RU')}
                </Text>
              </View>
              <View style={sheet.detailCell}>
                <Text style={[typo.label, { color: colors.textMuted }]}>Срок</Text>
                <Text style={[sheet.detailValue, { color: overdue ? colors.danger : colors.text }]}>
                  {task.dueDate ? formatIsoDate(task.dueDate) : '—'}
                </Text>
              </View>
            </View>
            <View style={sheet.detailActions}>
              <View style={sheet.flex}>
                <AppButton
                  compact
                  icon="create-outline"
                  variant="secondary"
                  label="Изменить"
                  onPress={() => onEdit(task.id)}
                />
              </View>
              <View style={sheet.flex}>
                <AppButton
                  compact
                  icon="trash-outline"
                  variant="danger"
                  label="Удалить"
                  onPress={() => onDelete(task.id)}
                />
              </View>
            </View>
          </View>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const sheet = StyleSheet.create({
  card: { flexDirection: 'row', borderWidth: 1, borderRadius: radius.md, overflow: 'hidden' },
  stripe: { width: 3 },
  body: { flex: 1, paddingVertical: spacing.md - 2, paddingLeft: spacing.md - 2, paddingRight: spacing.sm + 4 },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm + 4 },
  marker: {
    width: 22,
    height: 22,
    marginTop: 1,
    borderRadius: radius.xs,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
  title: { fontSize: 16, fontWeight: '600', letterSpacing: -0.2, lineHeight: 22 },
  titleDone: { textDecorationLine: 'line-through' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap', marginTop: spacing.sm - 2 },
  subject: { fontSize: 13, flexShrink: 1 },
  tag: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 1 },
  tagText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase' },
  tagTextInverse: { color: '#FFFFFF' },
  more: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailsClip: { overflow: 'hidden' },
  detailsInner: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    paddingTop: spacing.md - 2,
    paddingLeft: 34,
    gap: spacing.sm + 4,
  },
  divider: { height: StyleSheet.hairlineWidth },
  detailGrid: { flexDirection: 'row', gap: spacing.lg },
  detailCell: { gap: 2 },
  detailValue: { fontSize: 14, fontWeight: '600', fontVariant: ['tabular-nums'] },
  detailActions: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
});
