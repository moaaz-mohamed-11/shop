import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Text, HelperText, useTheme } from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { signUp, friendlyAuthError } from '@features/auth/authService';
import { validateEmail, validatePassword } from '@utils/validation';
import { useTranslation } from '@i18n/useTranslation';
import type { AuthStackParamList } from '@navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    const ev = validateEmail(email);
    const pv = validatePassword(password);
    const cv = password === confirm ? null : t('auth.passwords_do_not_match');
    setEmailError(ev);
    setPasswordError(pv);
    setConfirmError(cv);
    setFormError(null);
    setInfo(null);
    if (ev || pv || cv) return;

    setLoading(true);
    try {
      const { needsEmailConfirmation } = await signUp(email, password);
      if (needsEmailConfirmation) {
        setInfo(t('auth.account_created'));
      }
      // Otherwise RootNavigator will swap stacks via onAuthStateChange.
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
        <Text variant="displaySmall" style={styles.title}>{t('auth.register_title')}</Text>
        <Text variant="bodyMedium" style={styles.subtitle}>{t('auth.register_subtitle')}</Text>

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
          autoComplete="password-new"
          error={!!passwordError}
          style={styles.input}
        />
        <HelperText type="error" visible={!!passwordError}>{passwordError ?? ''}</HelperText>

        <TextInput
          label={t('auth.confirm_password_label')}
          value={confirm}
          onChangeText={(v) => { setConfirm(v); if (confirmError) setConfirmError(null); }}
          mode="outlined"
          secureTextEntry
          autoComplete="password-new"
          error={!!confirmError}
          style={styles.input}
        />
        <HelperText type="error" visible={!!confirmError}>{confirmError ?? ''}</HelperText>

        <HelperText type="error" visible={!!formError}>{formError ?? ''}</HelperText>
        <HelperText type="info" visible={!!info}>{info ?? ''}</HelperText>

        <Button mode="contained" onPress={onSubmit} loading={loading} disabled={loading} style={styles.button}>
          {t('auth.sign_up')}
        </Button>
        <Button onPress={() => navigation.navigate('Login')}>{t('auth.have_account_sign_in')}</Button>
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
