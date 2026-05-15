import { useBatteryStatus } from './useBatteryStatus';

/**
 * Returns `true` when it's OK to do non-essential background work (realtime
 * subscriptions, pre-fetching, polling). Returns `false` when battery is
 * critical AND the device isn't charging, OR when the OS is in Low Power Mode.
 *
 * User-initiated work (pull-to-refresh, navigating into a detail screen)
 * should NOT consult this — only background / opportunistic syncs should.
 */
export function useShouldSync(): boolean {
  const battery = useBatteryStatus();
  if (battery.isCritical) return false;
  if (battery.isLowPowerMode && !battery.isCharging) return false;
  return true;
}
