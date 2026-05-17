import { useEffect } from 'react';
import { I18nManager } from 'react-native';
import * as Updates from 'expo-updates';
import { useAppSelector } from '@store/hooks';

/**
 * Keeps the native layout direction in sync with the selected language.
 *
 * React Native only mirrors the UI for RTL after a **full reload** — toggling
 * `I18nManager` at runtime does not re-lay-out the current JS tree. So when the
 * language change implies a direction flip, we set the flag and reload the app.
 *
 * Mount this once, inside the Redux + PersistGate tree (see `App.tsx`).
 */
export function useApplyRTL(): void {
  const language = useAppSelector((s) => s.locale.language);

  useEffect(() => {
    const shouldBeRTL = language === 'ar';
    I18nManager.allowRTL(true);

    if (I18nManager.isRTL !== shouldBeRTL) {
      I18nManager.forceRTL(shouldBeRTL);
      // Reload so the new direction takes effect across the whole tree.
      Updates.reloadAsync().catch(() => {
        // `reloadAsync` is unavailable in some dev setups — the direction
        // will still apply the next time the app is launched.
      });
    }
  }, [language]);
}
