import { Alert, StyleSheet, Text } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  FadeInDown,
  FadeOutLeft,
  interpolate,
  LinearTransition,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';
import { Task } from '../../types/task';
import { TaskCard } from './TaskCard';

export const SWIPE_ACTION_THRESHOLD = 90;
export const SWIPE_MAX_DISTANCE = 140;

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

  const askDeleteConfirmation = () => {
    Alert.alert('Удалить задачу?', `«${task.title}» будет удалена.`, [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Удалить', style: 'destructive', onPress: () => onDelete(task.id) },
    ]);
  };

  const dragGesture = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-12, 12])
    .onUpdate((event) => {
      shiftX.value = Math.max(-SWIPE_MAX_DISTANCE, Math.min(SWIPE_MAX_DISTANCE, event.translationX));
    })
    .onEnd(() => {
      if (shiftX.value >= SWIPE_ACTION_THRESHOLD) {
        runOnJS(onToggle)(task.id);
      } else if (shiftX.value <= -SWIPE_ACTION_THRESHOLD) {
        runOnJS(askDeleteConfirmation)();
      }
      shiftX.value = withSpring(0, { damping: 16, stiffness: 180 });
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

  const isDone = task.status === 'completed';

  return (
    <Animated.View
      entering={FadeInDown.duration(300)}
      exiting={FadeOutLeft.duration(250)}
      layout={LinearTransition.duration(250)}
      style={sheet.slot}
    >
      <Animated.View style={[sheet.zone, sheet.zoneLeft, { backgroundColor: colors.success }, completeZoneStyle]}>
        <Text style={sheet.zoneText}>{isDone ? 'Вернуть' : 'Выполнить'}</Text>
      </Animated.View>
      <Animated.View style={[sheet.zone, sheet.zoneRight, { backgroundColor: colors.danger }, deleteZoneStyle]}>
        <Text style={sheet.zoneText}>Удалить</Text>
      </Animated.View>
      <GestureDetector gesture={dragGesture}>
        <Animated.View style={slideStyle}>
          <TaskCard task={task} onOpen={onOpen} onEdit={onEdit} onToggle={onToggle} onDelete={askDeleteConfirmation} />
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}

const sheet = StyleSheet.create({
  slot: { marginBottom: spacing.sm + 2 },
  zone: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    borderRadius: radius.md,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  zoneLeft: { alignItems: 'flex-start' },
  zoneRight: { alignItems: 'flex-end' },
  zoneText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
