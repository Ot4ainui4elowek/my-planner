import { goBackOrHome } from '../../../src/utils/navigation';
import { useEffect, useRef, useState } from 'react';
import { TaskForm } from '../../../src/components/task/TaskForm';
import { ErrorText } from '../../../src/components/ui/ErrorText';
import { LoadingState } from '../../../src/components/ui/LoadingState';
import { Screen } from '../../../src/components/ui/Screen';
import { useCreateTask } from '../../../src/features/tasks/useTasksQuery';
import { clearDraft, loadDraft, saveDraft } from '../../../src/storage/storage';
import { CreateTaskInput } from '../../../src/types/task';
import { askConfirmation } from '../../../src/utils/confirm';

export default function CreateTaskScreen() {
  const createMutation = useCreateTask();
  const [restoredValues, setRestoredValues] = useState<CreateTaskInput | undefined>();
  const [isReady, setReady] = useState(false);
  const wasSaved = useRef(false);

  useEffect(() => {
    let isAborted = false;
    loadDraft().then((found) => {
      if (isAborted) return;
      const hasContent = !!found && (found.title.trim() !== '' || found.subject.trim() !== '');
      if (!found || !hasContent) {
        setReady(true);
        return;
      }
      askConfirmation({
        title: 'Черновик',
        message: 'Найден несохранённый черновик. Восстановить?',
        confirmLabel: 'Восстановить',
        cancelLabel: 'Нет',
        onConfirm: () => {
          setRestoredValues(found);
          setReady(true);
        },
        onCancel: () => {
          void clearDraft();
          setReady(true);
        },
      });
    });
    return () => {
      isAborted = true;
    };
  }, []);

  const handleSave = (input: CreateTaskInput) => {
    if (createMutation.isPending) return;
    createMutation.mutate(input, {
      onSuccess: async () => {
        wasSaved.current = true;
        await clearDraft();
        goBackOrHome();
      },
    });
  };

  if (!isReady) {
    return (
      <Screen>
        <LoadingState fill />
      </Screen>
    );
  }

  return (
    <Screen scrollable>
      <TaskForm
        initialValues={restoredValues}
        submitLabel="Добавить"
        isSubmitting={createMutation.isPending}
        onSave={handleSave}
        onValuesChange={(input) => {
          if (!wasSaved.current) void saveDraft(input);
        }}
      />
      <ErrorText error={createMutation.error} />
    </Screen>
  );
}
