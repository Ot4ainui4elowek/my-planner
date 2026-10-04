import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { TaskForm } from '../../src/components/task/TaskForm';
import { Screen } from '../../src/components/ui/Screen';
import { useTasks } from '../../src/hooks/useTasks';
import { clearDraft, loadDraft, saveDraft } from '../../src/storage/storage';
import { CreateTaskInput } from '../../src/types/task';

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
      Alert.alert('Черновик', 'Найден несохранённый черновик. Восстановить?', [
        {
          text: 'Нет',
          style: 'cancel',
          onPress: () => {
            void clearDraft();
            setReady(true);
          },
        },
        {
          text: 'Восстановить',
          onPress: () => {
            setRestoredValues(found);
            setReady(true);
          },
        },
      ]);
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
