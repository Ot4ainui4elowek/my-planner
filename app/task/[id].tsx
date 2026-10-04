import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PRIORITY_LABELS } from '../../src/components/priority';
import { useTasks } from '../../src/context/TasksContext';
import { useTheme } from '../../src/context/ThemeContext';

export default function TaskDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { getTaskById, toggleTask } = useTasks();
  const task = id ? getTaskById(id) : undefined;

  if (!task) {
    return (
      <View style={sheet.centered}>
        <Text style={[sheet.missing, { color: colors.text }]}>Задача не найдена</Text>
        <Pressable style={[sheet.btn, { backgroundColor: colors.primary }]} onPress={() => router.replace('/')}>
          <Text style={[sheet.btnText, { color: colors.onPrimary }]}>К списку задач</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={sheet.screen}>
      <View style={[sheet.card, { backgroundColor: colors.card }]}>
        <Text style={[sheet.title, { color: colors.text }]}>{task.title}</Text>
        <Text style={[sheet.row, { color: colors.textMuted }]}>Предмет: {task.subject}</Text>
        <Text style={[sheet.row, { color: colors.textMuted }]}>Приоритет: {PRIORITY_LABELS[task.priority]}</Text>
        <Text style={[sheet.row, { color: colors.textMuted }]}>
          Статус: {task.isCompleted ? 'Выполнено' : 'Активна'}
        </Text>
      </View>
      <Pressable style={[sheet.btn, { backgroundColor: colors.primary }]} onPress={() => toggleTask(task.id)}>
        <Text style={[sheet.btnText, { color: colors.onPrimary }]}>
          {task.isCompleted ? 'Вернуть в активные' : 'Отметить выполненной'}
        </Text>
      </Pressable>
      <Pressable
        style={[sheet.btn, { borderWidth: 1, borderColor: colors.border }]}
        onPress={() => router.push({ pathname: '/task/edit/[id]', params: { id: task.id } })}
      >
        <Text style={[sheet.btnText, { color: colors.text }]}>Редактировать</Text>
      </Pressable>
    </View>
  );
}

const sheet = StyleSheet.create({
  screen: { padding: 16, gap: 12 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 16 },
  missing: { fontSize: 18, fontWeight: '600' },
  card: { borderRadius: 12, padding: 16, gap: 6 },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 6 },
  row: { fontSize: 15 },
  btn: { borderRadius: 10, paddingVertical: 12, paddingHorizontal: 20, alignItems: 'center' },
  btnText: { fontWeight: '600', fontSize: 15 },
});
