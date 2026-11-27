import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { isUnauthorized, userMessage } from '../../src/api/client';
import { AppButton } from '../../src/components/ui/AppButton';
import { AppInput } from '../../src/components/ui/AppInput';
import { useAuth } from '../../src/auth/AuthContext';
import { useTheme } from '../../src/context/ThemeContext';
import { radius, spacing } from '../../src/theme/spacing';
import { typo } from '../../src/theme/typography';

export default function LoginScreen() {
  const { colors } = useTheme();
  const { signIn, isSessionExpired } = useAuth();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (isSubmitting) return;
    const cleanLogin = login.trim();
    setLoginError(cleanLogin ? '' : 'Введите логин');
    setPasswordError(password ? '' : 'Введите пароль');
    setFormError('');
    if (!cleanLogin || !password) return;

    setSubmitting(true);
    try {
      await signIn({ login: cleanLogin, password });
      setPassword('');
    } catch (error) {
      setFormError(isUnauthorized(error) ? 'Неверный логин или пароль' : userMessage(error));
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[sheet.root, { backgroundColor: colors.background }]}>
      <View style={sheet.form}>
        <View style={[sheet.logo, { backgroundColor: colors.hero }]}>
          <Ionicons name="school" size={26} color={colors.heroAccent} />
        </View>
        <Text style={[typo.label, { color: colors.textMuted }]}>Campus Planner</Text>
        <Text style={[typo.display, { color: colors.text }]}>Вход</Text>
        <Text style={[sheet.subtitle, { color: colors.textMuted }]}>Войдите, чтобы увидеть свои задачи</Text>
        {isSessionExpired && (
          <View style={[sheet.notice, { borderColor: colors.primary, backgroundColor: colors.primarySoft }]}>
            <Ionicons name="time-outline" size={18} color={colors.primary} />
            <Text style={[sheet.noticeText, { color: colors.text }]}>Сессия истекла. Войдите снова.</Text>
          </View>
        )}
        <AppInput
          label="Логин"
          value={login}
          errorText={loginError}
          autoCapitalize="none"
          autoCorrect={false}
          editable={!isSubmitting}
          onChangeText={setLogin}
        />
        <AppInput
          label="Пароль"
          value={password}
          errorText={passwordError}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          editable={!isSubmitting}
          onChangeText={setPassword}
          onSubmitEditing={submit}
        />
        {!!formError && <Text style={[sheet.formError, { color: colors.danger }]}>{formError}</Text>}
        <AppButton
          icon="log-in-outline"
          label={isSubmitting ? 'Вход…' : 'Войти'}
          disabled={isSubmitting}
          onPress={submit}
        />
      </View>
    </SafeAreaView>
  );
}

const sheet = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center' },
  form: { gap: spacing.md - 2, padding: spacing.lg, width: '100%', maxWidth: 420, alignSelf: 'center' },
  logo: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  subtitle: { fontSize: 14, marginTop: -spacing.xs, marginBottom: spacing.md },
  formError: { fontSize: 13, fontWeight: '600' },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    padding: spacing.sm + 4,
  },
  noticeText: { flex: 1, fontSize: 13 },
});
