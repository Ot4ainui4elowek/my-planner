import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { TaskDraft, TaskPriority } from '../types/task';
import { PRIORITY_LABELS, PRIORITY_ORDER, priorityColor } from './priority';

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
      <Text style={[sheet.label, { color: colors.textMuted }]}>Название</Text>
      <TextInput
        style={fieldLook(!!titleError)}
        placeholder="Что нужно сделать"
        placeholderTextColor={colors.textMuted}
        value={title}
        onChangeText={(text) => {
          setTitle(text);
          announceChange({ title: text });
        }}
      />
      {!!titleError && <Text style={[sheet.error, { color: colors.danger }]}>{titleError}</Text>}
      <Text style={[sheet.label, { color: colors.textMuted }]}>Предмет</Text>
      <TextInput
        style={fieldLook(!!subjectError)}
        placeholder="Например, Математика"
        placeholderTextColor={colors.textMuted}
        value={subject}
        onChangeText={(text) => {
          setSubject(text);
          announceChange({ subject: text });
        }}
      />
      {!!subjectError && <Text style={[sheet.error, { color: colors.danger }]}>{subjectError}</Text>}
      <Text style={[sheet.label, { color: colors.textMuted }]}>Приоритет</Text>
      <View style={sheet.priorities}>
        {PRIORITY_ORDER.map((level) => {
          const isSelected = priority === level;
          const tint = priorityColor(level, colors);
          return (
            <Pressable
              key={level}
              style={[
                sheet.chip,
                { borderColor: isSelected ? tint : colors.border, backgroundColor: isSelected ? tint : colors.card },
              ]}
              onPress={() => {
                setPriority(level);
                announceChange({ priority: level });
              }}
            >
              <Ionicons name="flag" size={14} color={isSelected ? '#FFFFFF' : tint} />
              <Text style={{ color: isSelected ? '#FFFFFF' : colors.text, fontSize: 13, fontWeight: '600' }}>
                {PRIORITY_LABELS[level]}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable style={[sheet.submit, { backgroundColor: colors.primary }]} onPress={submit}>
        <Ionicons name="checkmark" size={20} color={colors.onPrimary} />
        <Text style={[sheet.submitText, { color: colors.onPrimary }]}>{submitLabel}</Text>
      </Pressable>
    </View>
  );
}

const sheet = StyleSheet.create({
  form: { gap: 8 },
  label: { fontSize: 13, fontWeight: '600', marginTop: 6 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  error: { fontSize: 12 },
  priorities: { flexDirection: 'row', gap: 8 },
  chip: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  submit: {
    flexDirection: 'row',
    gap: 6,
    borderRadius: 12,
    paddingVertical: 14,
    marginTop: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: { fontWeight: '700', fontSize: 15 },
});
