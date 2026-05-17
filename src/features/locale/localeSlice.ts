import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/** The app supports two currencies: US Dollar and Egyptian Pound (LE). */
export type CurrencyCode = 'USD' | 'EGP';
/** The app supports two languages: English and Arabic. */
export type LanguageCode = 'en' | 'ar';

interface LocaleState {
  language: LanguageCode;
  currency: CurrencyCode;
  autoDetect: boolean;
}

const initialState: LocaleState = {
  language: 'en',
  currency: 'USD',
  autoDetect: true,
};

const LANGUAGES: LanguageCode[] = ['en', 'ar'];
const CURRENCIES: CurrencyCode[] = ['USD', 'EGP'];

const localeSlice = createSlice({
  name: 'locale',
  initialState,
  reducers: {
    setLanguage(state, action: PayloadAction<LanguageCode>) {
      state.language = action.payload;
      state.autoDetect = false;
    },
    setCurrency(state, action: PayloadAction<CurrencyCode>) {
      state.currency = action.payload;
      state.autoDetect = false;
    },
    setAutoDetect(state, action: PayloadAction<boolean>) {
      state.autoDetect = action.payload;
    },
    /** Used by the auto-detect hook — does NOT flip autoDetect off. */
    applyDetected(state, action: PayloadAction<{ language?: LanguageCode; currency?: CurrencyCode }>) {
      if (action.payload.language) state.language = action.payload.language;
      if (action.payload.currency) state.currency = action.payload.currency;
    },
    /**
     * Clamp persisted values to the currently-supported set. Earlier builds
     * allowed es/fr/de and EUR/GBP/SAR/AED — a rehydrated store may still hold
     * one of those, so we drop it back to a supported default on app start.
     */
    sanitizeLocale(state) {
      if (!LANGUAGES.includes(state.language)) state.language = 'en';
      if (!CURRENCIES.includes(state.currency)) state.currency = 'USD';
    },
  },
});

export const { setLanguage, setCurrency, setAutoDetect, applyDetected, sanitizeLocale } =
  localeSlice.actions;
export const localeReducer = localeSlice.reducer;
