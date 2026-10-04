import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { TaskCard } from './src/components/TaskCard';
import { TaskDraft, TaskForm } from './src/components/TaskForm';
import { palette } from './src/theme/palette';
import { Task } from './src/types/task';

type Filter = 'all' | 'active' | 'completed';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Все' },
  { key: 'active', label: 'Активные' },
  { key: 'completed', label: 'Выполненные' },
];

const INITIAL_TASKS: Task[] = [
  { id: '1', title: 'Сдать лабораторную №1', subject: 'Мобильная разработка', priority: 'high', isCompleted: false },
  { id: '2', title: 'Повторить интегралы', subject: 'Математика', priority: 'medium', isCompleted: true },
  { id: '3', title: 'Прочитать главу 4', subject: 'Базы данных', priority: 'low', isCompleted: false },
  { id: '4', title: 'Подготовить доклад', subject: 'Английский язык', priority: 'medium', isCompleted: false },
];

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [isFormVisible, setFormVisible] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');

  const completedCount = tasks.filter((task) => task.isCompleted).length;
  const visibleTasks = tasks.filter((task) =>
    filter === 'all' ? true : filter === 'completed' ? task.isCompleted : !task.isCompleted,
  );

  const addTask = (draft: TaskDraft) => {
    const task: Task = { id: String(Date.now()), ...draft, isCompleted: false };
    setTasks((currentList) => [task, ...currentList]);
    setFormVisible(false);
  };

  const toggleTask = (id: string) =>
    setTasks((currentList) =>
      currentList.map((entry) => (entry.id === id ? { ...entry, isCompleted: !entry.isCompleted } : entry)),
    );

  const deleteTask = (id: string) => setTasks((currentList) => currentList.filter((entry) => entry.id !== id));

  return (
    <SafeAreaProvider>
      <SafeAreaView style={sheet.container}>
        <StatusBar style="dark" />
        <FlatList
          data={visibleTasks}
          keyExtractor={(taskEntry) => taskEntry.id}
          renderItem={({ item: taskEntry }) => (
            <TaskCard task={taskEntry} onToggle={toggleTask} onDelete={deleteTask} />
          )}
          contentContainerStyle={sheet.list}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <View style={sheet.header}>
              <Text style={sheet.heading}>Campus Planner</Text>
              <Text style={sheet.subheading}>Учебные задачи на сегодня</Text>
              <View style={sheet.statsRow}>
                <View style={[sheet.statTile, { backgroundColor: palette.primarySoft }]}>
                  <Text style={[sheet.statNumber, { color: palette.primary }]}>{tasks.length}</Text>
                  <Text style={sheet.statCaption}>Всего</Text>
                </View>
                <View style={[sheet.statTile, { backgroundColor: palette.successSoft }]}>
                  <Text style={[sheet.statNumber, { color: palette.success }]}>{completedCount}</Text>
                  <Text style={sheet.statCaption}>Выполнено</Text>
                </View>
              </View>
              {isFormVisible && <TaskForm onSubmit={addTask} />}
              <View style={sheet.filters}>
                {FILTERS.map((option) => {
                  const isCurrent = filter === option.key;
                  return (
                    <Pressable
                      key={option.key}
                      style={[sheet.filter, isCurrent && sheet.filterActive]}
                      onPress={() => setFilter(option.key)}
                    >
                      <Text style={[sheet.filterText, isCurrent && sheet.filterTextActive]}>{option.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          }
          ListEmptyComponent={
            <View style={sheet.emptyBox}>
              <Ionicons name="clipboard-outline" size={44} color={palette.textMuted} />
              <Text style={sheet.empty}>Список пока пуст</Text>
            </View>
          }
        />
        <Pressable
          accessibilityLabel={isFormVisible ? 'Закрыть форму' : 'Добавить задачу'}
          style={sheet.fab}
          onPress={() => setFormVisible((visible) => !visible)}
        >
          <Ionicons name={isFormVisible ? 'close' : 'add'} size={28} color={palette.onPrimary} />
        </Pressable>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const sheet = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.background },
  list: { padding: 20, paddingBottom: 110 },
  header: { marginBottom: 4 },
  heading: { fontSize: 30, fontWeight: '800', color: palette.text },
  subheading: { fontSize: 15, color: palette.textMuted, marginTop: 2, marginBottom: 16 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 18 },
  statTile: { flex: 1, borderRadius: 16, padding: 14 },
  statNumber: { fontSize: 28, fontWeight: '800' },
  statCaption: { fontSize: 13, color: palette.textMuted, marginTop: 2 },
  filters: {
    flexDirection: 'row',
    backgroundColor: palette.border,
    borderRadius: 14,
    padding: 4,
    marginBottom: 14,
  },
  filter: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 11 },
  filterActive: { backgroundColor: palette.card },
  filterText: { fontSize: 13, color: palette.textMuted },
  filterTextActive: { color: palette.primary, fontWeight: '700' },
  emptyBox: { alignItems: 'center', gap: 8, marginTop: 40 },
  empty: { color: palette.textMuted, fontSize: 15 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: palette.primary,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
});
