import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Text, HelperText, useTheme } from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { signIn, friendlyAuthError } from '@features/auth/authService';
import { validateEmail, validatePassword } from '@utils/validation';
import { useTranslation } from '@i18n/useTranslation';
import type { AuthStackParamList } from '@navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    const ev = validateEmail(email);
    const pv = validatePassword(password);
    setEmailError(ev);
    setPasswordError(pv);
    setFormError(null);
    if (ev || pv) return;

    setLoading(true);
    try {
      await signIn(email, password);
      // RootNavigator will swap stacks once supabase.auth fires onAuthStateChange.
    } catch (e) {
      setFormError(friendlyAuthError(e as Error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.inner}>
        <Text variant="displaySmall" style={styles.title}>{t('auth.login_title')}</Text>
        <Text variant="bodyMedium" style={styles.subtitle}>{t('auth.login_subtitle')}</Text>

        <TextInput
          label={t('auth.email_label')}
          value={email}
          onChangeText={(v) => { setEmail(v); if (emailError) setEmailError(null); }}
          mode="outlined"
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          error={!!emailError}
          style={styles.input}
        />
        <HelperText type="error" visible={!!emailError}>{emailError ?? ''}</HelperText>

        <TextInput
          label={t('auth.password_label')}
          value={password}
          onChangeText={(v) => { setPassword(v); if (passwordError) setPasswordError(null); }}
          mode="outlined"
          secureTextEntry
          autoComplete="password"
          error={!!passwordError}
          style={styles.input}
        />
        <HelperText type="error" visible={!!passwordError}>{passwordError ?? ''}</HelperText>

        <HelperText type="error" visible={!!formError}>{formError ?? ''}</HelperText>

        <Button mode="contained" onPress={onSubmit} loading={loading} disabled={loading} style={styles.button}>
          {t('auth.sign_in')}
        </Button>
        <Button onPress={() => navigation.navigate('ForgotPassword')}>{t('auth.forgot_password')}</Button>
        <Button onPress={() => navigation.navigate('Register')}>{t('auth.create_account')}</Button>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flex: 1, padding: 24, justifyContent: 'center' },
  title: { textAlign: 'center', marginBottom: 8 },
  subtitle: { textAlign: 'center', marginBottom: 32, opacity: 0.7 },
  input: { marginBottom: 0 },
  button: { marginTop: 8, paddingVertical: 4 },
});
