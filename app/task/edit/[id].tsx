import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { TaskForm } from '../../../src/components/TaskForm';
import { useTasks } from '../../../src/context/TasksContext';
import { useTheme } from '../../../src/context/ThemeContext';
import { TaskDraft } from '../../../src/types/task';

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { getTaskById, updateTask } = useTasks();
  const task = id ? getTaskById(id) : undefined;

  if (!task) {
    return (
      <View style={sheet.centered}>
        <Ionicons name="help-circle-outline" size={52} color={colors.textMuted} />
        <Text style={[sheet.missing, { color: colors.text }]}>Задача не найдена</Text>
        <Pressable style={[sheet.btn, { backgroundColor: colors.primary }]} onPress={() => router.replace('/')}>
          <Text style={[sheet.btnText, { color: colors.onPrimary }]}>К списку задач</Text>
        </Pressable>
      </View>
    );
  }

  const handleSave = (draft: TaskDraft) => {
    updateTask(task.id, draft);
    router.back();
  };

  return (
    <ScrollView contentContainerStyle={sheet.content} keyboardShouldPersistTaps="handled">
      <TaskForm
        initialDraft={{ title: task.title, subject: task.subject, priority: task.priority }}
        submitLabel="Сохранить"
        onSave={handleSave}
      />
    </ScrollView>
  );
}

const sheet = StyleSheet.create({
  content: { padding: 20 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 20 },
  missing: { fontSize: 18, fontWeight: '600' },
  btn: { borderRadius: 14, paddingVertical: 14, paddingHorizontal: 20, alignItems: 'center' },
  btnText: { fontWeight: '700', fontSize: 15 },
});
