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
        <View style={[sheet.logo, { backgroundColor: colors.primarySoft }]}>
          <Ionicons name="school-outline" size={34} color={colors.primary} />
        </View>
        <Text style={[sheet.title, { color: colors.text }]}>Campus Planner</Text>
        <Text style={[sheet.subtitle, { color: colors.textMuted }]}>Войдите, чтобы увидеть свои задачи</Text>
        {isSessionExpired && (
          <View style={[sheet.notice, { backgroundColor: colors.primarySoft }]}>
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
  form: { gap: spacing.sm + 4, padding: spacing.lg, width: '100%', maxWidth: 420, alignSelf: 'center' },
  logo: {
    width: 72,
    height: 72,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  title: { fontSize: 24, fontWeight: '800', textAlign: 'center' },
  subtitle: { fontSize: 14, textAlign: 'center', marginBottom: spacing.sm },
  formError: { fontSize: 13, textAlign: 'center' },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.sm,
    padding: spacing.sm + 4,
  },
  noticeText: { flex: 1, fontSize: 13 },
});
