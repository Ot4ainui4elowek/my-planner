import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Text } from 'react-native';
import { ApiError } from '../../../../src/api/client';
import { useTheme } from '../../../../src/context/ThemeContext';
import { TaskForm } from '../../../../src/components/task/TaskForm';
import { EmptyState } from '../../../../src/components/ui/EmptyState';
import { Screen } from '../../../../src/components/ui/Screen';
import { useTaskQuery, useUpdateTask } from '../../../../src/features/tasks/useTasksQuery';
import { TaskRouteParams } from '../../../../src/types/navigation';
import { CreateTaskInput } from '../../../../src/types/task';

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<Partial<TaskRouteParams>>();
  const { colors } = useTheme();
  const { data: task, isPending, isError, error, refetch } = useTaskQuery(id);
  const updateMutation = useUpdateTask();

  if (isPending) {
    return (
      <Screen>
        <ActivityIndicator size="large" color={colors.primary} />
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
          description={isMissing ? undefined : error.message}
          actionLabel={isMissing ? 'К списку задач' : 'Повторить'}
          onAction={isMissing ? () => router.replace('/') : () => void refetch()}
        />
      </Screen>
    );
  }

  const handleSave = (input: CreateTaskInput) => {
    updateMutation.mutate({ id: task.id, input }, { onSuccess: () => router.back() });
  };

  return (
    <Screen scrollable>
      <TaskForm
        initialValues={{
          title: task.title,
          subject: task.subject,
          priority: task.priority,
          dueDate: task.dueDate,
        }}
        submitLabel="Сохранить"
        isSubmitting={updateMutation.isPending}
        onSave={handleSave}
      />
      {updateMutation.isError && (
        <Text style={{ color: colors.danger, fontSize: 13 }}>{updateMutation.error.message}</Text>
      )}
    </Screen>
  );
}
