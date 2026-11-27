import { router } from 'expo-router';
import { useMemo } from 'react';
import { RefreshControl, SectionList, StyleSheet, Text, View } from 'react-native';
import { userMessage } from '../../src/api/client';
import { AgendaRow } from '../../src/components/task/AgendaRow';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { ErrorText } from '../../src/components/ui/ErrorText';
import { LoadingState } from '../../src/components/ui/LoadingState';
import { Screen } from '../../src/components/ui/Screen';
import { useTheme } from '../../src/context/ThemeContext';
import { useTasksQuery, useUpdateTask } from '../../src/features/tasks/useTasksQuery';
import { spacing } from '../../src/theme/spacing';
import { typo } from '../../src/theme/typography';
import { AgendaGroupKey, buildAgenda } from '../../src/utils/agenda';
import { ThemeColors } from '../../src/theme/colors';

function sectionTint(key: AgendaGroupKey, colors: ThemeColors): string {
  if (key === 'overdue') return colors.danger;
  if (key === 'today') return colors.primary;
  return colors.textMuted;
}

export default function AgendaScreen() {
  const { colors } = useTheme();
  const tasksQuery = useTasksQuery();
  const updateMutation = useUpdateTask();
  const sections = useMemo(() => buildAgenda(tasksQuery.data ?? []), [tasksQuery.data]);

  if (tasksQuery.isPending) {
    return (
      <Screen>
        <LoadingState fill label="Собираем календарь…" />
      </Screen>
    );
  }

  if (tasksQuery.isError) {
    return (
      <Screen>
        <EmptyState
          icon="cloud-offline-outline"
          title="Не удалось загрузить задачи"
          description={userMessage(tasksQuery.error)}
          actionLabel="Повторить"
          actionIcon="refresh"
          onAction={() => void tasksQuery.refetch()}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <SectionList
        sections={sections}
        keyExtractor={(task) => task.id}
        contentContainerStyle={sheet.list}
        stickySectionHeadersEnabled={false}
        refreshControl={
          <RefreshControl
            refreshing={tasksQuery.isRefetching}
            onRefresh={() => void tasksQuery.refetch()}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListHeaderComponent={<ErrorText error={updateMutation.error} />}
        renderSectionHeader={({ section }) => (
          <View style={sheet.sectionHeader}>
            <View style={[sheet.dot, { backgroundColor: sectionTint(section.key, colors) }]} />
            <Text style={[typo.label, { color: sectionTint(section.key, colors) }]}>{section.title}</Text>
            <View style={[sheet.rule, { backgroundColor: colors.border }]} />
            <Text style={[sheet.count, { color: colors.textMuted }]}>{section.data.length}</Text>
          </View>
        )}
        renderItem={({ item, section }) => (
          <AgendaRow
            task={item}
            isOverdue={section.key === 'overdue'}
            onOpen={(id) => router.push({ pathname: '/task/[id]', params: { id } })}
            onComplete={(id) => updateMutation.mutate({ id, input: { status: 'completed' } })}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="calendar-clear-outline"
            title="Нет активных задач"
            description="Все дедлайны закрыты — можно отдохнуть"
            actionLabel="Добавить задачу"
            actionIcon="add"
            onAction={() => router.push('/task/new')}
          />
        }
      />
    </Screen>
  );
}

const sheet = StyleSheet.create({
  list: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg - 4,
    marginBottom: spacing.sm + 2,
  },
  dot: { width: 6, height: 6, borderRadius: 1 },
  rule: { flex: 1, height: StyleSheet.hairlineWidth },
  count: { fontSize: 12, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
