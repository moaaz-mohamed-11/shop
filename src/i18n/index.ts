import type { LanguageCode } from '@features/locale/localeSlice';
import type { LocaleNamespace } from './types';

import { common } from './strings/common';
import { nav } from './strings/nav';
import { home } from './strings/home';
import { products } from './strings/products';
import { cart } from './strings/cart';
import { checkout } from './strings/checkout';
import { orders } from './strings/orders';
import { auth } from './strings/auth';
import { account } from './strings/account';
import { misc } from './strings/misc';

/**
 * All translation namespaces. Each namespace lives in its own file under
 * `strings/` and holds the same keys for every language. Translation keys are
 * referenced as `<namespace>.<key>` — e.g. `t('cart.empty_title')`.
 */
const namespaces: Record<string, LocaleNamespace> = {
  common,
  nav,
  home,
  products,
  cart,
  checkout,
  orders,
  auth,
  account,
  misc,
};

export type NamespaceDict = Record<string, Record<string, string>>;

function buildForLanguage(language: LanguageCode): NamespaceDict {
  const out: NamespaceDict = {};
  for (const [name, ns] of Object.entries(namespaces)) {
    out[name] = ns[language];
  }
  return out;
}

/** translations[language][namespace][key] → string */
export const translations: Record<LanguageCode, NamespaceDict> = {
  en: buildForLanguage('en'),
  ar: buildForLanguage('ar'),
};
