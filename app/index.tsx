import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ProgressSummary } from '../src/components/task/ProgressSummary';
import { SwipeableTaskCard } from '../src/components/task/SwipeableTaskCard';
import { EmptyState } from '../src/components/ui/EmptyState';
import { Screen } from '../src/components/ui/Screen';
import { useTheme } from '../src/context/ThemeContext';
import { useTasks } from '../src/hooks/useTasks';
import { radius, spacing } from '../src/theme/spacing';
import { StatusFilter, Task } from '../src/types/task';
import { countTasks, filterByStatus, filterTasks, sortByPriority } from '../src/utils/task';

const UNDO_WINDOW_MS = 5000;

const FILTER_OPTIONS: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'Все' },
  { key: 'active', label: 'Активные' },
  { key: 'completed', label: 'Выполненные' },
];

export default function TaskListScreen() {
  const { colors } = useTheme();
  const { tasks, toggleTaskStatus, removeTask, restoreTask } = useTasks();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchText, setSearchText] = useState('');

  const counts = useMemo(() => countTasks(tasks), [tasks]);
  const visibleTasks = useMemo(
    () => sortByPriority(filterTasks(filterByStatus(tasks, statusFilter), searchText)),
    [tasks, statusFilter, searchText],
  );
  const isSearching = searchText.trim() !== '';

  const [removedTask, setRemovedTask] = useState<Task | null>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (undoTimer.current) clearTimeout(undoTimer.current);
    },
    [],
  );

  const handleDelete = useCallback(
    (id: string) => {
      const target = tasks.find((entry) => entry.id === id);
      if (!target) return;
      removeTask(id);
      setRemovedTask(target);
      if (undoTimer.current) clearTimeout(undoTimer.current);
      undoTimer.current = setTimeout(() => setRemovedTask(null), UNDO_WINDOW_MS);
    },
    [tasks, removeTask],
  );

  const handleUndo = () => {
    if (!removedTask) return;
    if (undoTimer.current) clearTimeout(undoTimer.current);
    restoreTask(removedTask);
    setRemovedTask(null);
  };

  return (
    <Screen>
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
        keyboardShouldPersistTaps="handled"
        renderItem={({ item: task }) => (
          <SwipeableTaskCard
            task={task}
            onOpen={(id) => router.push({ pathname: '/task/[id]', params: { id } })}
            onEdit={(id) => router.push({ pathname: '/task/edit/[id]', params: { id } })}
            onToggle={toggleTaskStatus}
            onDelete={handleDelete}
          />
        )}
        ListHeaderComponent={
          <View style={sheet.header}>
            <Text style={[sheet.heading, { color: colors.text }]}>Campus Planner</Text>
            <Text style={[sheet.stats, { color: colors.textMuted }]}>
              Всего: {counts.total} · Активных: {counts.active} · Выполнено: {counts.completed}
            </Text>
            <ProgressSummary counts={counts} />
            <View style={[sheet.searchBox, { backgroundColor: colors.surface }]}>
              <Ionicons name="search" size={18} color={colors.textMuted} />
              <TextInput
                style={[sheet.searchInput, { color: colors.text }]}
                placeholder="Поиск по названию или предмету"
                placeholderTextColor={colors.textMuted}
                value={searchText}
                onChangeText={setSearchText}
              />
              {isSearching && (
                <Pressable accessibilityLabel="Очистить поиск" hitSlop={8} onPress={() => setSearchText('')}>
                  <Ionicons name="close-circle" size={18} color={colors.textMuted} />
                </Pressable>
              )}
            </View>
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
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon={isSearching ? 'search' : 'checkmark-done-circle-outline'}
            title={isSearching ? 'Ничего не найдено' : 'Список пока пуст'}
            description={isSearching ? 'Попробуйте изменить запрос' : 'Добавьте первую учебную задачу'}
            actionLabel={isSearching ? undefined : 'Добавить задачу'}
            onAction={isSearching ? undefined : () => router.push('/task/new')}
          />
        }
      />
      <Pressable
        accessibilityLabel="Добавить задачу"
        style={[sheet.fab, { backgroundColor: colors.primary }]}
        onPress={() => router.push('/task/new')}
      >
        <Ionicons name="add" size={30} color={colors.onPrimary} />
      </Pressable>
      {removedTask ? (
        <Animated.View
          entering={FadeInDown}
          exiting={FadeOutDown}
          style={[sheet.undoBar, { backgroundColor: colors.text }]}
        >
          <Ionicons name="trash-outline" size={18} color={colors.background} />
          <Text style={[sheet.undoText, { color: colors.background }]} numberOfLines={1}>
            Удалено: {removedTask.title}
          </Text>
          <Pressable onPress={handleUndo} hitSlop={8}>
            <Text style={[sheet.undoAction, { color: colors.primary }]}>Отменить</Text>
          </Pressable>
        </Animated.View>
      ) : null}
    </Screen>
  );
}

const sheet = StyleSheet.create({
  list: { paddingHorizontal: spacing.md + 4, paddingBottom: 110 },
  header: { gap: spacing.sm + 4, marginBottom: spacing.xs },
  heading: { fontSize: 32, fontWeight: '800' },
  stats: { fontSize: 14, marginTop: -spacing.sm },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.sm - 2,
    paddingHorizontal: spacing.md - 2,
  },
  searchInput: { flex: 1, paddingVertical: spacing.sm + 3, fontSize: 15 },
  filters: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xs },
  filter: { paddingVertical: 7, paddingHorizontal: spacing.md - 2, borderRadius: 18, borderWidth: 1 },
  undoBar: {
    position: 'absolute',
    left: spacing.md + 4,
    right: spacing.md + 4,
    bottom: spacing.lg + 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
  },
  undoText: { flex: 1, fontSize: 14 },
  undoAction: { fontSize: 14, fontWeight: '800' },
  fab: {
    position: 'absolute',
    right: spacing.md + 4,
    bottom: spacing.lg + 4,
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
