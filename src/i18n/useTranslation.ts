import { useCallback, useMemo } from 'react';
import { useAppSelector } from '@store/hooks';
import { translations } from '@i18n/index';
import type { LanguageCode } from '@features/locale/localeSlice';

export type TranslateVars = Record<string, string | number>;
export type TranslateFn = (key: string, vars?: TranslateVars) => string;

/**
 * Look up a `namespace.key` translation in the given language, falling back to
 * English, then to the raw key. `{{var}}` placeholders are interpolated.
 */
export function translate(
  language: LanguageCode,
  key: string,
  vars?: TranslateVars,
): string {
  const dotIndex = key.indexOf('.');
  const ns = dotIndex >= 0 ? key.slice(0, dotIndex) : key;
  const name = dotIndex >= 0 ? key.slice(dotIndex + 1) : '';

  const dict = translations[language] ?? translations.en;
  let value = dict[ns]?.[name] ?? translations.en[ns]?.[name] ?? key;

  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      value = value.split(`{{${k}}}`).join(String(v));
    }
  }
  return value;
}

/**
 * Translation hook. Returns `t()` plus the active language and RTL flag.
 *
 *   const { t, isRTL } = useTranslation();
 *   <Text>{t('cart.checkout')}</Text>
 *   <Text>{t('cart.items_count', { count: 3 })}</Text>
 */
export function useTranslation(): {
  t: TranslateFn;
  language: LanguageCode;
  isRTL: boolean;
} {
  const language = useAppSelector((s) => s.locale.language);

  const t = useCallback<TranslateFn>(
    (key, vars) => translate(language, key, vars),
    [language],
  );

  return useMemo(
    () => ({ t, language, isRTL: language === 'ar' }),
    [t, language],
  );
}
