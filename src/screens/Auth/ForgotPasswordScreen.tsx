import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { TextInput, Button, Text, HelperText, useTheme } from 'react-native-paper';
import { sendPasswordReset, friendlyAuthError } from '@features/auth/authService';
import { validateEmail } from '@utils/validation';
import { useTranslation } from '@i18n/useTranslation';

export default function ForgotPasswordScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    const ev = validateEmail(email);
    setEmailError(ev);
    setFormError(null);
    setInfo(null);
    if (ev) return;

    setLoading(true);
    try {
      await sendPasswordReset(email);
      setInfo(t('auth.reset_link_sent'));
    } catch (e) {
      setFormError(friendlyAuthError(e as Error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text variant="displaySmall" style={styles.title}>{t('auth.forgot_title')}</Text>
      <TextInput
        label={t('auth.email_label')}
        value={email}
        onChangeText={(v) => { setEmail(v); if (emailError) setEmailError(null); }}
        mode="outlined"
        autoCapitalize="none"
        keyboardType="email-address"
        error={!!emailError}
        style={styles.input}
      />
      <HelperText type="error" visible={!!emailError}>{emailError ?? ''}</HelperText>
      <HelperText type="error" visible={!!formError}>{formError ?? ''}</HelperText>
      <HelperText type="info" visible={!!info}>{info ?? ''}</HelperText>
      <Button mode="contained" onPress={onSubmit} loading={loading} disabled={loading}>{t('auth.send_reset_link')}</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center' },
  title: { textAlign: 'center', marginBottom: 24 },
  input: { marginBottom: 0 },
});
