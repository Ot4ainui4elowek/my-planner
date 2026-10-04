import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ProgressSummary } from '../src/components/task/ProgressSummary';
import { SwipeableTaskCard } from '../src/components/task/SwipeableTaskCard';
import { AppButton } from '../src/components/ui/AppButton';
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
            <Text style={[sheet.stats, { color: colors.textMuted }]}>
              Всего: {counts.total} · Активных: {counts.active} · Выполнено: {counts.completed}
            </Text>
            <ProgressSummary counts={counts} />
            <View style={sheet.topButtons}>
              <View style={sheet.grow}>
                <AppButton label="+ Добавить задачу" onPress={() => router.push('/task/new')} />
              </View>
              <AppButton variant="secondary" label="Настройки" onPress={() => router.push('/settings')} />
            </View>
            <TextInput
              style={[sheet.search, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }]}
              placeholder="Поиск по названию или предмету"
              placeholderTextColor={colors.textMuted}
              value={searchText}
              onChangeText={setSearchText}
            />
            <View style={sheet.filters}>
              {FILTER_OPTIONS.map((option) => {
                const isCurrent = option.key === statusFilter;
                return (
                  <Pressable
                    key={option.key}
                    style={[sheet.filter, { backgroundColor: isCurrent ? colors.primary : colors.card }]}
                    onPress={() => setStatusFilter(option.key)}
                  >
                    <Text style={{ color: isCurrent ? colors.onPrimary : colors.text, fontSize: 13 }}>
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
            icon={isSearching ? '🔍' : '📝'}
            title={isSearching ? 'Ничего не найдено' : 'Список пока пуст'}
            description={isSearching ? 'Попробуйте изменить запрос' : 'Добавьте первую учебную задачу'}
            actionLabel={isSearching ? undefined : 'Добавить задачу'}
            onAction={isSearching ? undefined : () => router.push('/task/new')}
          />
        }
      />
      {removedTask && (
        <Animated.View
          entering={FadeInDown}
          exiting={FadeOutDown}
          style={[sheet.undoBar, { backgroundColor: colors.text }]}
        >
          <Text style={[sheet.undoText, { color: colors.background }]} numberOfLines={1}>
            Удалено: {removedTask.title}
          </Text>
          <Pressable onPress={handleUndo}>
            <Text style={[sheet.undoAction, { color: colors.primary }]}>Отменить</Text>
          </Pressable>
        </Animated.View>
      )}
    </Screen>
  );
}

const sheet = StyleSheet.create({
  list: { padding: spacing.md },
  header: { gap: spacing.sm + 4, marginBottom: spacing.sm + 4 },
  stats: { fontSize: 14 },
  topButtons: { flexDirection: 'row', gap: spacing.sm },
  grow: { flex: 1 },
  search: {
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
    fontSize: 15,
  },
  undoBar: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    borderRadius: radius.sm + 2,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
  },
  undoText: { flex: 1, fontSize: 14 },
  undoAction: { fontSize: 14, fontWeight: '700' },
  filters: { flexDirection: 'row', gap: spacing.sm },
  filter: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm, borderRadius: radius.sm },
});
