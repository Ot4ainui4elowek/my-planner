import { useLocalSearchParams } from 'expo-router';
import { goBackOrHome } from '../../../../src/utils/navigation';
import { TaskForm } from '../../../../src/components/task/TaskForm';
import { TaskLoadError } from '../../../../src/components/task/TaskLoadError';
import { ErrorText } from '../../../../src/components/ui/ErrorText';
import { LoadingState } from '../../../../src/components/ui/LoadingState';
import { Screen } from '../../../../src/components/ui/Screen';
import { useTaskQuery, useUpdateTask } from '../../../../src/features/tasks/useTasksQuery';
import { TaskRouteParams } from '../../../../src/types/navigation';
import { CreateTaskInput } from '../../../../src/types/task';

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<Partial<TaskRouteParams>>();
  const { data: task, isPending, isError, error, refetch } = useTaskQuery(id);
  const updateMutation = useUpdateTask();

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

  const handleSave = (input: CreateTaskInput) => {
    updateMutation.mutate({ id: task.id, input }, { onSuccess: goBackOrHome });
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
      <ErrorText error={updateMutation.error} />
    </Screen>
  );
}
