import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { TaskCard } from '../src/components/TaskCard';
import { useTasks } from '../src/context/TasksContext';
import { useTheme } from '../src/context/ThemeContext';

type StatusFilter = 'all' | 'active' | 'completed';

const FILTER_OPTIONS: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'Все' },
  { key: 'active', label: 'Активные' },
  { key: 'completed', label: 'Выполненные' },
];

export default function TaskListScreen() {
  const { colors } = useTheme();
  const { tasks, toggleTask, removeTask } = useTasks();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const completedCount = tasks.filter((task) => task.isCompleted).length;
  const visibleTasks = tasks.filter((task) =>
    statusFilter === 'all' ? true : statusFilter === 'completed' ? task.isCompleted : !task.isCompleted,
  );

  return (
    <FlatList
      data={visibleTasks}
      keyExtractor={(task) => task.id}
      contentContainerStyle={sheet.list}
      renderItem={({ item: task }) => (
        <TaskCard
          task={task}
          onOpen={(id) => router.push({ pathname: '/task/[id]', params: { id } })}
          onToggle={toggleTask}
          onDelete={removeTask}
        />
      )}
      ListHeaderComponent={
        <View>
          <Text style={[sheet.stats, { color: colors.textMuted }]}>
            Всего: {tasks.length} · Выполнено: {completedCount}
          </Text>
          <View style={sheet.topButtons}>
            <Pressable style={[sheet.mainBtn, { backgroundColor: colors.primary }]} onPress={() => router.push('/task/new')}>
              <Text style={[sheet.mainBtnText, { color: colors.onPrimary }]}>+ Добавить задачу</Text>
            </Pressable>
            <Pressable
              style={[sheet.sideBtn, { borderColor: colors.border }]}
              onPress={() => router.push('/settings')}
            >
              <Text style={{ color: colors.text }}>Настройки</Text>
            </Pressable>
          </View>
          <View style={sheet.filters}>
            {FILTER_OPTIONS.map((option) => {
              const isCurrent = option.key === statusFilter;
              return (
                <Pressable
                  key={option.key}
                  style={[sheet.filter, { backgroundColor: isCurrent ? colors.primary : colors.card }]}
                  onPress={() => setStatusFilter(option.key)}
                >
                  <Text style={{ color: isCurrent ? colors.onPrimary : colors.text, fontSize: 13 }}>{option.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      }
      ListEmptyComponent={<Text style={[sheet.empty, { color: colors.textMuted }]}>Список пока пуст</Text>}
    />
  );
}

const sheet = StyleSheet.create({
  list: { padding: 16 },
  stats: { fontSize: 14, marginBottom: 12 },
  topButtons: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  mainBtn: { flex: 1, borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  mainBtnText: { fontWeight: '600', fontSize: 15 },
  sideBtn: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, justifyContent: 'center' },
  filters: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  filter: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 8 },
  empty: { textAlign: 'center', marginTop: 32, fontSize: 15 },
});
