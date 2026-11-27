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
import { typo } from '../../../src/theme/typography';
import { TaskRouteParams } from '../../../src/types/navigation';
import { askConfirmation } from '../../../src/utils/confirm';
import { formatIsoDate } from '../../../src/utils/date';
import { goBackOrHome } from '../../../src/utils/navigation';
import { isOverdue } from '../../../src/utils/task';

interface DetailRowInputs {
  icon: IconName;
  label: string;
  color: string;
  text: string;
  labelColor: string;
  borderColor: string;
}

function DetailRow({ icon, label, color, text, labelColor, borderColor }: DetailRowInputs) {
  return (
    <View style={[sheet.row, { borderTopColor: borderColor }]}>
      <Ionicons name={icon} size={17} color={labelColor} />
      <Text style={[typo.label, sheet.rowLabel, { color: labelColor }]}>{label}</Text>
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
        <View style={[sheet.stripe, { backgroundColor: priorityColor(task.priority, colors) }]} />
        <View style={sheet.cardBody}>
          <Text style={[typo.label, { color: colors.textMuted }]}>{task.subject}</Text>
          <Text style={[typo.title, sheet.title, { color: colors.text }]}>{task.title}</Text>
          <DetailRow
            icon="flag-outline"
            label="Приоритет"
            labelColor={colors.textMuted}
            borderColor={colors.border}
            color={priorityColor(task.priority, colors)}
            text={PRIORITY_LABELS[task.priority]}
          />
          <DetailRow
            icon={isDone ? 'checkmark-circle-outline' : 'time-outline'}
            label="Статус"
            labelColor={colors.textMuted}
            borderColor={colors.border}
            color={isDone ? colors.success : colors.text}
            text={isDone ? 'Выполнено' : 'Активна'}
          />
          <DetailRow
            icon="calendar-outline"
            label="Создана"
            labelColor={colors.textMuted}
            borderColor={colors.border}
            color={colors.text}
            text={new Date(task.createdAt).toLocaleDateString('ru-RU')}
          />
          <DetailRow
            icon="alarm-outline"
            label="Срок"
            labelColor={colors.textMuted}
            borderColor={colors.border}
            color={overdue ? colors.danger : colors.text}
            text={task.dueDate ? `${formatIsoDate(task.dueDate)}${overdue ? ' · просрочена' : ''}` : '—'}
          />
        </View>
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
  card: { flexDirection: 'row', borderRadius: radius.md, borderWidth: 1, overflow: 'hidden', marginBottom: spacing.xs },
  stripe: { width: 3 },
  cardBody: { flex: 1, padding: spacing.md, gap: spacing.xs },
  title: { fontSize: 22, marginBottom: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm + 4,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  rowLabel: { flex: 1 },
  rowText: { fontSize: 15, fontWeight: '600', fontVariant: ['tabular-nums'] },
});
