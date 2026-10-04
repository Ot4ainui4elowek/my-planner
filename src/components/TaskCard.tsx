import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Task, TaskPriority } from '../types/task';
import { PRIORITY_LABELS } from './priority';

interface TaskCardInputs {
  task: Task;
  onOpen: (id: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TaskCard({ task, onOpen, onToggle, onDelete }: TaskCardInputs) {
  const { colors } = useTheme();
  const badgeColors: Record<TaskPriority, string> = {
    low: colors.success,
    medium: colors.warning,
    high: colors.danger,
  };

  return (
    <Pressable
      onPress={() => onOpen(task.id)}
      style={[sheet.card, { backgroundColor: colors.card }, task.isCompleted && sheet.cardDone]}
    >
      <View style={sheet.info}>
        <Text style={[sheet.title, { color: colors.text }, task.isCompleted && sheet.titleDone]}>{task.title}</Text>
        <Text style={[sheet.subject, { color: colors.textMuted }]}>{task.subject}</Text>
        <View style={sheet.meta}>
          <View style={[sheet.badge, { backgroundColor: badgeColors[task.priority] }]}>
            <Text style={sheet.badgeText}>{PRIORITY_LABELS[task.priority]}</Text>
          </View>
          <Text style={[sheet.status, { color: colors.textMuted }]}>
            {task.isCompleted ? 'Выполнено' : 'Активна'}
          </Text>
        </View>
      </View>
      <View style={sheet.actions}>
        <Pressable style={[sheet.btn, { backgroundColor: colors.primary }]} onPress={() => onToggle(task.id)}>
          <Text style={[sheet.btnText, { color: colors.onPrimary }]}>{task.isCompleted ? 'Вернуть' : 'Готово'}</Text>
        </Pressable>
        <Pressable style={[sheet.btn, { backgroundColor: colors.danger }]} onPress={() => onDelete(task.id)}>
          <Text style={[sheet.btnText, { color: colors.onPrimary }]}>Удалить</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

const sheet = StyleSheet.create({
  card: { flexDirection: 'row', borderRadius: 12, padding: 12, marginBottom: 10, gap: 8 },
  cardDone: { opacity: 0.55 },
  info: { flex: 1 },
  title: { fontSize: 16, fontWeight: '600' },
  titleDone: { textDecorationLine: 'line-through' },
  subject: { fontSize: 14, marginTop: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, flexWrap: 'wrap' },
  badge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  status: { fontSize: 12 },
  actions: { justifyContent: 'center', gap: 6 },
  btn: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, alignItems: 'center' },
  btnText: { fontSize: 13, fontWeight: '600' },
});
