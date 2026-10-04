import { Pressable, StyleSheet, Text } from 'react-native';
import { Screen } from '../src/components/ui/Screen';
import { useTheme } from '../src/context/ThemeContext';
import { radius, spacing } from '../src/theme/spacing';
import { ThemeName } from '../src/theme/colors';

const THEME_OPTIONS: { key: ThemeName; label: string }[] = [
  { key: 'light', label: 'Светлая' },
  { key: 'dark', label: 'Тёмная' },
];

export default function SettingsScreen() {
  const { colors, themeName, selectTheme } = useTheme();

  return (
    <Screen scrollable>
      <Text style={[sheet.heading, { color: colors.text }]}>Тема оформления</Text>
      {THEME_OPTIONS.map((option) => {
        const isCurrent = option.key === themeName;
        return (
          <Pressable
            key={option.key}
            style={[
              sheet.option,
              { backgroundColor: colors.card, borderColor: isCurrent ? colors.primary : colors.border },
            ]}
            onPress={() => selectTheme(option.key)}
          >
            <Text style={[sheet.optionText, { color: colors.text }]}>{option.label}</Text>
            {isCurrent && <Text style={{ color: colors.primary, fontWeight: '700' }}>✓</Text>}
          </Pressable>
        );
      })}
    </Screen>
  );
}

const sheet = StyleSheet.create({
  heading: { fontSize: 18, fontWeight: '700', marginBottom: spacing.xs },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: radius.sm + 2,
    padding: spacing.md - 2,
  },
  optionText: { fontSize: 16 },
});
