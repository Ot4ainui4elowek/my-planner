import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../src/context/ThemeContext';
import { ThemeName } from '../src/theme/colors';

const THEME_OPTIONS: { key: ThemeName; label: string }[] = [
  { key: 'light', label: 'Светлая' },
  { key: 'dark', label: 'Тёмная' },
];

export default function SettingsScreen() {
  const { colors, themeName, selectTheme } = useTheme();

  return (
    <View style={sheet.screen}>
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
    </View>
  );
}

const sheet = StyleSheet.create({
  screen: { padding: 16, gap: 10 },
  heading: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 10,
    padding: 14,
  },
  optionText: { fontSize: 16 },
});
