import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PRIORITY_LABELS, priorityColor } from '../../constants/priority';
import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../theme/spacing';
import { Task } from '../../types/task';
import { isOverdue } from '../../utils/task';

interface TaskCardInputs {
  task: Task;
  onOpen: (id: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TaskCard({ task, onOpen, onToggle, onDelete }: TaskCardInputs) {
  const { colors } = useTheme();
  const isDone = task.status === 'completed';
  const accent = priorityColor(task.priority, colors);

  return (
    <Pressable
      onPress={() => onOpen(task.id)}
      style={[sheet.row, { borderBottomColor: colors.border }, isDone && sheet.rowDone]}
    >
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isDone }}
        hitSlop={8}
        onPress={() => onToggle(task.id)}
        style={[
          sheet.checkbox,
          { borderColor: isDone ? colors.success : colors.ring },
          isDone && { backgroundColor: colors.success },
        ]}
      >
        {isDone && <Ionicons name="checkmark" size={15} color="#FFFFFF" />}
      </Pressable>
      <View style={sheet.info}>
        <Text style={[sheet.title, { color: isDone ? colors.textMuted : colors.text }, isDone && sheet.titleDone]}>
          {task.title}
        </Text>
        <View style={sheet.meta}>
          <View style={sheet.metaItem}>
            <Ionicons name="book-outline" size={13} color={colors.textMuted} />
            <Text style={[sheet.metaText, { color: colors.textMuted }]}>{task.subject}</Text>
          </View>
          <View style={sheet.metaItem}>
            <Ionicons name="flag" size={13} color={accent} />
            <Text style={[sheet.metaText, { color: accent }]}>{PRIORITY_LABELS[task.priority]}</Text>
          </View>
          {isOverdue(task) && (
            <View style={sheet.metaItem}>
              <Ionicons name="alarm-outline" size={13} color={colors.danger} />
              <Text style={[sheet.metaText, { color: colors.danger }]}>Просрочена</Text>
            </View>
          )}
        </View>
      </View>
      <Pressable accessibilityLabel="Удалить задачу" hitSlop={8} onPress={() => onDelete(task.id)} style={sheet.trash}>
        <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
      </Pressable>
    </Pressable>
  );
}

const sheet = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm + 4,
    paddingVertical: spacing.sm + 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowDone: { opacity: 0.6 },
  checkbox: {
    width: 24,
    height: 24,
    marginTop: 1,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1, gap: spacing.xs },
  title: { fontSize: 16 },
  titleDone: { textDecorationLine: 'line-through' },
  meta: { flexDirection: 'row', gap: spacing.sm + 4, flexWrap: 'wrap', alignItems: 'center' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  metaText: { fontSize: 12 },
  trash: { padding: spacing.xs },
});
