import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Task, TaskPriority } from '../types/task';

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

const PRIORITY_COLORS: Record<TaskPriority, string> = {
  low: '#2e9e5b',
  medium: '#e0a100',
  high: '#d64545',
};

interface TaskCardInputs {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TaskCard({ task, onToggle, onDelete }: TaskCardInputs) {
  return (
    <View style={[sheet.card, task.isCompleted && sheet.cardDone]}>
      <View style={sheet.info}>
        <Text style={[sheet.title, task.isCompleted && sheet.titleDone]}>{task.title}</Text>
        <Text style={sheet.subject}>{task.subject}</Text>
        <View style={sheet.meta}>
          <View style={[sheet.badge, { backgroundColor: PRIORITY_COLORS[task.priority] }]}>
            <Text style={sheet.badgeText}>{PRIORITY_LABELS[task.priority]}</Text>
          </View>
          <Text style={sheet.status}>{task.isCompleted ? 'Выполнено' : 'Активна'}</Text>
        </View>
      </View>
      <View style={sheet.actions}>
        <Pressable style={[sheet.btn, sheet.toggleBtn]} onPress={() => onToggle(task.id)}>
          <Text style={sheet.btnText}>{task.isCompleted ? 'Вернуть' : 'Готово'}</Text>
        </Pressable>
        <Pressable style={[sheet.btn, sheet.deleteBtn]} onPress={() => onDelete(task.id)}>
          <Text style={sheet.btnText}>Удалить</Text>
        </Pressable>
      </View>
    </View>
  );
}

const sheet = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    gap: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  cardDone: { opacity: 0.55 },
  info: { flex: 1 },
  title: { fontSize: 16, fontWeight: '600', color: '#1b1b1f' },
  titleDone: { textDecorationLine: 'line-through' },
  subject: { fontSize: 14, color: '#5c5c66', marginTop: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, flexWrap: 'wrap' },
  badge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  status: { fontSize: 12, color: '#5c5c66' },
  actions: { justifyContent: 'center', gap: 6 },
  btn: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, alignItems: 'center' },
  toggleBtn: { backgroundColor: '#3b5bdb' },
  deleteBtn: { backgroundColor: '#d64545' },
  btnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
});
