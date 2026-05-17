import type { CurrencyCode } from '@features/locale/localeSlice';

/**
 * Currency configuration.
 *
 * Product prices are stored in the database in USD (the base currency).
 * To display a price in another currency we convert with a fixed rate.
 *
 * ⚠️ These are FIXED rates — update `EXCHANGE_RATES.EGP` when the real
 * USD→EGP rate moves significantly. (For a live rate, swap this constant
 * for a fetch in a startup hook.)
 */

/** The currency every price is stored in. */
export const BASE_CURRENCY: CurrencyCode = 'USD';

/** How many units of each currency equal 1 USD. */
export const EXCHANGE_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  EGP: 50, // 1 USD ≈ 50 LE — update when the rate moves
};

/** Symbol shown in front of the formatted amount. */
export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: '$',
  EGP: 'LE',
};

/** Human label for pickers (e.g. Settings). */
export const CURRENCY_LABELS: Record<CurrencyCode, string> = {
  USD: 'USD ($)',
  EGP: 'LE (EGP)',
};

/** Every currency the app supports, in display order. */
export const SUPPORTED_CURRENCIES: CurrencyCode[] = ['USD', 'EGP'];

function isCurrencyCode(value: string): value is CurrencyCode {
  return value === 'USD' || value === 'EGP';
}

/** Convert an amount from one currency to another using the fixed rates. */
export function convertCurrency(amount: number, from: string, to: CurrencyCode): number {
  const fromCode: CurrencyCode = isCurrencyCode(from) ? from : BASE_CURRENCY;
  const inUsd = amount / EXCHANGE_RATES[fromCode];
  return inUsd * EXCHANGE_RATES[to];
}
