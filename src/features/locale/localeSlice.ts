import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'EGP' | 'SAR' | 'AED';
export type LanguageCode = 'en' | 'ar' | 'es' | 'fr' | 'de';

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
  },
});

export const { setLanguage, setCurrency, setAutoDetect, applyDetected } = localeSlice.actions;
export const localeReducer = localeSlice.reducer;
