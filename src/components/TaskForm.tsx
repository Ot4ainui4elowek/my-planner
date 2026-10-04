import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { palette } from '../theme/palette';
import { Task, TaskPriority } from '../types/task';
import { PRIORITY_COLORS, PRIORITY_LABELS } from './TaskCard';

export type TaskDraft = Pick<Task, 'title' | 'subject' | 'priority'>;

interface TaskFormInputs {
  onSubmit: (draft: TaskDraft) => void;
}

const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high'];

export function TaskForm({ onSubmit }: TaskFormInputs) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [titleError, setTitleError] = useState('');
  const [subjectError, setSubjectError] = useState('');

  const handleSubmit = () => {
    const cleanTitle = title.trim();
    const cleanSubject = subject.trim();
    setTitleError(cleanTitle ? '' : 'Введите название задачи');
    setSubjectError(cleanSubject ? '' : 'Введите предмет');
    if (!cleanTitle || !cleanSubject) return;

    onSubmit({ title: cleanTitle, subject: cleanSubject, priority });
    setTitle('');
    setSubject('');
    setPriority('medium');
  };

  return (
    <View style={sheet.form}>
      <TextInput
        style={[sheet.titleInput, !!titleError && sheet.inputError]}
        placeholder="Название задачи"
        placeholderTextColor={palette.textMuted}
        value={title}
        onChangeText={setTitle}
      />
      {!!titleError && <Text style={sheet.error}>{titleError}</Text>}
      <TextInput
        style={[sheet.subjectInput, !!subjectError && sheet.inputError]}
        placeholder="Предмет"
        placeholderTextColor={palette.textMuted}
        value={subject}
        onChangeText={setSubject}
      />
      {!!subjectError && <Text style={sheet.error}>{subjectError}</Text>}
      <View style={sheet.priorities}>
        {PRIORITIES.map((level) => {
          const isSelected = priority === level;
          return (
            <Pressable
              key={level}
              style={[sheet.chip, isSelected && { borderColor: PRIORITY_COLORS[level], backgroundColor: palette.surface }]}
              onPress={() => setPriority(level)}
            >
              <Ionicons name="flag" size={14} color={PRIORITY_COLORS[level]} />
              <Text style={[sheet.chipText, isSelected && { color: PRIORITY_COLORS[level], fontWeight: '600' }]}>
                {PRIORITY_LABELS[level]}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable style={sheet.submit} onPress={handleSubmit}>
        <Text style={sheet.submitText}>Добавить</Text>
      </Pressable>
    </View>
  );
}

const sheet = StyleSheet.create({
  form: {
    backgroundColor: palette.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: palette.border,
  },
  titleInput: { fontSize: 18, fontWeight: '600', color: palette.text, paddingVertical: 6 },
  subjectInput: { fontSize: 15, color: palette.text, paddingVertical: 6 },
  inputError: { borderBottomWidth: 1, borderBottomColor: palette.danger },
  error: { color: palette.danger, fontSize: 12 },
  priorities: { flexDirection: 'row', gap: 8 },
  chip: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: palette.border,
  },
  chipText: { color: palette.textMuted, fontSize: 13 },
  submit: { backgroundColor: palette.primary, borderRadius: 8, paddingVertical: 12, alignItems: 'center' },
  submitText: { color: palette.onPrimary, fontWeight: '600', fontSize: 15 },
});
