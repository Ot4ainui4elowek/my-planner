import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PRIORITY_LABELS, PRIORITY_ORDER, priorityColor } from '../../constants/priority';
import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';
import { typo } from '../../theme/typography';
import { CreateTaskInput, TaskPriority } from '../../types/task';
import { AppButton } from '../ui/AppButton';
import { AppInput } from '../ui/AppInput';
import { DateField } from '../ui/DateField';

interface TaskFormInputs {
  initialValues?: CreateTaskInput;
  submitLabel: string;
  isSubmitting?: boolean;
  submittingLabel?: string;
  onSave: (input: CreateTaskInput) => void;
  onValuesChange?: (input: CreateTaskInput) => void;
}

const BLANK_VALUES: CreateTaskInput = { title: '', subject: '', priority: 'medium' };

export function TaskForm({
  initialValues = BLANK_VALUES,
  submitLabel,
  isSubmitting = false,
  submittingLabel = 'Сохранение…',
  onSave,
  onValuesChange,
}: TaskFormInputs) {
  const { colors } = useTheme();
  const [title, setTitle] = useState(initialValues.title);
  const [subject, setSubject] = useState(initialValues.subject);
  const [priority, setPriority] = useState<TaskPriority>(initialValues.priority);
  const [dueDate, setDueDate] = useState<string | undefined>(initialValues.dueDate ?? undefined);
  const [titleError, setTitleError] = useState('');
  const [subjectError, setSubjectError] = useState('');

  const announce = (patch: Partial<CreateTaskInput>) => {
    onValuesChange?.({ title, subject, priority, dueDate, ...patch });
  };

  const submit = () => {
    const cleanTitle = title.trim();
    const cleanSubject = subject.trim();
    setTitleError(cleanTitle ? '' : 'Введите название задачи');
    setSubjectError(cleanSubject ? '' : 'Введите предмет');
    if (isSubmitting || !cleanTitle || !cleanSubject) return;
    onSave({ title: cleanTitle, subject: cleanSubject, priority, dueDate: dueDate ?? null });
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
      <DateField
        label="Срок (необязательно)"
        value={dueDate}
        onChange={(next) => {
          setDueDate(next);
          announce({ dueDate: next });
        }}
      />
      <Text style={[typo.label, { color: colors.textMuted }]}>Приоритет</Text>
      <View style={sheet.priorities}>
        {PRIORITY_ORDER.map((level) => {
          const isSelected = priority === level;
          const tint = priorityColor(level, colors);
          return (
            <Pressable
              key={level}
              style={({ pressed }) => [
                sheet.chip,
                { borderColor: isSelected ? tint : colors.border, backgroundColor: isSelected ? tint : colors.card },
                pressed && sheet.pressed,
              ]}
              onPress={() => {
                setPriority(level);
                announce({ priority: level });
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
      <AppButton
        icon="checkmark"
        label={isSubmitting ? submittingLabel : submitLabel}
        disabled={isSubmitting}
        onPress={submit}
      />
    </View>
  );
}

const sheet = StyleSheet.create({
  form: { gap: spacing.md },
  priorities: { flexDirection: 'row', gap: spacing.sm },
  chip: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 44,
    borderRadius: radius.sm,
    borderWidth: 1.5,
  },
  pressed: { opacity: 0.8 },
});
