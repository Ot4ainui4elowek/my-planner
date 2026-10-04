import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Task, TaskPriority } from '../types/task';
import { PRIORITY_LABELS } from './TaskCard';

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
        style={[sheet.input, !!titleError && sheet.inputError]}
        placeholder="Название задачи"
        value={title}
        onChangeText={setTitle}
      />
      {!!titleError && <Text style={sheet.error}>{titleError}</Text>}
      <TextInput
        style={[sheet.input, !!subjectError && sheet.inputError]}
        placeholder="Предмет"
        value={subject}
        onChangeText={setSubject}
      />
      {!!subjectError && <Text style={sheet.error}>{subjectError}</Text>}
      <View style={sheet.priorities}>
        {PRIORITIES.map((level) => (
          <Pressable
            key={level}
            style={[sheet.chip, priority === level && sheet.chipActive]}
            onPress={() => setPriority(level)}
          >
            <Text style={[sheet.chipText, priority === level && sheet.chipTextActive]}>
              {PRIORITY_LABELS[level]}
            </Text>
          </Pressable>
        ))}
      </View>
      <Pressable style={sheet.submit} onPress={handleSubmit}>
        <Text style={sheet.submitText}>Добавить</Text>
      </Pressable>
    </View>
  );
}

const sheet = StyleSheet.create({
  form: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 12, gap: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#d0d0d8',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 15,
  },
  inputError: { borderColor: '#d64545' },
  error: { color: '#d64545', fontSize: 12 },
  priorities: { flexDirection: 'row', gap: 8 },
  chip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d0d0d8',
  },
  chipActive: { backgroundColor: '#3b5bdb', borderColor: '#3b5bdb' },
  chipText: { color: '#1b1b1f', fontSize: 13 },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  submit: { backgroundColor: '#3b5bdb', borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
  submitText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});
