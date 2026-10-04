import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PRIORITY_LABELS, priorityColor } from '../../constants/priority';
import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';
import { Task } from '../../types/task';
import { isOverdue } from '../../utils/task';

interface TaskCardInputs {
  task: Task;
  onOpen: (id: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TaskCard({ task, onOpen, onToggle, onDelete }: TaskCardInputs) {
  const { colors } = useTheme();
  const isDone = task.status === 'completed';
  const accent = priorityColor(task.priority, colors);

  return (
    <Pressable
      onPress={() => onOpen(task.id)}
      style={[sheet.card, { backgroundColor: isDone ? colors.doneSurface : colors.card, borderColor: colors.border }]}
    >
      <View style={[sheet.stripe, { backgroundColor: accent }]} />
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isDone }}
        hitSlop={8}
        onPress={() => onToggle(task.id)}
        style={[
          sheet.checkbox,
          { borderColor: isDone ? colors.success : colors.border },
          isDone && { backgroundColor: colors.success },
        ]}
      >
        {isDone && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
      </Pressable>
      <View style={sheet.info}>
        <Text style={[sheet.title, { color: isDone ? colors.textMuted : colors.text }, isDone && sheet.titleDone]}>
          {task.title}
        </Text>
        <View style={sheet.meta}>
          <View style={sheet.metaItem}>
            <Ionicons name="book-outline" size={14} color={colors.textMuted} />
            <Text style={[sheet.metaText, { color: colors.textMuted }]}>{task.subject}</Text>
          </View>
          <View style={sheet.metaItem}>
            <Ionicons name="flag" size={14} color={accent} />
            <Text style={[sheet.metaText, { color: accent }]}>{PRIORITY_LABELS[task.priority]}</Text>
          </View>
          {isOverdue(task) && (
            <View style={sheet.metaItem}>
              <Ionicons name="alarm-outline" size={14} color={colors.danger} />
              <Text style={[sheet.metaText, { color: colors.danger }]}>Просрочена</Text>
            </View>
          )}
        </View>
      </View>
      <Pressable accessibilityLabel="Удалить задачу" hitSlop={8} onPress={() => onDelete(task.id)} style={sheet.trash}>
        <Ionicons name="trash-outline" size={20} color={colors.danger} />
      </Pressable>
    </Pressable>
  );
}

const sheet = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 6,
    paddingRight: spacing.sm + 4,
    paddingLeft: spacing.md + 2,
    marginBottom: spacing.sm + 2,
    overflow: 'hidden',
    borderWidth: 1,
  },
  stripe: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 5 },
  checkbox: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, gap: spacing.xs },
  title: { fontSize: 16, fontWeight: '600' },
  titleDone: { textDecorationLine: 'line-through' },
  meta: { flexDirection: 'row', gap: 14, flexWrap: 'wrap' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  metaText: { fontSize: 13 },
  trash: { padding: 6 },
});
