import React from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { Card, List, SegmentedButtons, Switch, Text, useTheme } from 'react-native-paper';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import {
  setAutoDetect,
  setCurrency,
  setLanguage,
  type CurrencyCode,
  type LanguageCode,
} from '@features/locale/localeSlice';
import { setThemePreference, type ThemePreference } from '@features/theme/themeSlice';
import { useTranslation } from '@i18n/useTranslation';

const LANGUAGE_OPTIONS = [
  { value: 'en' as LanguageCode, label: 'English' },
  { value: 'ar' as LanguageCode, label: 'العربية' },
];

const CURRENCY_OPTIONS = [
  { value: 'USD' as CurrencyCode, label: 'USD ($)' },
  { value: 'EGP' as CurrencyCode, label: 'LE (EGP)' },
];

export default function SettingsScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const locale = useAppSelector((s) => s.locale);
  const themePref = useAppSelector((s) => s.theme.preference);

  const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
    { value: 'system', label: t('account.theme_system') },
    { value: 'light', label: t('account.theme_light') },
    { value: 'dark', label: t('account.theme_dark') },
  ];

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={styles.container}
    >
      <Card mode="outlined" style={styles.card}>
        <Card.Title title={t('account.appearance')} />
        <Card.Content>
          <Text variant="bodySmall" style={styles.subtleLabel}>{t('account.theme')}</Text>
          <SegmentedButtons
            value={themePref}
            onValueChange={(v) => dispatch(setThemePreference(v as ThemePreference))}
            buttons={THEME_OPTIONS}
          />
        </Card.Content>
      </Card>

      <Card mode="outlined" style={styles.card}>
        <Card.Title title={t('account.language_and_currency')} />
        <Card.Content>
          <List.Item
            title={t('account.auto_detect')}
            description={t('account.auto_detect_desc')}
            right={() => (
              <Switch
                value={locale.autoDetect}
                onValueChange={(v) => { dispatch(setAutoDetect(v)); }}
              />
            )}
            style={styles.switchRow}
          />

          <Text variant="bodySmall" style={styles.subtleLabel}>{t('account.language')}</Text>
          <SegmentedButtons
            value={locale.language}
            onValueChange={(v) => dispatch(setLanguage(v as LanguageCode))}
            buttons={LANGUAGE_OPTIONS}
            density="small"
          />

          <Text variant="bodySmall" style={[styles.subtleLabel, { marginTop: 12 }]}>{t('account.currency')}</Text>
          <SegmentedButtons
            value={locale.currency}
            onValueChange={(v) => dispatch(setCurrency(v as CurrencyCode))}
            buttons={CURRENCY_OPTIONS}
            density="small"
          />

          <Text variant="bodySmall" style={[styles.helper, { color: theme.colors.onSurfaceVariant }]}>
            {t('account.manual_changes_note')}
          </Text>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 12, paddingBottom: 32, gap: 12 },
  card: { marginBottom: 4 },
  switchRow: { paddingHorizontal: 0 },
  subtleLabel: { opacity: 0.7, marginBottom: 6, marginTop: 4 },
  helper: { marginTop: 12 },
});
