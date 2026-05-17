/** A flat map of translation key → translated string for one namespace. */
export type Dict = Record<string, string>;

/** One namespace module: the same keys translated into each language. */
export interface LocaleNamespace {
  en: Dict;
  ar: Dict;
}
