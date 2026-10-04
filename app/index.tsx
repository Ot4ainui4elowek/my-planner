import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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
  const tabCounts: Record<StatusFilter, number> = {
    all: tasks.length,
    active: tasks.length - completedCount,
    completed: completedCount,
  };
  const visibleTasks = tasks.filter((task) =>
    statusFilter === 'all' ? true : statusFilter === 'completed' ? task.isCompleted : !task.isCompleted,
  );

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={[sheet.root, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: '',
          headerRight: () => (
            <Pressable accessibilityLabel="Настройки" hitSlop={10} onPress={() => router.push('/settings')}>
              <Ionicons name="settings-outline" size={24} color={colors.text} />
            </Pressable>
          ),
        }}
      />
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
          <View style={sheet.header}>
            <View style={sheet.filters}>
              {FILTER_OPTIONS.map((option) => {
                const isCurrent = option.key === statusFilter;
                return (
                  <Pressable
                    key={option.key}
                    style={[
                      sheet.filter,
                      { borderColor: isCurrent ? colors.primarySoft : colors.border },
                      isCurrent && { backgroundColor: colors.primarySoft },
                    ]}
                    onPress={() => setStatusFilter(option.key)}
                  >
                    <Text
                      style={{
                        color: isCurrent ? colors.primary : colors.textMuted,
                        fontSize: 13,
                        fontWeight: isCurrent ? '700' : '400',
                      }}
                    >
                      {option.label} {tabCounts[option.key]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={sheet.emptyBox}>
            <Ionicons name="checkmark-done-circle-outline" size={56} color={colors.ring} />
            <Text style={[sheet.empty, { color: colors.textMuted }]}>Список пока пуст</Text>
          </View>
        }
      />
      <Pressable
        accessibilityLabel="Добавить задачу"
        style={[sheet.fab, { backgroundColor: colors.primary }]}
        onPress={() => router.push('/task/new')}
      >
        <Ionicons name="add" size={30} color={colors.onPrimary} />
      </Pressable>
    </SafeAreaView>
  );
}

const sheet = StyleSheet.create({
  root: { flex: 1 },
  list: { paddingHorizontal: 20, paddingBottom: 110 },
  header: { marginBottom: 4 },
  filters: { flexDirection: 'row', gap: 8, marginBottom: 6 },
  filter: { paddingVertical: 7, paddingHorizontal: 14, borderRadius: 18, borderWidth: 1 },
  emptyBox: { alignItems: 'center', gap: 8, marginTop: 56 },
  empty: { fontSize: 16 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 28,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
});
