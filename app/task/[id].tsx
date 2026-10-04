import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PRIORITY_LABELS, priorityColor } from '../../src/components/priority';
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
        <Ionicons name="help-circle-outline" size={52} color={colors.textMuted} />
        <Text style={[sheet.missing, { color: colors.text }]}>Задача не найдена</Text>
        <Pressable style={[sheet.btn, { backgroundColor: colors.primary }]} onPress={() => router.replace('/')}>
          <Text style={[sheet.btnText, { color: colors.onPrimary }]}>К списку задач</Text>
        </Pressable>
      </View>
    );
  }

  const accent = priorityColor(task.priority, colors);

  return (
    <View style={sheet.screen}>
      <View style={[sheet.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[sheet.title, { color: colors.text }]}>{task.title}</Text>
        <View style={sheet.row}>
          <Ionicons name="book-outline" size={18} color={colors.textMuted} />
          <Text style={[sheet.rowText, { color: colors.textMuted }]}>{task.subject}</Text>
        </View>
        <View style={sheet.row}>
          <Ionicons name="flag" size={18} color={accent} />
          <Text style={[sheet.rowText, { color: accent }]}>Приоритет: {PRIORITY_LABELS[task.priority]}</Text>
        </View>
        <View style={sheet.row}>
          <Ionicons
            name={task.isCompleted ? 'checkmark-circle' : 'time-outline'}
            size={18}
            color={task.isCompleted ? colors.success : colors.textMuted}
          />
          <Text style={[sheet.rowText, { color: task.isCompleted ? colors.success : colors.textMuted }]}>
            {task.isCompleted ? 'Выполнено' : 'Активна'}
          </Text>
        </View>
      </View>
      <Pressable style={[sheet.btn, { backgroundColor: colors.primary }]} onPress={() => toggleTask(task.id)}>
        <Ionicons name={task.isCompleted ? 'refresh' : 'checkmark'} size={20} color={colors.onPrimary} />
        <Text style={[sheet.btnText, { color: colors.onPrimary }]}>
          {task.isCompleted ? 'Вернуть в активные' : 'Отметить выполненной'}
        </Text>
      </Pressable>
      <Pressable
        style={[sheet.btn, { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card }]}
        onPress={() => router.push({ pathname: '/task/edit/[id]', params: { id: task.id } })}
      >
        <Ionicons name="create-outline" size={20} color={colors.text} />
        <Text style={[sheet.btnText, { color: colors.text }]}>Редактировать</Text>
      </Pressable>
    </View>
  );
}

const sheet = StyleSheet.create({
  screen: { padding: 20, gap: 12 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 20 },
  missing: { fontSize: 18, fontWeight: '600' },
  card: { borderRadius: 20, padding: 18, gap: 10, borderWidth: 1 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowText: { fontSize: 15 },
  btn: {
    flexDirection: 'row',
    gap: 8,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: { fontWeight: '700', fontSize: 15 },
});
