import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../../src/components/ui/Screen';
import { useAuth } from '../../src/auth/AuthContext';
import { AppButton, IconName } from '../../src/components/ui/AppButton';
import { useTheme } from '../../src/context/ThemeContext';
import { ThemeName } from '../../src/theme/colors';
import { radius, spacing } from '../../src/theme/spacing';
import { typo } from '../../src/theme/typography';

const THEME_OPTIONS: { key: ThemeName; label: string; icon: IconName }[] = [
  { key: 'light', label: 'Светлая', icon: 'sunny-outline' },
  { key: 'dark', label: 'Тёмная', icon: 'moon-outline' },
];

export default function SettingsScreen() {
  const { colors, themeName, selectTheme } = useTheme();
  const { user, signOut } = useAuth();
  const initial = user?.name?.trim().charAt(0).toUpperCase() || '?';

  return (
    <Screen scrollable>
      <Text style={[typo.label, sheet.heading, { color: colors.textMuted }]}>Тема оформления</Text>
      <View style={sheet.tiles}>
        {THEME_OPTIONS.map((option) => {
          const isCurrent = option.key === themeName;
          return (
            <Pressable
              key={option.key}
              accessibilityRole="radio"
              accessibilityState={{ selected: isCurrent }}
              style={({ pressed }) => [
                sheet.tile,
                { backgroundColor: colors.card, borderColor: isCurrent ? colors.primary : colors.border },
                pressed && sheet.pressed,
              ]}
              onPress={() => selectTheme(option.key)}
            >
              <View style={sheet.tileTop}>
                <Ionicons name={option.icon} size={22} color={isCurrent ? colors.primary : colors.textMuted} />
                <View
                  style={[
                    sheet.radio,
                    { borderColor: isCurrent ? colors.primary : colors.ring },
                    isCurrent && { backgroundColor: colors.primary },
                  ]}
                >
                  {isCurrent && <Ionicons name="checkmark" size={12} color={colors.onPrimary} />}
                </View>
              </View>
              <Text style={[typo.bodyStrong, { color: colors.text }]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[typo.label, sheet.heading, sheet.sectionGap, { color: colors.textMuted }]}>Аккаунт</Text>
      {!!user && (
        <View style={[sheet.account, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[sheet.avatar, { backgroundColor: colors.hero }]}>
            <Text style={[sheet.avatarText, { color: colors.heroAccent }]}>{initial}</Text>
          </View>
          <View style={sheet.accountInfo}>
            <Text style={[typo.bodyStrong, { color: colors.text }]}>{user.name}</Text>
            <Text style={[sheet.login, { color: colors.textMuted }]}>@{user.login}</Text>
          </View>
        </View>
      )}
      <AppButton icon="log-out-outline" variant="danger" label="Выйти" onPress={() => void signOut()} />
    </Screen>
  );
}

const sheet = StyleSheet.create({
  heading: { marginBottom: spacing.xs },
  sectionGap: { marginTop: spacing.md },
  tiles: { flexDirection: 'row', gap: spacing.sm + 4 },
  tile: { flex: 1, borderWidth: 1.5, borderRadius: radius.md, padding: spacing.md - 2, gap: spacing.lg },
  tileTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  radio: {
    width: 20,
    height: 20,
    borderRadius: radius.xs,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.8 },
  account: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md - 2,
  },
  avatar: { width: 44, height: 44, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 18, fontWeight: '800' },
  accountInfo: { flex: 1, gap: 2 },
  login: { fontSize: 13 },
});
