import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PRIORITY_LABELS } from '../../constants/priority';
import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';
import { Task, TaskPriority } from '../../types/task';
import { isOverdue } from '../../utils/task';
import { AppButton } from '../ui/AppButton';

interface TaskCardInputs {
  task: Task;
  onOpen: (id: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TaskCard({ task, onOpen, onToggle, onDelete }: TaskCardInputs) {
  const { colors } = useTheme();
  const isDone = task.status === 'completed';
  const badgeColors: Record<TaskPriority, string> = {
    low: colors.success,
    medium: colors.warning,
    high: colors.danger,
  };

  return (
    <Pressable
      onPress={() => onOpen(task.id)}
      style={[sheet.card, { backgroundColor: colors.card }, isDone && sheet.cardDone]}
    >
      <View style={sheet.info}>
        <Text style={[sheet.title, { color: colors.text }, isDone && sheet.titleDone]}>{task.title}</Text>
        <Text style={[sheet.subject, { color: colors.textMuted }]}>{task.subject}</Text>
        <View style={sheet.meta}>
          <View style={[sheet.badge, { backgroundColor: badgeColors[task.priority] }]}>
            <Text style={sheet.badgeText}>{PRIORITY_LABELS[task.priority]}</Text>
          </View>
          <Text style={[sheet.status, { color: colors.textMuted }]}>{isDone ? 'Выполнено' : 'Активна'}</Text>
          {isOverdue(task) && <Text style={[sheet.status, { color: colors.danger }]}>Просрочена</Text>}
        </View>
      </View>
      <View style={sheet.actions}>
        <AppButton compact label={isDone ? 'Вернуть' : 'Готово'} onPress={() => onToggle(task.id)} />
        <AppButton compact variant="danger" label="Удалить" onPress={() => onDelete(task.id)} />
      </View>
    </Pressable>
  );
}

const sheet = StyleSheet.create({
  card: { flexDirection: 'row', borderRadius: radius.md, padding: spacing.sm + 4, marginBottom: spacing.sm + 2, gap: spacing.sm },
  cardDone: { opacity: 0.55 },
  info: { flex: 1 },
  title: { fontSize: 16, fontWeight: '600' },
  titleDone: { textDecorationLine: 'line-through' },
  subject: { fontSize: 14, marginTop: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm, flexWrap: 'wrap' },
  badge: { borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: 2 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  status: { fontSize: 12 },
  actions: { justifyContent: 'center', gap: 6 },
});
