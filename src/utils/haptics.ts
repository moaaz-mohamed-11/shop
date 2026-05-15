import * as Haptics from 'expo-haptics';

/**
 * Thin no-throw wrapper around expo-haptics so callers don't have to
 * `.catch(() => undefined)` everywhere. Web/simulator → no-op.
 *
 * Usage map:
 *  - tap   → small confirmations (toggling a chip/heart)
 *  - light → benign actions (add-to-cart, increment quantity)
 *  - medium→ stronger actions (remove from cart, scanner detect)
 *  - heavy → destructive actions (clear cart confirmation)
 *  - success / warning / error → completion of async work
 */
function call(fn: () => Promise<unknown>): void {
  void fn().catch(() => undefined);
}

export const haptics = {
  tap:    () => call(() => Haptics.selectionAsync()),
  light:  () => call(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  medium: () => call(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
  heavy:  () => call(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)),
  success: () => call(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  warning: () => call(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
  error:   () => call(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};
