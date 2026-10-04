import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { TaskCard } from '../src/components/task/TaskCard';
import { EmptyState } from '../src/components/ui/EmptyState';
import { Screen } from '../src/components/ui/Screen';
import { useTheme } from '../src/context/ThemeContext';
import { useTasks } from '../src/hooks/useTasks';
import { radius, spacing } from '../src/theme/spacing';
import { StatusFilter } from '../src/types/task';
import { countTasks, filterByStatus, filterTasks, sortByPriority } from '../src/utils/task';

const FILTER_OPTIONS: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'Все' },
  { key: 'active', label: 'Активные' },
  { key: 'completed', label: 'Выполненные' },
];

export default function TaskListScreen() {
  const { colors } = useTheme();
  const { tasks, toggleTaskStatus, removeTask } = useTasks();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchText, setSearchText] = useState('');

  const counts = useMemo(() => countTasks(tasks), [tasks]);
  const visibleTasks = useMemo(
    () => sortByPriority(filterTasks(filterByStatus(tasks, statusFilter), searchText)),
    [tasks, statusFilter, searchText],
  );
  const isSearching = searchText.trim() !== '';

  return (
    <Screen>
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
        keyboardShouldPersistTaps="handled"
        renderItem={({ item: task }) => (
          <TaskCard
            task={task}
            onOpen={(id) => router.push({ pathname: '/task/[id]', params: { id } })}
            onToggle={toggleTaskStatus}
            onDelete={removeTask}
          />
        )}
        ListHeaderComponent={
          <View style={sheet.header}>
            <Text style={[sheet.subheading, { color: colors.textMuted }]}>Учебные задачи на сегодня</Text>
            <View style={sheet.statsRow}>
              <View style={[sheet.statTile, { backgroundColor: colors.primarySoft }]}>
                <Text style={[sheet.statNumber, { color: colors.primary }]}>{counts.total}</Text>
                <Text style={[sheet.statCaption, { color: colors.textMuted }]}>Всего</Text>
              </View>
              <View style={[sheet.statTile, { backgroundColor: colors.warning + '26' }]}>
                <Text style={[sheet.statNumber, { color: colors.warning }]}>{counts.active}</Text>
                <Text style={[sheet.statCaption, { color: colors.textMuted }]}>Активных</Text>
              </View>
              <View style={[sheet.statTile, { backgroundColor: colors.successSoft }]}>
                <Text style={[sheet.statNumber, { color: colors.success }]}>{counts.completed}</Text>
                <Text style={[sheet.statCaption, { color: colors.textMuted }]}>Выполнено</Text>
              </View>
            </View>
            <View style={[sheet.searchBox, { borderColor: colors.border, backgroundColor: colors.card }]}>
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
          <EmptyState
            icon={isSearching ? 'search' : 'clipboard-outline'}
            title={isSearching ? 'Ничего не найдено' : 'Список пока пуст'}
            description={isSearching ? 'Попробуйте изменить запрос' : 'Добавьте первую учебную задачу'}
            actionLabel={isSearching ? undefined : 'Добавить задачу'}
            onAction={isSearching ? undefined : () => router.push('/task/new')}
          />
        }
      />
      <Pressable
        accessibilityLabel="Добавить задачу"
        style={[sheet.fab, { backgroundColor: colors.primary, shadowColor: colors.primary }]}
        onPress={() => router.push('/task/new')}
      >
        <Ionicons name="add" size={28} color={colors.onPrimary} />
      </Pressable>
    </Screen>
  );
}

const sheet = StyleSheet.create({
  list: { padding: spacing.md + 4, paddingBottom: 110 },
  header: { gap: spacing.sm + 4, marginBottom: spacing.sm },
  subheading: { fontSize: 15 },
  statsRow: { flexDirection: 'row', gap: spacing.sm + 2 },
  statTile: { flex: 1, borderRadius: radius.md, padding: spacing.sm + 6 },
  statNumber: { fontSize: 26, fontWeight: '800' },
  statCaption: { fontSize: 12, marginTop: 2 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md - 2,
  },
  searchInput: { flex: 1, paddingVertical: spacing.sm + 4, fontSize: 15 },
  filters: { flexDirection: 'row', borderRadius: radius.sm + 2, padding: spacing.xs },
  filter: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm + 1, borderRadius: radius.sm - 1 },
  fab: {
    position: 'absolute',
    right: spacing.md + 4,
    bottom: spacing.lg,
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
