import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  FadeOutLeft,
  interpolate,
  interpolateColor,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { PRIORITY_LABELS, priorityColor } from '../../constants/priority';
import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';
import { Task } from '../../types/task';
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
  const accent = priorityColor(task.priority, colors);
  const [isExpanded, setExpanded] = useState(false);

  const doneProgress = useSharedValue(isDone ? 1 : 0);
  const expansion = useSharedValue(0);
  const detailsHeight = useSharedValue(0);

  useEffect(() => {
    doneProgress.value = withSpring(isDone ? 1 : 0, { damping: 11, stiffness: 140 });
  }, [isDone, doneProgress]);

  const surfaceStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(doneProgress.value, [0, 1], [colors.card, colors.doneSurface]),
    opacity: interpolate(doneProgress.value, [0, 1], [1, 0.75]),
  }));

  const markerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(doneProgress.value, [0, 1], [1, 1.15]) }],
    backgroundColor: interpolateColor(doneProgress.value, [0, 1], [colors.card, colors.success]),
    borderColor: interpolateColor(doneProgress.value, [0, 1], [colors.border, colors.success]),
  }));

  const checkStyle = useAnimatedStyle(() => ({
    opacity: doneProgress.value,
    transform: [{ scale: interpolate(doneProgress.value, [0, 1], [0.3, 1]) }],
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
    expansion.value = withTiming(nextState ? 1 : 0, { duration: 250 });
  };

  const measureDetails = (event: LayoutChangeEvent) => {
    detailsHeight.value = event.nativeEvent.layout.height;
  };

  return (
    <Animated.View
      entering={FadeInDown.duration(300)}
      exiting={FadeOutLeft.duration(250)}
      layout={LinearTransition.duration(250)}
      style={sheet.slot}
    >
      <Animated.View style={[sheet.card, { borderColor: colors.border }, surfaceStyle]}>
        <View style={[sheet.stripe, { backgroundColor: accent }]} />
        <View style={sheet.topRow}>
          <Pressable accessibilityRole="checkbox" hitSlop={8} onPress={() => onToggle(task.id)}>
            <Animated.View style={[sheet.marker, markerStyle]}>
              <Animated.View style={checkStyle}>
                <Ionicons name="checkmark" size={16} color="#FFFFFF" />
              </Animated.View>
            </Animated.View>
          </Pressable>
          <Pressable style={sheet.info} onPress={() => onOpen(task.id)}>
            <Text style={[sheet.title, { color: isDone ? colors.textMuted : colors.text }, isDone && sheet.titleDone]}>
              {task.title}
            </Text>
            <View style={sheet.meta}>
              <View style={sheet.metaItem}>
                <Ionicons name="flag" size={14} color={accent} />
                <Text style={[sheet.metaText, { color: accent }]}>{PRIORITY_LABELS[task.priority]}</Text>
              </View>
              <Text style={[sheet.metaText, { color: colors.textMuted }]}>{isDone ? 'Выполнено' : 'Активна'}</Text>
              {isOverdue(task) && (
                <View style={sheet.metaItem}>
                  <Ionicons name="alarm-outline" size={14} color={colors.danger} />
                  <Text style={[sheet.metaText, { color: colors.danger }]}>Просрочена</Text>
                </View>
              )}
            </View>
          </Pressable>
          <Pressable
            accessibilityLabel={isExpanded ? 'Скрыть подробности' : 'Подробнее'}
            hitSlop={8}
            onPress={toggleDetails}
            style={[sheet.more, { backgroundColor: colors.primarySoft }]}
          >
            <Text style={[sheet.moreText, { color: colors.primary }]}>{isExpanded ? 'Скрыть' : 'Подробнее'}</Text>
            <Animated.View style={chevronStyle}>
              <Ionicons name="chevron-down" size={14} color={colors.primary} />
            </Animated.View>
          </Pressable>
        </View>
        <Animated.View style={[sheet.detailsClip, detailsStyle]}>
          <View style={sheet.detailsInner} onLayout={measureDetails}>
            <View style={sheet.metaItem}>
              <Ionicons name="book-outline" size={14} color={colors.textMuted} />
              <Text style={[sheet.detailLine, { color: colors.textMuted }]}>{task.subject}</Text>
            </View>
            <View style={sheet.metaItem}>
              <Ionicons name="calendar-outline" size={14} color={colors.textMuted} />
              <Text style={[sheet.detailLine, { color: colors.textMuted }]}>
                Создана: {new Date(task.createdAt).toLocaleDateString('ru-RU')}
              </Text>
            </View>
            <View style={sheet.metaItem}>
              <Ionicons name="alarm-outline" size={14} color={colors.textMuted} />
              <Text style={[sheet.detailLine, { color: colors.textMuted }]}>Срок: {task.dueDate ?? 'не указан'}</Text>
            </View>
            <View style={sheet.detailActions}>
              <AppButton compact icon="create-outline" variant="secondary" label="Редактировать" onPress={() => onEdit(task.id)} />
              <AppButton compact icon="trash-outline" variant="danger" label="Удалить" onPress={() => onDelete(task.id)} />
            </View>
          </View>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

const sheet = StyleSheet.create({
  slot: { marginBottom: spacing.sm + 2 },
  card: {
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 6,
    paddingRight: spacing.sm + 4,
    paddingLeft: spacing.md + 2,
    overflow: 'hidden',
    borderWidth: 1,
  },
  stripe: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 5 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm + 4 },
  marker: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, gap: spacing.xs },
  title: { fontSize: 16, fontWeight: '600' },
  titleDone: { textDecorationLine: 'line-through' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  metaText: { fontSize: 13 },
  more: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm - 1,
  },
  moreText: { fontSize: 12, fontWeight: '700' },
  detailsClip: { overflow: 'hidden' },
  detailsInner: { position: 'absolute', left: 0, right: 0, top: 0, paddingTop: spacing.sm + 6, gap: 6 },
  detailLine: { fontSize: 14 },
  detailActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
});
