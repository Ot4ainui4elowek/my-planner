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
      <Text style={sheet.heading}>Новая задача</Text>
      <TextInput
        style={[sheet.input, !!titleError && sheet.inputError]}
        placeholder="Название задачи"
        placeholderTextColor={palette.textMuted}
        value={title}
        onChangeText={setTitle}
      />
      {!!titleError && <Text style={sheet.error}>{titleError}</Text>}
      <TextInput
        style={[sheet.input, !!subjectError && sheet.inputError]}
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
              style={[
                sheet.chip,
                isSelected && { backgroundColor: PRIORITY_COLORS[level], borderColor: PRIORITY_COLORS[level] },
              ]}
              onPress={() => setPriority(level)}
            >
              <Ionicons name="flag" size={14} color={isSelected ? palette.onPrimary : PRIORITY_COLORS[level]} />
              <Text style={[sheet.chipText, isSelected && sheet.chipTextActive]}>{PRIORITY_LABELS[level]}</Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable style={sheet.submit} onPress={handleSubmit}>
        <Ionicons name="add" size={20} color={palette.onPrimary} />
        <Text style={sheet.submitText}>Добавить</Text>
      </Pressable>
    </View>
  );
}

const sheet = StyleSheet.create({
  form: {
    backgroundColor: palette.card,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: palette.border,
  },
  heading: { fontSize: 18, fontWeight: '700', color: palette.text },
  input: {
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: palette.text,
  },
  inputError: { borderColor: palette.danger },
  error: { color: palette.danger, fontSize: 12 },
  priorities: { flexDirection: 'row', gap: 8 },
  chip: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
  },
  chipText: { color: palette.text, fontSize: 13 },
  chipTextActive: { color: palette.onPrimary, fontWeight: '600' },
  submit: {
    flexDirection: 'row',
    gap: 6,
    backgroundColor: palette.primary,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: { color: palette.onPrimary, fontWeight: '600', fontSize: 15 },
});
