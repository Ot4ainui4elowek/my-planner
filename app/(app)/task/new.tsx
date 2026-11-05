import { router } from 'expo-router';
import { Text } from 'react-native';
import { useTheme } from '../../../src/context/ThemeContext';
import { useEffect, useRef, useState } from 'react';
import { TaskForm } from '../../../src/components/task/TaskForm';
import { Screen } from '../../../src/components/ui/Screen';
import { useCreateTask } from '../../../src/features/tasks/useTasksQuery';
import { clearDraft, loadDraft, saveDraft } from '../../../src/storage/storage';
import { CreateTaskInput } from '../../../src/types/task';
import { askConfirmation } from '../../../src/utils/confirm';

export default function CreateTaskScreen() {
  const { colors } = useTheme();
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
        router.back();
      },
    });
  };

  if (!isReady) return <Screen>{null}</Screen>;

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
      {createMutation.isError && (
        <Text style={{ color: colors.danger, fontSize: 13 }}>{createMutation.error.message}</Text>
      )}
    </Screen>
  );
}
