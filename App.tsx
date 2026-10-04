import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { TaskCard } from './src/components/TaskCard';
import { TaskDraft, TaskForm } from './src/components/TaskForm';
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
    setTasks((currentList) => currentList.map((entry) => (entry.id === id ? { ...entry, isCompleted: !entry.isCompleted } : entry)));

  const deleteTask = (id: string) => setTasks((currentList) => currentList.filter((entry) => entry.id !== id));

  return (
    <SafeAreaProvider>
      <SafeAreaView style={sheet.container}>
        <StatusBar style="dark" />
        <FlatList
          data={visibleTasks}
          keyExtractor={(taskEntry) => taskEntry.id}
          renderItem={({ item: taskEntry }) => <TaskCard task={taskEntry} onToggle={toggleTask} onDelete={deleteTask} />}
          contentContainerStyle={sheet.list}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <View>
              <Text style={sheet.heading}>Campus Planner</Text>
              <Text style={sheet.stats}>
                Всего: {tasks.length} · Выполнено: {completedCount}
              </Text>
              <Pressable style={sheet.addBtn} onPress={() => setFormVisible((v) => !v)}>
                <Text style={sheet.addBtnText}>{isFormVisible ? 'Скрыть форму' : '+ Добавить задачу'}</Text>
              </Pressable>
              {isFormVisible && <TaskForm onSubmit={addTask} />}
              <View style={sheet.filters}>
                {FILTERS.map((option) => (
                  <Pressable
                    key={option.key}
                    style={[sheet.filter, filter === option.key && sheet.filterActive]}
                    onPress={() => setFilter(option.key)}
                  >
                    <Text style={[sheet.filterText, filter === option.key && sheet.filterTextActive]}>{option.label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          }
          ListEmptyComponent={<Text style={sheet.empty}>Список пока пуст</Text>}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const sheet = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f2f3f7' },
  list: { padding: 16 },
  heading: { fontSize: 26, fontWeight: '700', color: '#1b1b1f' },
  stats: { fontSize: 14, color: '#5c5c66', marginTop: 4, marginBottom: 12 },
  addBtn: { backgroundColor: '#3b5bdb', borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginBottom: 12 },
  addBtnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  filters: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  filter: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 8, backgroundColor: '#e3e5ee' },
  filterActive: { backgroundColor: '#1b1b1f' },
  filterText: { fontSize: 13, color: '#1b1b1f' },
  filterTextActive: { color: '#fff', fontWeight: '600' },
  empty: { textAlign: 'center', color: '#8a8a94', marginTop: 32, fontSize: 15 },
});
