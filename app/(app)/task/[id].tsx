import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { TaskLoadError } from '../../../src/components/task/TaskLoadError';
import { AppButton, IconName } from '../../../src/components/ui/AppButton';
import { ErrorText } from '../../../src/components/ui/ErrorText';
import { LoadingState } from '../../../src/components/ui/LoadingState';
import { Screen } from '../../../src/components/ui/Screen';
import { PRIORITY_LABELS, priorityColor } from '../../../src/constants/priority';
import { useTheme } from '../../../src/context/ThemeContext';
import { useDeleteTask, useTaskQuery, useUpdateTask } from '../../../src/features/tasks/useTasksQuery';
import { radius, spacing } from '../../../src/theme/spacing';
import { TaskRouteParams } from '../../../src/types/navigation';
import { askConfirmation } from '../../../src/utils/confirm';
import { formatIsoDate } from '../../../src/utils/date';
import { goBackOrHome } from '../../../src/utils/navigation';
import { isOverdue } from '../../../src/utils/task';

interface DetailRowInputs {
  icon: IconName;
  color: string;
  text: string;
}

function DetailRow({ icon, color, text }: DetailRowInputs) {
  return (
    <View style={sheet.row}>
      <Ionicons name={icon} size={18} color={color} />
      <Text style={[sheet.rowText, { color }]}>{text}</Text>
    </View>
  );
}

export default function TaskDetailsScreen() {
  const { id } = useLocalSearchParams<Partial<TaskRouteParams>>();
  const { colors } = useTheme();
  const { data: task, isPending, isError, error, refetch } = useTaskQuery(id);
  const updateMutation = useUpdateTask();
  const deleteMutation = useDeleteTask();

  if (isPending) {
    return (
      <Screen>
        <LoadingState fill />
      </Screen>
    );
  }

  if (isError) {
    return (
      <Screen>
        <TaskLoadError error={error} onRetry={() => void refetch()} />
      </Screen>
    );
  }

  const isDone = task.status === 'completed';
  const overdue = isOverdue(task);
  const isBusy = updateMutation.isPending || deleteMutation.isPending;

  const confirmDelete = () => {
    askConfirmation({
      title: 'Удалить задачу?',
      message: `«${task.title}» будет удалена.`,
      confirmLabel: 'Удалить',
      destructive: true,
      onConfirm: () => deleteMutation.mutate(task.id, { onSuccess: goBackOrHome }),
    });
  };

  return (
    <Screen scrollable>
      <View style={[sheet.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[sheet.title, { color: colors.text }]}>{task.title}</Text>
        <DetailRow icon="book-outline" color={colors.textMuted} text={task.subject} />
        <DetailRow
          icon="flag"
          color={priorityColor(task.priority, colors)}
          text={`Приоритет: ${PRIORITY_LABELS[task.priority]}`}
        />
        <DetailRow
          icon={isDone ? 'checkmark-circle' : 'time-outline'}
          color={isDone ? colors.success : colors.textMuted}
          text={isDone ? 'Выполнено' : 'Активна'}
        />
        <DetailRow
          icon="calendar-outline"
          color={colors.textMuted}
          text={`Создана: ${new Date(task.createdAt).toLocaleDateString('ru-RU')}`}
        />
        {!!task.dueDate && (
          <DetailRow
            icon="alarm-outline"
            color={overdue ? colors.danger : colors.textMuted}
            text={`Срок: ${formatIsoDate(task.dueDate)}${overdue ? ' (просрочена)' : ''}`}
          />
        )}
      </View>
      <AppButton
        icon={isDone ? 'refresh' : 'checkmark'}
        label={updateMutation.isPending ? 'Сохранение…' : isDone ? 'Вернуть в активные' : 'Отметить выполненной'}
        disabled={isBusy}
        onPress={() => updateMutation.mutate({ id: task.id, input: { status: isDone ? 'active' : 'completed' } })}
      />
      <AppButton
        icon="create-outline"
        variant="secondary"
        label="Редактировать"
        disabled={isBusy}
        onPress={() => router.push({ pathname: '/task/edit/[id]', params: { id: task.id } })}
      />
      <AppButton
        icon="trash-outline"
        variant="danger"
        label={deleteMutation.isPending ? 'Удаление…' : 'Удалить'}
        disabled={isBusy}
        onPress={confirmDelete}
      />
      <ErrorText error={updateMutation.error ?? deleteMutation.error} />
    </Screen>
  );
}

const sheet = StyleSheet.create({
  card: { borderRadius: radius.lg, padding: spacing.md + 2, gap: spacing.sm + 2, borderWidth: 1 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  rowText: { fontSize: 15 },
});
