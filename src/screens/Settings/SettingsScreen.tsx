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

const LANGUAGE_OPTIONS: { value: LanguageCode; label: string }[] = [
  { value: 'en', label: 'EN' },
  { value: 'ar', label: 'AR' },
  { value: 'es', label: 'ES' },
  { value: 'fr', label: 'FR' },
  { value: 'de', label: 'DE' },
];

const CURRENCY_OPTIONS: { value: CurrencyCode; label: string }[] = [
  { value: 'USD', label: 'USD' },
  { value: 'EUR', label: 'EUR' },
  { value: 'GBP', label: 'GBP' },
  { value: 'EGP', label: 'EGP' },
  { value: 'SAR', label: 'SAR' },
  { value: 'AED', label: 'AED' },
];

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function SettingsScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const locale = useAppSelector((s) => s.locale);
  const themePref = useAppSelector((s) => s.theme.preference);

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={styles.container}
    >
      <Card mode="outlined" style={styles.card}>
        <Card.Title title="Appearance" />
        <Card.Content>
          <Text variant="bodySmall" style={styles.subtleLabel}>Theme</Text>
          <SegmentedButtons
            value={themePref}
            onValueChange={(v) => dispatch(setThemePreference(v as ThemePreference))}
            buttons={THEME_OPTIONS}
          />
        </Card.Content>
      </Card>

      <Card mode="outlined" style={styles.card}>
        <Card.Title title="Language & currency" />
        <Card.Content>
          <List.Item
            title="Auto-detect from device"
            description="Use the device locale to choose language and currency"
            right={() => (
              <Switch
                value={locale.autoDetect}
                onValueChange={(v) => { dispatch(setAutoDetect(v)); }}
              />
            )}
            style={styles.switchRow}
          />

          <Text variant="bodySmall" style={styles.subtleLabel}>Language</Text>
          <SegmentedButtons
            value={locale.language}
            onValueChange={(v) => dispatch(setLanguage(v as LanguageCode))}
            buttons={LANGUAGE_OPTIONS}
            density="small"
          />

          <Text variant="bodySmall" style={[styles.subtleLabel, { marginTop: 12 }]}>Currency</Text>
          <SegmentedButtons
            value={locale.currency}
            onValueChange={(v) => dispatch(setCurrency(v as CurrencyCode))}
            buttons={CURRENCY_OPTIONS}
            density="small"
          />

          <Text variant="bodySmall" style={[styles.helper, { color: theme.colors.onSurfaceVariant }]}>
            Manual changes turn off auto-detect.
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
