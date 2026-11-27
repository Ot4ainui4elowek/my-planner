import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useTheme } from '../../context/ThemeContext';
import { enterFade, exitFade, layoutShift, SNAP_BACK_TIMING } from '../../theme/motion';
import { radius, spacing } from '../../theme/spacing';
import { Task } from '../../types/task';
import { askConfirmation } from '../../utils/confirm';
import { TaskCard } from './TaskCard';

export const SWIPE_ACTION_THRESHOLD = 90;
export const SWIPE_MAX_DISTANCE = 140;
/** Сколько после свайпа игнорировать нажатия: иначе отпускание пальца/мыши срабатывает как тап по карточке. */
const TAP_AFTER_SWIPE_GUARD_MS = 350;

interface SwipeableTaskCardInputs {
  task: Task;
  onOpen: (id: string) => void;
  onEdit: (id: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function SwipeableTaskCard({ task, onOpen, onEdit, onToggle, onDelete }: SwipeableTaskCardInputs) {
  const { colors } = useTheme();
  const shiftX = useSharedValue(0);
  const isDone = task.status === 'completed';
  const isSwipeGuarded = useSharedValue(false);

  const releaseSwipeGuard = () => {
    setTimeout(() => isSwipeGuarded.set(false), TAP_AFTER_SWIPE_GUARD_MS);
  };

  const unlessJustSwiped =
    (action: (id: string) => void) =>
    (id: string): void => {
      if (isSwipeGuarded.get()) return;
      action(id);
    };

  const askDeleteConfirmation = () => {
    askConfirmation({
      title: 'Удалить задачу?',
      message: `«${task.title}» будет удалена.`,
      confirmLabel: 'Удалить',
      destructive: true,
      onConfirm: () => onDelete(task.id),
    });
  };

  const dragGesture = usePanGesture({
    activeOffsetX: [-12, 12],
    failOffsetY: [-12, 12],
    onActivate: () => {
      'worklet';
      isSwipeGuarded.set(true);
    },
    onUpdate: (event) => {
      'worklet';
      shiftX.set(Math.max(-SWIPE_MAX_DISTANCE, Math.min(SWIPE_MAX_DISTANCE, event.translationX)));
    },
    onDeactivate: () => {
      'worklet';
      const finalShift = shiftX.get();
      shiftX.set(withTiming(0, SNAP_BACK_TIMING));
      if (finalShift >= SWIPE_ACTION_THRESHOLD) {
        scheduleOnRN(onToggle, task.id);
      } else if (finalShift <= -SWIPE_ACTION_THRESHOLD) {
        scheduleOnRN(askDeleteConfirmation);
      }
    },
    onFinalize: () => {
      'worklet';
      scheduleOnRN(releaseSwipeGuard);
    },
  });

  const slideStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shiftX.value }],
  }));

  const completeZoneStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shiftX.value, [0, SWIPE_ACTION_THRESHOLD], [0, 1], 'clamp'),
  }));

  const deleteZoneStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shiftX.value, [-SWIPE_ACTION_THRESHOLD, 0], [1, 0], 'clamp'),
  }));

  return (
    <Animated.View
      entering={enterFade}
      exiting={exitFade}
      layout={layoutShift}
      style={sheet.slot}
    >
      <Animated.View style={[sheet.zone, sheet.zoneLeft, { backgroundColor: colors.success }, completeZoneStyle]}>
        <Ionicons name={isDone ? 'refresh' : 'checkmark-circle'} size={22} color="#FFFFFF" />
        <Text style={sheet.zoneText}>{isDone ? 'Вернуть' : 'Выполнить'}</Text>
      </Animated.View>
      <Animated.View style={[sheet.zone, sheet.zoneRight, { backgroundColor: colors.danger }, deleteZoneStyle]}>
        <Text style={sheet.zoneText}>Удалить</Text>
        <Ionicons name="trash" size={22} color="#FFFFFF" />
      </Animated.View>
      <GestureDetector gesture={dragGesture}>
        <Animated.View style={slideStyle}>
          <TaskCard
            task={task}
            onOpen={unlessJustSwiped(onOpen)}
            onEdit={unlessJustSwiped(onEdit)}
            onToggle={unlessJustSwiped(onToggle)}
            onDelete={unlessJustSwiped(askDeleteConfirmation)}
          />
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}

const sheet = StyleSheet.create({
  slot: { marginBottom: spacing.sm, borderRadius: radius.md, overflow: 'hidden' },
  zone: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  zoneLeft: { justifyContent: 'flex-start' },
  zoneRight: { justifyContent: 'flex-end' },
  zoneText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
});
