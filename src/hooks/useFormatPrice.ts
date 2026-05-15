import { useCallback } from 'react';
import { useAppSelector } from '@store/hooks';
import { formatPrice } from '@utils/format';

/**
 * Locale-aware price formatter. Uses the user's selected language for number/
 * separator formatting; the `currency` arg controls the symbol + ISO code.
 *
 *   const fmt = useFormatPrice();
 *   fmt(19.99, 'USD');
 *   // → "$19.99" in English, "19,99 $" in French, "١٩٫٩٩ $" in Arabic
 */
export function useFormatPrice(): (amount: number, currency: string) => string {
  const language = useAppSelector((s) => s.locale.language);
  return useCallback(
    (amount: number, currency: string) => formatPrice(amount, currency, language),
    [language],
  );
}
