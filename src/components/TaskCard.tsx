import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Task } from '../types/task';
import { PRIORITY_LABELS, priorityColor } from './priority';

interface TaskCardInputs {
  task: Task;
  onOpen: (id: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TaskCard({ task, onOpen, onToggle, onDelete }: TaskCardInputs) {
  const { colors } = useTheme();
  const accent = priorityColor(task.priority, colors);

  return (
    <Pressable
      onPress={() => onOpen(task.id)}
      style={[
        sheet.card,
        { backgroundColor: task.isCompleted ? colors.doneSurface : colors.card, borderColor: colors.border },
      ]}
    >
      <View style={[sheet.stripe, { backgroundColor: accent }]} />
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.isCompleted }}
        hitSlop={8}
        onPress={() => onToggle(task.id)}
        style={[
          sheet.checkbox,
          { borderColor: task.isCompleted ? colors.success : colors.border },
          task.isCompleted && { backgroundColor: colors.success },
        ]}
      >
        {task.isCompleted && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
      </Pressable>
      <View style={sheet.info}>
        <Text
          style={[
            sheet.title,
            { color: task.isCompleted ? colors.textMuted : colors.text },
            task.isCompleted && sheet.titleDone,
          ]}
        >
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
    gap: 12,
    borderRadius: 16,
    paddingVertical: 14,
    paddingRight: 12,
    paddingLeft: 18,
    marginBottom: 10,
    overflow: 'hidden',
    borderWidth: 1,
  },
  stripe: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 5 },
  checkbox: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, gap: 4 },
  title: { fontSize: 16, fontWeight: '600' },
  titleDone: { textDecorationLine: 'line-through' },
  meta: { flexDirection: 'row', gap: 14, flexWrap: 'wrap' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 13 },
  trash: { padding: 6 },
});
