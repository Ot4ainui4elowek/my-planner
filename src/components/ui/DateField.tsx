import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { ChangeEvent, createElement, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';
import { formatIsoDate, fromIsoDate, toIsoDate } from '../../utils/date';

interface DateFieldInputs {
  label: string;
  value?: string;
  onChange: (next: string | undefined) => void;
}

export function DateField({ label, value, onChange }: DateFieldInputs) {
  const { colors, themeName } = useTheme();
  const [isPickerOpen, setPickerOpen] = useState(false);

  const closeOnAndroid = () => {
    if (Platform.OS === 'android') setPickerOpen(false);
  };

  const handleDatePicked = (_event: unknown, picked: Date) => {
    closeOnAndroid();
    onChange(toIsoDate(picked));
  };

  const fieldFrame = [sheet.field, { borderColor: colors.border, backgroundColor: colors.card }];

  return (
    <View style={sheet.wrapper}>
      <Text style={[sheet.label, { color: colors.textMuted }]}>{label}</Text>
      {Platform.OS === 'web' ? (
        <View style={fieldFrame}>
          <Ionicons name="calendar-outline" size={18} color={colors.textMuted} />
          {createElement('input', {
            type: 'date',
            value: value ?? '',
            onChange: (event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value || undefined),
            style: {
              flex: 1,
              border: 'none',
              outline: 'none',
              background: 'transparent',
              color: colors.text,
              fontSize: 15,
              fontFamily: 'inherit',
              colorScheme: themeName,
            },
          })}
          {!!value && (
            <Pressable accessibilityLabel="Очистить дату" hitSlop={8} onPress={() => onChange(undefined)}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </Pressable>
          )}
        </View>
      ) : (
        <>
          <Pressable style={fieldFrame} onPress={() => setPickerOpen((isOpen) => !isOpen)}>
            <Ionicons name="calendar-outline" size={18} color={value ? colors.primary : colors.textMuted} />
            <Text style={[sheet.valueText, { color: value ? colors.text : colors.textMuted }]}>
              {value ? formatIsoDate(value) : 'Не выбран'}
            </Text>
            {!!value && (
              <Pressable accessibilityLabel="Очистить дату" hitSlop={8} onPress={() => onChange(undefined)}>
                <Ionicons name="close-circle" size={18} color={colors.textMuted} />
              </Pressable>
            )}
          </Pressable>
          {isPickerOpen && (
            <View style={[sheet.pickerBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <DateTimePicker
                value={fromIsoDate(value)}
                mode="date"
                display={Platform.OS === 'ios' ? 'inline' : 'default'}
                themeVariant={themeName}
                accentColor={colors.primary}
                onValueChange={handleDatePicked}
                onDismiss={closeOnAndroid}
              />
              {Platform.OS === 'ios' && (
                <Pressable style={sheet.doneButton} onPress={() => setPickerOpen(false)}>
                  <Text style={[sheet.doneText, { color: colors.primary }]}>Готово</Text>
                </Pressable>
              )}
            </View>
          )}
        </>
      )}
    </View>
  );
}

const sheet = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  label: { fontSize: 13, fontWeight: '600' },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md - 2,
    paddingVertical: spacing.sm + 4,
  },
  valueText: { flex: 1, fontSize: 15 },
  pickerBox: { borderWidth: 1, borderRadius: radius.sm, padding: spacing.sm, alignItems: 'stretch' },
  doneButton: { alignSelf: 'flex-end', paddingVertical: spacing.sm, paddingHorizontal: spacing.md },
  doneText: { fontSize: 15, fontWeight: '700' },
});
