import { StyleSheet, Text } from 'react-native';
import { userMessage } from '../../api/client';
import { useTheme } from '../../context/ThemeContext';

interface ErrorTextInputs {
  error: unknown;
}

/** Строка ошибки под формой или кнопкой; показывает только понятный пользователю текст. */
export function ErrorText({ error }: ErrorTextInputs) {
  const { colors } = useTheme();
  if (!error) return null;
  return <Text style={[sheet.text, { color: colors.danger }]}>{userMessage(error)}</Text>;
}

const sheet = StyleSheet.create({
  text: { fontSize: 13 },
});
