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
import { PRIORITY_LABELS } from '../../constants/priority';
import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';
import { Task, TaskPriority } from '../../types/task';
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
  const [isExpanded, setExpanded] = useState(false);

  const doneProgress = useSharedValue(isDone ? 1 : 0);
  const expansion = useSharedValue(0);
  const detailsHeight = useSharedValue(0);

  useEffect(() => {
    doneProgress.value = withSpring(isDone ? 1 : 0, { damping: 11, stiffness: 140 });
  }, [isDone, doneProgress]);

  const surfaceStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(doneProgress.value, [0, 1], [colors.card, colors.doneSurface]),
    opacity: interpolate(doneProgress.value, [0, 1], [1, 0.7]),
  }));

  const markerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(doneProgress.value, [0, 1], [1, 1.2]) }],
    backgroundColor: interpolateColor(doneProgress.value, [0, 1], [colors.border, colors.success]),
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

  const badgeColors: Record<TaskPriority, string> = {
    low: colors.success,
    medium: colors.warning,
    high: colors.danger,
  };

  return (
    <Animated.View
      entering={FadeInDown.duration(300)}
      exiting={FadeOutLeft.duration(250)}
      layout={LinearTransition.duration(250)}
      style={sheet.slot}
    >
      <Animated.View style={[sheet.card, surfaceStyle]}>
        <View style={sheet.topRow}>
          <Animated.View style={[sheet.marker, markerStyle]}>
            <Text style={sheet.markerGlyph}>{isDone ? '✓' : ''}</Text>
          </Animated.View>
          <Pressable style={sheet.info} onPress={() => onOpen(task.id)}>
            <Text style={[sheet.title, { color: colors.text }, isDone && sheet.titleDone]}>{task.title}</Text>
            <View style={sheet.meta}>
              <View style={[sheet.badge, { backgroundColor: badgeColors[task.priority] }]}>
                <Text style={sheet.badgeText}>{PRIORITY_LABELS[task.priority]}</Text>
              </View>
              <Text style={[sheet.status, { color: colors.textMuted }]}>{isDone ? 'Выполнено' : 'Активна'}</Text>
              {isOverdue(task) && <Text style={[sheet.status, { color: colors.danger }]}>Просрочена</Text>}
            </View>
          </Pressable>
          <View style={sheet.actions}>
            <AppButton compact label={isDone ? 'Вернуть' : 'Готово'} onPress={() => onToggle(task.id)} />
            <AppButton
              compact
              variant="secondary"
              label={isExpanded ? 'Скрыть' : 'Подробнее'}
              onPress={toggleDetails}
            />
          </View>
        </View>
        <Animated.View style={[sheet.detailsClip, detailsStyle]}>
          <View style={sheet.detailsInner} onLayout={measureDetails}>
            <Text style={[sheet.detailLine, { color: colors.textMuted }]}>Предмет: {task.subject}</Text>
            <Text style={[sheet.detailLine, { color: colors.textMuted }]}>
              Создана: {new Date(task.createdAt).toLocaleDateString('ru-RU')}
            </Text>
            <Text style={[sheet.detailLine, { color: colors.textMuted }]}>Срок: {task.dueDate ?? 'не указан'}</Text>
            <View style={sheet.detailActions}>
              <AppButton compact variant="secondary" label="Редактировать" onPress={() => onEdit(task.id)} />
              <AppButton compact variant="danger" label="Удалить" onPress={() => onDelete(task.id)} />
            </View>
          </View>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

const sheet = StyleSheet.create({
  slot: { marginBottom: spacing.sm + 2 },
  card: { borderRadius: radius.md, padding: spacing.sm + 4 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  marker: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  markerGlyph: { color: '#fff', fontSize: 14, fontWeight: '700' },
  info: { flex: 1 },
  title: { fontSize: 16, fontWeight: '600' },
  titleDone: { textDecorationLine: 'line-through' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm, flexWrap: 'wrap' },
  badge: { borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: 2 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  status: { fontSize: 12 },
  actions: { gap: 6 },
  detailsClip: { overflow: 'hidden' },
  detailsInner: { position: 'absolute', left: 0, right: 0, top: 0, paddingTop: spacing.sm + 4, gap: 4 },
  detailLine: { fontSize: 14 },
  detailActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
});
