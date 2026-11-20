import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { ProgressSummary } from '../../src/components/task/ProgressSummary';
import { SwipeableTaskCard } from '../../src/components/task/SwipeableTaskCard';
import { userMessage } from '../../src/api/client';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { LoadingState } from '../../src/components/ui/LoadingState';
import { Screen } from '../../src/components/ui/Screen';
import { useTheme } from '../../src/context/ThemeContext';
import { useCreateTask, useDeleteTask, useTasksQuery, useUpdateTask } from '../../src/features/tasks/useTasksQuery';
import { radius, spacing } from '../../src/theme/spacing';
import { StatusFilter, Task } from '../../src/types/task';
import { countTasks, filterByStatus, filterTasks, sortByPriority } from '../../src/utils/task';

const UNDO_WINDOW_MS = 5000;

const FILTER_OPTIONS: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'Все' },
  { key: 'active', label: 'Активные' },
  { key: 'completed', label: 'Выполненные' },
];

export default function TaskListScreen() {
  const { colors } = useTheme();
  const tasksQuery = useTasksQuery();
  const updateMutation = useUpdateTask();
  const deleteMutation = useDeleteTask();
  const createMutation = useCreateTask();
  const tasks = useMemo(() => tasksQuery.data ?? [], [tasksQuery.data]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchText, setSearchText] = useState('');

  const counts = useMemo(() => countTasks(tasks), [tasks]);
  const visibleTasks = useMemo(
    () => sortByPriority(filterTasks(filterByStatus(tasks, statusFilter), searchText)),
    [tasks, statusFilter, searchText],
  );
  const isSearching = searchText.trim() !== '';
  const tabCounts: Record<StatusFilter, number> = {
    all: counts.total,
    active: counts.active,
    completed: counts.completed,
  };

  const [removedTask, setRemovedTask] = useState<Task | null>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (undoTimer.current) clearTimeout(undoTimer.current);
    },
    [],
  );

  const handleToggle = useCallback(
    (id: string) => {
      const target = tasks.find((entry) => entry.id === id);
      if (!target) return;
      updateMutation.mutate({ id, input: { status: target.status === 'active' ? 'completed' : 'active' } });
    },
    [tasks, updateMutation],
  );

  const handleDelete = useCallback(
    (id: string) => {
      const target = tasks.find((entry) => entry.id === id);
      if (!target) return;
      deleteMutation.mutate(id, {
        onSuccess: () => {
          setRemovedTask(target);
          if (undoTimer.current) clearTimeout(undoTimer.current);
          undoTimer.current = setTimeout(() => setRemovedTask(null), UNDO_WINDOW_MS);
        },
      });
    },
    [tasks, deleteMutation],
  );

  const handleUndo = () => {
    if (!removedTask || createMutation.isPending) return;
    if (undoTimer.current) clearTimeout(undoTimer.current);
    const { title, subject, priority, status, dueDate } = removedTask;
    createMutation.mutate({ title, subject, priority, status, dueDate });
    setRemovedTask(null);
  };

  const mutationError = updateMutation.error ?? deleteMutation.error ?? createMutation.error;
  const isMutating = updateMutation.isPending || deleteMutation.isPending || createMutation.isPending;

  return (
    <Screen>
      <Stack.Screen
        options={{
          title: '',
          headerRight: () => (
            <View style={sheet.headerActions}>
              <Pressable accessibilityLabel="Календарь дедлайнов" hitSlop={10} onPress={() => router.push('/agenda')}>
                <Ionicons name="calendar-outline" size={24} color={colors.text} />
              </Pressable>
              <Pressable accessibilityLabel="Настройки" hitSlop={10} onPress={() => router.push('/settings')}>
                <Ionicons name="settings-outline" size={24} color={colors.text} />
              </Pressable>
            </View>
          ),
        }}
      />
      <FlatList
        data={visibleTasks}
        keyExtractor={(task) => task.id}
        contentContainerStyle={sheet.list}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={tasksQuery.isRefetching}
            onRefresh={() => void tasksQuery.refetch()}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        renderItem={({ item: task }) => (
          <SwipeableTaskCard
            task={task}
            onOpen={(id) => router.push({ pathname: '/task/[id]', params: { id } })}
            onEdit={(id) => router.push({ pathname: '/task/edit/[id]', params: { id } })}
            onToggle={handleToggle}
            onDelete={handleDelete}
          />
        )}
        ListHeaderComponent={
          <View style={sheet.header}>
            <ProgressSummary counts={counts} />
            {!!mutationError && (
              <Pressable
                onPress={() => {
                  updateMutation.reset();
                  deleteMutation.reset();
                  createMutation.reset();
                }}
                style={[sheet.errorBar, { backgroundColor: colors.surface }]}
              >
                <Ionicons name="alert-circle" size={18} color={colors.danger} />
                <Text style={[sheet.errorText, { color: colors.danger }]}>{userMessage(mutationError)}</Text>
              </Pressable>
            )}
            {isMutating && <ActivityIndicator color={colors.primary} />}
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
                      {option.label} {tabCounts[option.key]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        }
        ListEmptyComponent={
          tasksQuery.isPending ? (
            <LoadingState label="Загрузка задач…" />
          ) : tasksQuery.isError ? (
            <EmptyState
              icon="cloud-offline-outline"
              title="Не удалось загрузить задачи"
              description={userMessage(tasksQuery.error)}
              actionLabel="Повторить"
              onAction={() => void tasksQuery.refetch()}
            />
          ) : (
          <EmptyState
            icon={isSearching ? 'search' : 'checkmark-done-circle-outline'}
            title={isSearching ? 'Ничего не найдено' : 'Список пока пуст'}
            description={isSearching ? 'Попробуйте изменить запрос' : 'Добавьте первую учебную задачу'}
            actionLabel={isSearching ? undefined : 'Добавить задачу'}
            onAction={isSearching ? undefined : () => router.push('/task/new')}
          />
          )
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
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.md + 2 },
  errorBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.sm,
    padding: spacing.sm + 4,
  },
  errorText: { flex: 1, fontSize: 13 },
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
