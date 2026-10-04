import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../src/context/ThemeContext';
import { ThemeName } from '../src/theme/colors';

type IconName = keyof typeof Ionicons.glyphMap;

const THEME_OPTIONS: { key: ThemeName; label: string; icon: IconName }[] = [
  { key: 'light', label: 'Светлая', icon: 'sunny-outline' },
  { key: 'dark', label: 'Тёмная', icon: 'moon-outline' },
];

export default function SettingsScreen() {
  const { colors, themeName, selectTheme } = useTheme();

  return (
    <View style={sheet.screen}>
      <Text style={[sheet.heading, { color: colors.textMuted }]}>Тема оформления</Text>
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
            <View style={[sheet.iconBox, { backgroundColor: colors.primarySoft }]}>
              <Ionicons name={option.icon} size={20} color={colors.primary} />
            </View>
            <Text style={[sheet.optionText, { color: colors.text }]}>{option.label}</Text>
            {isCurrent && <Ionicons name="checkmark-circle" size={24} color={colors.primary} />}
          </Pressable>
        );
      })}
    </View>
  );
}

const sheet = StyleSheet.create({
  screen: { padding: 20, gap: 10 },
  heading: { fontSize: 13, fontWeight: '600', marginBottom: 4 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 2, borderRadius: 16, padding: 14 },
  iconBox: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  optionText: { flex: 1, fontSize: 16, fontWeight: '600' },
});
