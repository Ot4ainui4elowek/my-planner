import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { TaskDraft, TaskPriority } from '../types/task';
import { PRIORITY_LABELS, PRIORITY_ORDER } from './priority';

interface TaskFormInputs {
  initialDraft?: TaskDraft;
  submitLabel: string;
  onSave: (draft: TaskDraft) => void;
  onDraftChange?: (draft: TaskDraft) => void;
}

const EMPTY_DRAFT: TaskDraft = { title: '', subject: '', priority: 'medium' };

export function TaskForm({ initialDraft = EMPTY_DRAFT, submitLabel, onSave, onDraftChange }: TaskFormInputs) {
  const { colors } = useTheme();
  const [title, setTitle] = useState(initialDraft.title);
  const [subject, setSubject] = useState(initialDraft.subject);
  const [priority, setPriority] = useState<TaskPriority>(initialDraft.priority);
  const [titleError, setTitleError] = useState('');
  const [subjectError, setSubjectError] = useState('');

  const announceChange = (patch: Partial<TaskDraft>) => {
    onDraftChange?.({ title, subject, priority, ...patch });
  };

  const submit = () => {
    const cleanTitle = title.trim();
    const cleanSubject = subject.trim();
    setTitleError(cleanTitle ? '' : 'Введите название задачи');
    setSubjectError(cleanSubject ? '' : 'Введите предмет');
    if (!cleanTitle || !cleanSubject) return;
    onSave({ title: cleanTitle, subject: cleanSubject, priority });
  };

  const fieldLook = (hasError: boolean) => [
    sheet.input,
    { borderColor: hasError ? colors.danger : colors.border, color: colors.text, backgroundColor: colors.card },
  ];

  return (
    <View style={sheet.form}>
      <TextInput
        style={fieldLook(!!titleError)}
        placeholder="Название задачи"
        placeholderTextColor={colors.textMuted}
        value={title}
        onChangeText={(text) => {
          setTitle(text);
          announceChange({ title: text });
        }}
      />
      {!!titleError && <Text style={[sheet.error, { color: colors.danger }]}>{titleError}</Text>}
      <TextInput
        style={fieldLook(!!subjectError)}
        placeholder="Предмет"
        placeholderTextColor={colors.textMuted}
        value={subject}
        onChangeText={(text) => {
          setSubject(text);
          announceChange({ subject: text });
        }}
      />
      {!!subjectError && <Text style={[sheet.error, { color: colors.danger }]}>{subjectError}</Text>}
      <View style={sheet.priorities}>
        {PRIORITY_ORDER.map((level) => {
          const isSelected = priority === level;
          return (
            <Pressable
              key={level}
              style={[
                sheet.chip,
                { borderColor: isSelected ? colors.primary : colors.border },
                isSelected && { backgroundColor: colors.primary },
              ]}
              onPress={() => {
                setPriority(level);
                announceChange({ priority: level });
              }}
            >
              <Text style={{ color: isSelected ? colors.onPrimary : colors.text, fontSize: 13 }}>
                {PRIORITY_LABELS[level]}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable style={[sheet.submit, { backgroundColor: colors.primary }]} onPress={submit}>
        <Text style={[sheet.submitText, { color: colors.onPrimary }]}>{submitLabel}</Text>
      </Pressable>
    </View>
  );
}

const sheet = StyleSheet.create({
  form: { gap: 8 },
  input: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, fontSize: 15 },
  error: { fontSize: 12 },
  priorities: { flexDirection: 'row', gap: 8 },
  chip: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 8, borderWidth: 1 },
  submit: { borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
  submitText: { fontWeight: '600', fontSize: 15 },
});
