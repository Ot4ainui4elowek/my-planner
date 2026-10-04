import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Task, TaskPriority } from '../types/task';
import { PRIORITY_LABELS } from './TaskCard';

export type TaskDraft = Pick<Task, 'title' | 'subject' | 'priority'>;

interface Props {
  onSubmit: (draft: TaskDraft) => void;
}

const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high'];

export function TaskForm({ onSubmit }: Props) {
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
    <View style={styles.form}>
      <TextInput
        style={[styles.input, !!titleError && styles.inputError]}
        placeholder="Название задачи"
        value={title}
        onChangeText={setTitle}
      />
      {!!titleError && <Text style={styles.error}>{titleError}</Text>}
      <TextInput
        style={[styles.input, !!subjectError && styles.inputError]}
        placeholder="Предмет"
        value={subject}
        onChangeText={setSubject}
      />
      {!!subjectError && <Text style={styles.error}>{subjectError}</Text>}
      <View style={styles.priorities}>
        {PRIORITIES.map((p) => (
          <Pressable
            key={p}
            style={[styles.chip, priority === p && styles.chipActive]}
            onPress={() => setPriority(p)}
          >
            <Text style={[styles.chipText, priority === p && styles.chipTextActive]}>
              {PRIORITY_LABELS[p]}
            </Text>
          </Pressable>
        ))}
      </View>
      <Pressable style={styles.submit} onPress={handleSubmit}>
        <Text style={styles.submitText}>Добавить</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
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
