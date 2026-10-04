import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PRIORITY_LABELS, PRIORITY_ORDER } from '../../constants/priority';
import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';
import { CreateTaskInput, TaskPriority } from '../../types/task';
import { isValidDueDate } from '../../utils/task';
import { AppButton } from '../ui/AppButton';
import { AppInput } from '../ui/AppInput';

interface TaskFormInputs {
  initialValues?: CreateTaskInput;
  submitLabel: string;
  onSave: (input: CreateTaskInput) => void;
  onValuesChange?: (input: CreateTaskInput) => void;
}

const BLANK_VALUES: CreateTaskInput = { title: '', subject: '', priority: 'medium' };

export function TaskForm({ initialValues = BLANK_VALUES, submitLabel, onSave, onValuesChange }: TaskFormInputs) {
  const { colors } = useTheme();
  const [title, setTitle] = useState(initialValues.title);
  const [subject, setSubject] = useState(initialValues.subject);
  const [priority, setPriority] = useState<TaskPriority>(initialValues.priority);
  const [dueDate, setDueDate] = useState(initialValues.dueDate ?? '');
  const [titleError, setTitleError] = useState('');
  const [subjectError, setSubjectError] = useState('');
  const [dueDateError, setDueDateError] = useState('');

  const announce = (patch: Partial<CreateTaskInput>) => {
    onValuesChange?.({ title, subject, priority, dueDate: dueDate || undefined, ...patch });
  };

  const submit = () => {
    const cleanTitle = title.trim();
    const cleanSubject = subject.trim();
    const cleanDueDate = dueDate.trim();
    const isDueDateBad = cleanDueDate !== '' && !isValidDueDate(cleanDueDate);
    setTitleError(cleanTitle ? '' : 'Введите название задачи');
    setSubjectError(cleanSubject ? '' : 'Введите предмет');
    setDueDateError(isDueDateBad ? 'Формат даты: ГГГГ-ММ-ДД' : '');
    if (!cleanTitle || !cleanSubject || isDueDateBad) return;
    onSave({ title: cleanTitle, subject: cleanSubject, priority, dueDate: cleanDueDate || undefined });
  };

  return (
    <View style={sheet.form}>
      <AppInput
        label="Название"
        placeholder="Что нужно сделать"
        value={title}
        errorText={titleError}
        onChangeText={(text) => {
          setTitle(text);
          announce({ title: text });
        }}
      />
      <AppInput
        label="Предмет"
        placeholder="Например, Математика"
        value={subject}
        errorText={subjectError}
        onChangeText={(text) => {
          setSubject(text);
          announce({ subject: text });
        }}
      />
      <AppInput
        label="Срок (необязательно)"
        placeholder="ГГГГ-ММ-ДД"
        value={dueDate}
        errorText={dueDateError}
        autoCapitalize="none"
        onChangeText={(text) => {
          setDueDate(text);
          announce({ dueDate: text || undefined });
        }}
      />
      <Text style={[sheet.groupLabel, { color: colors.textMuted }]}>Приоритет</Text>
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
                announce({ priority: level });
              }}
            >
              <Text style={{ color: isSelected ? colors.onPrimary : colors.text, fontSize: 13 }}>
                {PRIORITY_LABELS[level]}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <AppButton label={submitLabel} onPress={submit} />
    </View>
  );
}

const sheet = StyleSheet.create({
  form: { gap: spacing.sm + 4 },
  groupLabel: { fontSize: 13 },
  priorities: { flexDirection: 'row', gap: spacing.sm },
  chip: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm, borderRadius: radius.sm, borderWidth: 1 },
});
