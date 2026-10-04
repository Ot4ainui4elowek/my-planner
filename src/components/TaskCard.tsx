import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { palette } from '../theme/palette';
import { Task, TaskPriority } from '../types/task';

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

export const PRIORITY_COLORS: Record<TaskPriority, string> = {
  low: palette.success,
  medium: palette.warning,
  high: palette.danger,
};

interface TaskCardInputs {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TaskCard({ task, onToggle, onDelete }: TaskCardInputs) {
  const accent = PRIORITY_COLORS[task.priority];

  return (
    <View style={[sheet.row, task.isCompleted && sheet.rowDone]}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.isCompleted }}
        hitSlop={8}
        onPress={() => onToggle(task.id)}
        style={[sheet.checkbox, task.isCompleted && sheet.checkboxDone]}
      >
        {task.isCompleted && <Ionicons name="checkmark" size={15} color={palette.onPrimary} />}
      </Pressable>
      <View style={sheet.info}>
        <Text style={[sheet.title, task.isCompleted && sheet.titleDone]}>{task.title}</Text>
        <View style={sheet.meta}>
          <View style={sheet.metaItem}>
            <Ionicons name="book-outline" size={13} color={palette.textMuted} />
            <Text style={sheet.metaText}>{task.subject}</Text>
          </View>
          <View style={sheet.metaItem}>
            <Ionicons name="flag" size={13} color={accent} />
            <Text style={[sheet.metaText, { color: accent }]}>{PRIORITY_LABELS[task.priority]}</Text>
          </View>
          <Text style={sheet.metaText}>{task.isCompleted ? 'Выполнено' : 'Активна'}</Text>
        </View>
      </View>
      <Pressable accessibilityLabel="Удалить задачу" hitSlop={8} onPress={() => onDelete(task.id)} style={sheet.trash}>
        <Ionicons name="trash-outline" size={20} color={palette.textMuted} />
      </Pressable>
    </View>
  );
}

const sheet = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: palette.border,
  },
  rowDone: { opacity: 0.55 },
  checkbox: {
    width: 24,
    height: 24,
    marginTop: 1,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: palette.ring,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: { backgroundColor: palette.success, borderColor: palette.success },
  info: { flex: 1, gap: 4 },
  title: { fontSize: 16, color: palette.text },
  titleDone: { textDecorationLine: 'line-through', color: palette.textMuted },
  meta: { flexDirection: 'row', gap: 12, flexWrap: 'wrap', alignItems: 'center' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, color: palette.textMuted },
  trash: { padding: 4 },
});
