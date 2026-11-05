import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { IconName } from '../../src/components/ui/AppButton';
import { Screen } from '../../src/components/ui/Screen';
import { useAuth } from '../../src/auth/AuthContext';
import { AppButton } from '../../src/components/ui/AppButton';
import { useTheme } from '../../src/context/ThemeContext';
import { ThemeName } from '../../src/theme/colors';
import { radius, spacing } from '../../src/theme/spacing';

const THEME_OPTIONS: { key: ThemeName; label: string; icon: IconName }[] = [
  { key: 'light', label: 'Светлая', icon: 'sunny-outline' },
  { key: 'dark', label: 'Тёмная', icon: 'moon-outline' },
];

export default function SettingsScreen() {
  const { colors, themeName, selectTheme } = useTheme();
  const { user, signOut } = useAuth();

  return (
    <Screen scrollable>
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
      <Text style={[sheet.heading, sheet.sectionGap, { color: colors.textMuted }]}>Аккаунт</Text>
      {!!user && (
        <Text style={[sheet.account, { color: colors.text }]}>
          {user.name} ({user.login})
        </Text>
      )}
      <AppButton icon="log-out-outline" variant="danger" label="Выйти" onPress={() => void signOut()} />
    </Screen>
  );
}

const sheet = StyleSheet.create({
  sectionGap: { marginTop: spacing.md },
  account: { fontSize: 15, marginBottom: spacing.xs },
  heading: { fontSize: 13, fontWeight: '600', marginBottom: spacing.xs },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
    borderWidth: 2,
    borderRadius: radius.md,
    padding: spacing.sm + 6,
  },
  iconBox: { width: 38, height: 38, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  optionText: { flex: 1, fontSize: 16, fontWeight: '600' },
});
