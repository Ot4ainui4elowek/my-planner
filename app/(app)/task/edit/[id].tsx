import { router, useLocalSearchParams } from 'expo-router';
import { TaskForm } from '../../../../src/components/task/TaskForm';
import { EmptyState } from '../../../../src/components/ui/EmptyState';
import { Screen } from '../../../../src/components/ui/Screen';
import { useTasks } from '../../../../src/hooks/useTasks';
import { TaskRouteParams } from '../../../../src/types/navigation';
import { CreateTaskInput } from '../../../../src/types/task';

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<Partial<TaskRouteParams>>();
  const { getTaskById, updateTask } = useTasks();
  const task = id ? getTaskById(id) : undefined;

  if (!task) {
    return (
      <Screen>
        <EmptyState
          icon="help-circle-outline"
          title="Задача не найдена"
          actionLabel="К списку задач"
          onAction={() => router.replace('/')}
        />
      </Screen>
    );
  }

  const handleSave = (input: CreateTaskInput) => {
    updateTask(task.id, input);
    router.back();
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
        onSave={handleSave}
      />
    </Screen>
  );
}
