import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../src/components/ui/AppButton';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { Screen } from '../../src/components/ui/Screen';
import { PRIORITY_LABELS } from '../../src/constants/priority';
import { useTheme } from '../../src/context/ThemeContext';
import { useTasks } from '../../src/hooks/useTasks';
import { radius, spacing } from '../../src/theme/spacing';
import { TaskRouteParams } from '../../src/types/navigation';
import { isOverdue } from '../../src/utils/task';

export default function TaskDetailsScreen() {
  const { id } = useLocalSearchParams<Partial<TaskRouteParams>>();
  const { colors } = useTheme();
  const { getTaskById, toggleTaskStatus } = useTasks();
  const task = id ? getTaskById(id) : undefined;

  if (!task) {
    return (
      <Screen>
        <EmptyState
          icon="❓"
          title="Задача не найдена"
          description="Возможно, она была удалена"
          actionLabel="К списку задач"
          onAction={() => router.replace('/')}
        />
      </Screen>
    );
  }

  const isDone = task.status === 'completed';

  return (
    <Screen scrollable>
      <View style={[sheet.card, { backgroundColor: colors.card }]}>
        <Text style={[sheet.title, { color: colors.text }]}>{task.title}</Text>
        <Text style={[sheet.row, { color: colors.textMuted }]}>Предмет: {task.subject}</Text>
        <Text style={[sheet.row, { color: colors.textMuted }]}>Приоритет: {PRIORITY_LABELS[task.priority]}</Text>
        <Text style={[sheet.row, { color: colors.textMuted }]}>Статус: {isDone ? 'Выполнено' : 'Активна'}</Text>
        <Text style={[sheet.row, { color: colors.textMuted }]}>
          Создана: {new Date(task.createdAt).toLocaleDateString('ru-RU')}
        </Text>
        {!!task.dueDate && (
          <Text style={[sheet.row, { color: isOverdue(task) ? colors.danger : colors.textMuted }]}>
            Срок: {task.dueDate}
            {isOverdue(task) ? ' (просрочена)' : ''}
          </Text>
        )}
      </View>
      <AppButton
        label={isDone ? 'Вернуть в активные' : 'Отметить выполненной'}
        onPress={() => toggleTaskStatus(task.id)}
      />
      <AppButton
        variant="secondary"
        label="Редактировать"
        onPress={() => router.push({ pathname: '/task/edit/[id]', params: { id: task.id } })}
      />
    </Screen>
  );
}

const sheet = StyleSheet.create({
  card: { borderRadius: radius.md, padding: spacing.md, gap: 6 },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 6 },
  row: { fontSize: 15 },
});
