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
    <View style={[sheet.card, task.isCompleted && sheet.cardDone]}>
      <View style={[sheet.stripe, { backgroundColor: accent }]} />
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.isCompleted }}
        hitSlop={8}
        onPress={() => onToggle(task.id)}
        style={[sheet.checkbox, task.isCompleted && sheet.checkboxDone]}
      >
        {task.isCompleted && <Ionicons name="checkmark" size={16} color={palette.onPrimary} />}
      </Pressable>
      <View style={sheet.info}>
        <Text style={[sheet.title, task.isCompleted && sheet.titleDone]}>{task.title}</Text>
        <View style={sheet.meta}>
          <View style={sheet.metaItem}>
            <Ionicons name="book-outline" size={14} color={palette.textMuted} />
            <Text style={sheet.metaText}>{task.subject}</Text>
          </View>
          <View style={sheet.metaItem}>
            <Ionicons name="flag" size={14} color={accent} />
            <Text style={[sheet.metaText, { color: accent }]}>{PRIORITY_LABELS[task.priority]}</Text>
          </View>
        </View>
        <Text style={sheet.status}>{task.isCompleted ? 'Выполнено' : 'Активна'}</Text>
      </View>
      <Pressable accessibilityLabel="Удалить задачу" hitSlop={8} onPress={() => onDelete(task.id)} style={sheet.trash}>
        <Ionicons name="trash-outline" size={20} color={palette.danger} />
      </Pressable>
    </View>
  );
}

const sheet = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: palette.card,
    borderRadius: 16,
    paddingVertical: 14,
    paddingRight: 12,
    paddingLeft: 18,
    marginBottom: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: palette.border,
  },
  cardDone: { opacity: 0.6 },
  stripe: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 5 },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: { backgroundColor: palette.success, borderColor: palette.success },
  info: { flex: 1, gap: 4 },
  title: { fontSize: 16, fontWeight: '600', color: palette.text },
  titleDone: { textDecorationLine: 'line-through', color: palette.textMuted },
  meta: { flexDirection: 'row', gap: 14, flexWrap: 'wrap' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 13, color: palette.textMuted },
  status: { fontSize: 12, color: palette.textMuted },
  trash: { padding: 6 },
});
