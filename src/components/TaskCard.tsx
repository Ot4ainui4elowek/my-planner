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
      style={[sheet.row, { borderBottomColor: colors.border }, task.isCompleted && sheet.rowDone]}
    >
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.isCompleted }}
        hitSlop={8}
        onPress={() => onToggle(task.id)}
        style={[
          sheet.checkbox,
          { borderColor: task.isCompleted ? colors.success : colors.ring },
          task.isCompleted && { backgroundColor: colors.success },
        ]}
      >
        {task.isCompleted && <Ionicons name="checkmark" size={15} color="#FFFFFF" />}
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
            <Ionicons name="book-outline" size={13} color={colors.textMuted} />
            <Text style={[sheet.metaText, { color: colors.textMuted }]}>{task.subject}</Text>
          </View>
          <View style={sheet.metaItem}>
            <Ionicons name="flag" size={13} color={accent} />
            <Text style={[sheet.metaText, { color: accent }]}>{PRIORITY_LABELS[task.priority]}</Text>
          </View>
        </View>
      </View>
      <Pressable accessibilityLabel="Удалить задачу" hitSlop={8} onPress={() => onDelete(task.id)} style={sheet.trash}>
        <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
      </Pressable>
    </Pressable>
  );
}

const sheet = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowDone: { opacity: 0.6 },
  checkbox: {
    width: 24,
    height: 24,
    marginTop: 1,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1, gap: 4 },
  title: { fontSize: 16 },
  titleDone: { textDecorationLine: 'line-through' },
  meta: { flexDirection: 'row', gap: 12, flexWrap: 'wrap', alignItems: 'center' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12 },
  trash: { padding: 4 },
});
