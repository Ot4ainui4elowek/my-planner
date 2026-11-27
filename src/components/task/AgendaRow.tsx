import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { priorityColor } from '../../constants/priority';
import { useTheme } from '../../context/ThemeContext';
import { enterFade, exitFade, layoutShift } from '../../theme/motion';
import { radius, spacing } from '../../theme/spacing';
import { Task } from '../../types/task';
import { relativeDueLabel } from '../../utils/agenda';
import { formatIsoDate } from '../../utils/date';

interface AgendaRowInputs {
  task: Task;
  isOverdue: boolean;
  onOpen: (id: string) => void;
  onComplete: (id: string) => void;
}

export function AgendaRow({ task, isOverdue, onOpen, onComplete }: AgendaRowInputs) {
  const { colors } = useTheme();
  const accent = priorityColor(task.priority, colors);
  const dueColor = isOverdue ? colors.danger : colors.textMuted;

  return (
    <Animated.View
      entering={enterFade}
      exiting={exitFade}
      layout={layoutShift}
    >
      <Pressable
        style={({ pressed }) => [
          sheet.row,
          { backgroundColor: colors.card, borderColor: colors.border },
          pressed && sheet.pressed,
        ]}
        onPress={() => onOpen(task.id)}
      >
        <View style={[sheet.stripe, { backgroundColor: accent }]} />
        <View style={sheet.info}>
          <Text style={[sheet.title, { color: colors.text }]} numberOfLines={2}>
            {task.title}
          </Text>
          <View style={sheet.meta}>
            <Ionicons name="book-outline" size={13} color={colors.textMuted} />
            <Text style={[sheet.metaText, { color: colors.textMuted }]} numberOfLines={1}>
              {task.subject}
            </Text>
          </View>
          {!!task.dueDate && (
            <View style={sheet.meta}>
              <Ionicons name="alarm-outline" size={13} color={dueColor} />
              <Text style={[sheet.metaText, { color: dueColor }]}>
                {formatIsoDate(task.dueDate)} · {relativeDueLabel(task.dueDate)}
              </Text>
            </View>
          )}
        </View>
        <Pressable
          accessibilityLabel="Отметить выполненной"
          hitSlop={10}
          style={[sheet.check, { borderColor: colors.ring }]}
          onPress={() => onComplete(task.id)}
        >
          <Ionicons name="checkmark" size={16} color={colors.textMuted} />
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}

const sheet = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 6,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.md - 2,
    paddingRight: spacing.md,
    marginBottom: spacing.sm,
    overflow: 'hidden',
  },
  stripe: { alignSelf: 'stretch', width: 3, marginVertical: -(spacing.md - 2) },
  pressed: { opacity: 0.85 },
  info: { flex: 1, gap: spacing.xs },
  title: { fontSize: 15, fontWeight: '600', letterSpacing: -0.2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  metaText: { fontSize: 12, flexShrink: 1 },
  check: {
    width: 28,
    height: 28,
    borderRadius: radius.xs,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
