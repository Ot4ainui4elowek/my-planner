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
  const visibleTasks = tasks.filter((task) =>
    statusFilter === 'all' ? true : statusFilter === 'completed' ? task.isCompleted : !task.isCompleted,
  );

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={[sheet.root, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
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
            <Text style={[sheet.subheading, { color: colors.textMuted }]}>Учебные задачи на сегодня</Text>
            <View style={sheet.statsRow}>
              <View style={[sheet.statTile, { backgroundColor: colors.primarySoft }]}>
                <Text style={[sheet.statNumber, { color: colors.primary }]}>{tasks.length}</Text>
                <Text style={[sheet.statCaption, { color: colors.textMuted }]}>Всего</Text>
              </View>
              <View style={[sheet.statTile, { backgroundColor: colors.successSoft }]}>
                <Text style={[sheet.statNumber, { color: colors.success }]}>{completedCount}</Text>
                <Text style={[sheet.statCaption, { color: colors.textMuted }]}>Выполнено</Text>
              </View>
            </View>
            <View style={[sheet.filters, { backgroundColor: colors.border }]}>
              {FILTER_OPTIONS.map((option) => {
                const isCurrent = option.key === statusFilter;
                return (
                  <Pressable
                    key={option.key}
                    style={[sheet.filter, isCurrent && { backgroundColor: colors.card }]}
                    onPress={() => setStatusFilter(option.key)}
                  >
                    <Text
                      style={{
                        color: isCurrent ? colors.primary : colors.textMuted,
                        fontSize: 13,
                        fontWeight: isCurrent ? '700' : '400',
                      }}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={sheet.emptyBox}>
            <Ionicons name="clipboard-outline" size={44} color={colors.textMuted} />
            <Text style={[sheet.empty, { color: colors.textMuted }]}>Список пока пуст</Text>
          </View>
        }
      />
      <Pressable
        accessibilityLabel="Добавить задачу"
        style={[sheet.fab, { backgroundColor: colors.primary, shadowColor: colors.primary }]}
        onPress={() => router.push('/task/new')}
      >
        <Ionicons name="add" size={28} color={colors.onPrimary} />
      </Pressable>
    </SafeAreaView>
  );
}

const sheet = StyleSheet.create({
  root: { flex: 1 },
  list: { padding: 20, paddingBottom: 110 },
  header: { marginBottom: 4 },
  subheading: { fontSize: 15, marginBottom: 14 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 18 },
  statTile: { flex: 1, borderRadius: 16, padding: 14 },
  statNumber: { fontSize: 28, fontWeight: '800' },
  statCaption: { fontSize: 13, marginTop: 2 },
  filters: { flexDirection: 'row', borderRadius: 14, padding: 4, marginBottom: 14 },
  filter: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 11 },
  emptyBox: { alignItems: 'center', gap: 8, marginTop: 40 },
  empty: { fontSize: 15 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
});
