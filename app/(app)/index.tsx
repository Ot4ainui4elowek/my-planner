import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Animated from 'react-native-reanimated';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { ProgressSummary } from '../../src/components/task/ProgressSummary';
import { SwipeableTaskCard } from '../../src/components/task/SwipeableTaskCard';
import { userMessage } from '../../src/api/client';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { LoadingState } from '../../src/components/ui/LoadingState';
import { Screen } from '../../src/components/ui/Screen';
import { useTheme } from '../../src/context/ThemeContext';
import { useCreateTask, useDeleteTask, useTasksQuery, useUpdateTask } from '../../src/features/tasks/useTasksQuery';
import { enterFade, exitFade } from '../../src/theme/motion';
import { radius, spacing } from '../../src/theme/spacing';
import { typo } from '../../src/theme/typography';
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
  const insets = useSafeAreaInsets();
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
      <Stack.Screen options={{ headerShown: false }} />
      <FlatList
        data={visibleTasks}
        keyExtractor={(task) => task.id}
        contentContainerStyle={[sheet.list, { paddingTop: insets.top + spacing.sm }]}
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
            <View style={sheet.hero}>
              <View style={sheet.heroTop}>
                <View style={sheet.headerActions}>
                  <Pressable
                    accessibilityLabel="Календарь дедлайнов"
                    hitSlop={6}
                    onPress={() => router.push('/agenda')}
                    style={({ pressed }) => [sheet.calendarButton, { backgroundColor: colors.primarySoft }, pressed && sheet.pressed]}
                  >
                    <Ionicons name="calendar" size={16} color={colors.primary} />
                    <Text style={[sheet.calendarText, { color: colors.primary }]}>Дедлайны</Text>
                  </Pressable>
                  <Pressable
                    accessibilityLabel="Настройки"
                    hitSlop={6}
                    onPress={() => router.push('/settings')}
                    style={({ pressed }) => [sheet.iconButton, { backgroundColor: colors.card, borderColor: colors.border }, pressed && sheet.pressed]}
                  >
                    <Ionicons name="options-outline" size={19} color={colors.text} />
                  </Pressable>
                </View>
              </View>
              <Text style={[typo.display, { color: colors.text }]}>Мои задачи</Text>
            </View>
            <ProgressSummary counts={counts} />
            {!!mutationError && (
              <Pressable
                onPress={() => {
                  updateMutation.reset();
                  deleteMutation.reset();
                  createMutation.reset();
                }}
                style={[sheet.errorBar, { borderColor: colors.danger }]}
              >
                <Ionicons name="alert-circle" size={18} color={colors.danger} />
                <Text style={[sheet.errorText, { color: colors.danger }]}>{userMessage(mutationError)}</Text>
              </Pressable>
            )}
            {isMutating && <ActivityIndicator color={colors.primary} />}
            <View style={[sheet.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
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
            <View style={[sheet.segments, { backgroundColor: colors.surface }]}>
              {FILTER_OPTIONS.map((option) => {
                const isCurrent = option.key === statusFilter;
                return (
                  <Pressable
                    key={option.key}
                    style={[sheet.segment, isCurrent && [sheet.segmentCurrent, { backgroundColor: colors.card }]]}
                    onPress={() => setStatusFilter(option.key)}
                  >
                    <Text
                      numberOfLines={1}
                      style={[sheet.segmentText, { color: isCurrent ? colors.text : colors.textMuted }]}
                    >
                      {option.label}
                    </Text>
                    <Text style={[sheet.segmentCount, { color: isCurrent ? colors.primary : colors.textMuted }]}>
                      {tabCounts[option.key]}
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
              actionIcon="refresh"
              onAction={() => void tasksQuery.refetch()}
            />
          ) : (
          <EmptyState
            icon={isSearching ? 'search' : 'checkmark-done-circle-outline'}
            title={isSearching ? 'Ничего не найдено' : 'Список пока пуст'}
            description={isSearching ? 'Попробуйте изменить запрос' : 'Добавьте первую учебную задачу'}
            actionLabel={isSearching ? undefined : 'Добавить задачу'}
            actionIcon="add"
            onAction={isSearching ? undefined : () => router.push('/task/new')}
          />
          )
        }
      />
      <Pressable
        accessibilityLabel="Добавить задачу"
        style={({ pressed }) => [sheet.fab, { backgroundColor: colors.primary }, pressed && sheet.pressed]}
        onPress={() => router.push('/task/new')}
      >
        <Ionicons name="add" size={28} color={colors.onPrimary} />
      </Pressable>
      {removedTask ? (
        <Animated.View
          entering={enterFade}
          exiting={exitFade}
          style={[sheet.undoBar, { backgroundColor: colors.hero }]}
        >
          <Ionicons name="trash-outline" size={18} color={colors.onHeroMuted} />
          <Text style={[sheet.undoText, { color: colors.onHero }]} numberOfLines={1}>
            Удалено: {removedTask.title}
          </Text>
          <Pressable onPress={handleUndo} hitSlop={8}>
            <Text style={[sheet.undoAction, { color: colors.heroAccent }]}>Отменить</Text>
          </Pressable>
        </Animated.View>
      ) : null}
    </Screen>
  );
}

const sheet = StyleSheet.create({
  list: { paddingHorizontal: spacing.md, paddingBottom: 120 },
  header: { gap: spacing.md - 4, marginBottom: spacing.sm + 4 },
  hero: { gap: spacing.xs, paddingTop: spacing.xs, paddingBottom: spacing.xs },
  heroTop: { flexDirection: 'row', justifyContent: 'flex-end' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  calendarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 38,
    paddingHorizontal: spacing.sm + 4,
    borderRadius: radius.sm,
  },
  calendarText: { fontSize: 13, fontWeight: '800', letterSpacing: 0.2 },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.75 },
  errorBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    padding: spacing.sm + 4,
  },
  errorText: { flex: 1, fontSize: 13 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.md - 2,
  },
  searchInput: { flex: 1, minHeight: 46, fontSize: 15 },
  segments: { flexDirection: 'row', borderRadius: radius.sm + 2, padding: 3 },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 36,
    borderRadius: radius.sm,
  },
  segmentCurrent: {
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  segmentText: { fontSize: 13, fontWeight: '700', flexShrink: 1 },
  segmentCount: { fontSize: 12, fontWeight: '800', fontVariant: ['tabular-nums'] },
  undoBar: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.lg + 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
  },
  undoText: { flex: 1, fontSize: 14 },
  undoAction: { fontSize: 12, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
  fab: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.lg,
    width: 58,
    height: 58,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
});
