import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { TaskForm } from '../../../src/components/task/TaskForm';
import { Screen } from '../../../src/components/ui/Screen';
import { useTasks } from '../../../src/hooks/useTasks';
import { clearDraft, loadDraft, saveDraft } from '../../../src/storage/storage';
import { CreateTaskInput } from '../../../src/types/task';
import { askConfirmation } from '../../../src/utils/confirm';

export default function CreateTaskScreen() {
  const { createTask } = useTasks();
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

  const handleSave = async (input: CreateTaskInput) => {
    wasSaved.current = true;
    createTask(input);
    await clearDraft();
    router.back();
  };

  if (!isReady) return <Screen>{null}</Screen>;

  return (
    <Screen scrollable>
      <TaskForm
        initialValues={restoredValues}
        submitLabel="Добавить"
        onSave={handleSave}
        onValuesChange={(input) => {
          if (!wasSaved.current) void saveDraft(input);
        }}
      />
    </Screen>
  );
}
