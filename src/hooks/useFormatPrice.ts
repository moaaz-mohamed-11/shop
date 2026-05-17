import { useCallback } from 'react';
import { useAppSelector } from '@store/hooks';
import { formatPrice } from '@utils/format';

/**
 * Locale-aware price formatter.
 *
 * Reads the user's selected **currency** and **language** from the store, so
 * every price on screen reflects the Settings choice. Pass the currency the
 * amount is *stored* in as the second arg (the product/order `currency` field,
 * normally `'USD'`); the hook converts it to the user's selected currency.
 *
 *   const fmt = useFormatPrice();
 *   fmt(19.99, product.currency);
 *   // → "$19.99"  when the user picked USD
 *   // → "LE999.50" when the user picked LE (Arabic-Indic digits in Arabic)
 */
export function useFormatPrice(): (amount: number, baseCurrency?: string) => string {
  const language = useAppSelector((s) => s.locale.language);
  const currency = useAppSelector((s) => s.locale.currency);
  return useCallback(
    (amount: number, baseCurrency?: string) =>
      formatPrice(amount, currency, language, baseCurrency),
    [language, currency],
  );
}
