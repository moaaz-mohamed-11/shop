import { useEffect } from 'react';
import * as Localization from 'expo-localization';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { applyDetected, sanitizeLocale, type CurrencyCode, type LanguageCode } from './localeSlice';

const SUPPORTED_LANGUAGES: LanguageCode[] = ['en', 'ar'];
const SUPPORTED_CURRENCIES: CurrencyCode[] = ['USD', 'EGP'];

function pickLanguage(code: string | null | undefined): LanguageCode | null {
  if (!code) return null;
  const lower = code.toLowerCase();
  return SUPPORTED_LANGUAGES.find((l) => lower.startsWith(l)) ?? null;
}

function pickCurrency(code: string | null | undefined): CurrencyCode | null {
  if (!code) return null;
  const upper = code.toUpperCase();
  return SUPPORTED_CURRENCIES.includes(upper as CurrencyCode) ? (upper as CurrencyCode) : null;
}

/**
 * Once on app start (or when autoDetect re-enabled), reads the device locale
 * and updates the language + currency in the store. Pure setters that respect
 * the user's `autoDetect` preference: if they've toggled it off, this no-ops.
 *
 * Also clamps any legacy persisted locale value (es/fr/de, EUR/GBP/...) back
 * to the currently-supported set on every mount.
 */
export function useLocaleAutoDetect() {
  const dispatch = useAppDispatch();
  const autoDetect = useAppSelector((s) => s.locale.autoDetect);

  // Drop unsupported persisted values regardless of the autoDetect setting.
  useEffect(() => {
    dispatch(sanitizeLocale());
  }, [dispatch]);

  useEffect(() => {
    if (!autoDetect) return;

    try {
      const locale = Localization.getLocales()[0];
      const language = pickLanguage(locale?.languageCode);
      const currency = pickCurrency(locale?.currencyCode);
      if (language || currency) {
        dispatch(applyDetected({ language: language ?? undefined, currency: currency ?? undefined }));
      }
    } catch {
      // Localization unavailable — fall back to defaults already in the slice.
    }
  }, [autoDetect, dispatch]);
}
