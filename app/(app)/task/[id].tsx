import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { ApiError } from '../../../src/api/client';
import { AppButton } from '../../../src/components/ui/AppButton';
import { EmptyState } from '../../../src/components/ui/EmptyState';
import { Screen } from '../../../src/components/ui/Screen';
import { PRIORITY_LABELS, priorityColor } from '../../../src/constants/priority';
import { useTheme } from '../../../src/context/ThemeContext';
import { useTaskQuery, useUpdateTask } from '../../../src/features/tasks/useTasksQuery';
import { radius, spacing } from '../../../src/theme/spacing';
import { TaskRouteParams } from '../../../src/types/navigation';
import { formatIsoDate } from '../../../src/utils/date';
import { isOverdue } from '../../../src/utils/task';

export default function TaskDetailsScreen() {
  const { id } = useLocalSearchParams<Partial<TaskRouteParams>>();
  const { colors } = useTheme();
  const { data: task, isPending, isError, error, refetch } = useTaskQuery(id);
  const updateMutation = useUpdateTask();

  if (isPending) {
    return (
      <Screen>
        <View style={sheet.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </Screen>
    );
  }

  if (isError) {
    const isMissing = error instanceof ApiError && error.status === 404;
    return (
      <Screen>
        <EmptyState
          icon={isMissing ? 'help-circle-outline' : 'cloud-offline-outline'}
          title={isMissing ? 'Задача не найдена' : 'Не удалось загрузить задачу'}
          description={isMissing ? 'Возможно, она была удалена' : error.message}
          actionLabel={isMissing ? 'К списку задач' : 'Повторить'}
          onAction={isMissing ? () => router.replace('/') : () => void refetch()}
        />
      </Screen>
    );
  }

  const isDone = task.status === 'completed';
  const accent = priorityColor(task.priority, colors);

  return (
    <Screen scrollable>
      <View style={[sheet.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[sheet.title, { color: colors.text }]}>{task.title}</Text>
        <View style={sheet.row}>
          <Ionicons name="book-outline" size={18} color={colors.textMuted} />
          <Text style={[sheet.rowText, { color: colors.textMuted }]}>{task.subject}</Text>
        </View>
        <View style={sheet.row}>
          <Ionicons name="flag" size={18} color={accent} />
          <Text style={[sheet.rowText, { color: accent }]}>Приоритет: {PRIORITY_LABELS[task.priority]}</Text>
        </View>
        <View style={sheet.row}>
          <Ionicons
            name={isDone ? 'checkmark-circle' : 'time-outline'}
            size={18}
            color={isDone ? colors.success : colors.textMuted}
          />
          <Text style={[sheet.rowText, { color: isDone ? colors.success : colors.textMuted }]}>
            {isDone ? 'Выполнено' : 'Активна'}
          </Text>
        </View>
        <View style={sheet.row}>
          <Ionicons name="calendar-outline" size={18} color={colors.textMuted} />
          <Text style={[sheet.rowText, { color: colors.textMuted }]}>
            Создана: {new Date(task.createdAt).toLocaleDateString('ru-RU')}
          </Text>
        </View>
        {!!task.dueDate && (
          <View style={sheet.row}>
            <Ionicons name="alarm-outline" size={18} color={isOverdue(task) ? colors.danger : colors.textMuted} />
            <Text style={[sheet.rowText, { color: isOverdue(task) ? colors.danger : colors.textMuted }]}>
              Срок: {formatIsoDate(task.dueDate)}
              {isOverdue(task) ? ' (просрочена)' : ''}
            </Text>
          </View>
        )}
      </View>
      <AppButton
        icon={isDone ? 'refresh' : 'checkmark'}
        label={
          updateMutation.isPending ? 'Сохранение…' : isDone ? 'Вернуть в активные' : 'Отметить выполненной'
        }
        disabled={updateMutation.isPending}
        onPress={() => updateMutation.mutate({ id: task.id, input: { status: isDone ? 'active' : 'completed' } })}
      />
      {updateMutation.isError && (
        <Text style={[sheet.rowText, { color: colors.danger }]}>{updateMutation.error.message}</Text>
      )}
      <AppButton
        icon="create-outline"
        variant="secondary"
        label="Редактировать"
        onPress={() => router.push({ pathname: '/task/edit/[id]', params: { id: task.id } })}
      />
    </Screen>
  );
}

const sheet = StyleSheet.create({
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: radius.lg, padding: spacing.md + 2, gap: spacing.sm + 2, borderWidth: 1 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  rowText: { fontSize: 15 },
});
