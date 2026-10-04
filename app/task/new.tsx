import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet } from 'react-native';
import { TaskForm } from '../../src/components/TaskForm';
import { useTasks } from '../../src/context/TasksContext';
import { clearDraft, loadDraft, saveDraft } from '../../src/storage/storage';
import { TaskDraft } from '../../src/types/task';

export default function CreateTaskScreen() {
  const { addTask } = useTasks();
  const [restoredDraft, setRestoredDraft] = useState<TaskDraft | undefined>();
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
            setRestoredDraft(found);
            setReady(true);
          },
        },
      ]);
    });
    return () => {
      isAborted = true;
    };
  }, []);

  const handleSave = async (draft: TaskDraft) => {
    wasSaved.current = true;
    addTask(draft);
    await clearDraft();
    router.back();
  };

  if (!isReady) return null;

  return (
    <ScrollView contentContainerStyle={sheet.content} keyboardShouldPersistTaps="handled">
      <TaskForm
        initialDraft={restoredDraft}
        submitLabel="Добавить"
        onSave={handleSave}
        onDraftChange={(draft) => {
          if (!wasSaved.current) void saveDraft(draft);
        }}
      />
    </ScrollView>
  );
}

const sheet = StyleSheet.create({
  content: { padding: 16 },
});
