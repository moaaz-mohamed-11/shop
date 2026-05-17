import { CURRENCY_SYMBOLS, BASE_CURRENCY, convertCurrency } from '@constants/currency';
import type { CurrencyCode } from '@features/locale/localeSlice';
import type { LanguageCode } from '@features/locale/localeSlice';

/**
 * Format a price for display.
 *
 * @param amount   The raw amount, expressed in `base` currency.
 * @param target   The currency the user wants to see (their selected currency).
 * @param language Used for digit grouping / Arabic-Indic numerals.
 * @param base     The currency `amount` is stored in (defaults to USD).
 *
 * The amount is converted from `base` → `target` with the fixed rates, then
 * formatted with a plain number formatter and prefixed with the currency
 * symbol ($ or LE). We don't use `Intl`'s `style: 'currency'` because it would
 * render "EGP" / "E£" instead of the "LE" symbol the app uses.
 */
export function formatPrice(
  amount: number,
  target: CurrencyCode = 'USD',
  language: LanguageCode = 'en',
  base: string = BASE_CURRENCY,
): string {
  const converted = convertCurrency(amount, base, target);
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';
  const symbol = CURRENCY_SYMBOLS[target] ?? '$';
  try {
    const number = new Intl.NumberFormat(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(converted);
    return `${symbol}${number}`;
  } catch {
    return `${symbol}${converted.toFixed(2)}`;
  }
}
