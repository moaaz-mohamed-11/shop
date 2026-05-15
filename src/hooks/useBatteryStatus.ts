import { useEffect, useState } from 'react';
import * as Battery from 'expo-battery';

export interface BatteryStatus {
  /** 0..1, or `null` if unknown. */
  level: number | null;
  state: Battery.BatteryState;
  isCharging: boolean;
  isLowPowerMode: boolean;
  /** Convenience: critically low battery (< 15%) AND not currently charging. */
  isCritical: boolean;
}

const initial: BatteryStatus = {
  level: null,
  state: Battery.BatteryState.UNKNOWN,
  isCharging: false,
  isLowPowerMode: false,
  isCritical: false,
};

const CRITICAL_LEVEL = 0.15;

function buildStatus(level: number, state: Battery.BatteryState, lowPower: boolean): BatteryStatus {
  const isCharging =
    state === Battery.BatteryState.CHARGING || state === Battery.BatteryState.FULL;
  const knownLevel = level >= 0 ? level : null;
  const critical = knownLevel !== null && knownLevel < CRITICAL_LEVEL && !isCharging;
  return {
    level: knownLevel,
    state,
    isCharging,
    isLowPowerMode: lowPower,
    isCritical: critical,
  };
}

export function useBatteryStatus(): BatteryStatus {
  const [status, setStatus] = useState<BatteryStatus>(initial);

  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      try {
        const [level, state, lowPower] = await Promise.all([
          Battery.getBatteryLevelAsync(),
          Battery.getBatteryStateAsync(),
          Battery.isLowPowerModeEnabledAsync(),
        ]);
        if (!cancelled) setStatus(buildStatus(level, state, lowPower));
      } catch {
        // Battery APIs unavailable on web/simulator — keep initial.
      }
    }

    refresh();

    const levelSub = Battery.addBatteryLevelListener(({ batteryLevel }) =>
      setStatus((s) => buildStatus(batteryLevel, s.state, s.isLowPowerMode)),
    );
    const stateSub = Battery.addBatteryStateListener(({ batteryState }) =>
      setStatus((s) => buildStatus(s.level ?? 1, batteryState, s.isLowPowerMode)),
    );
    const powerSub = Battery.addLowPowerModeListener(({ lowPowerMode }) =>
      setStatus((s) => buildStatus(s.level ?? 1, s.state, lowPowerMode)),
    );

    return () => {
      cancelled = true;
      levelSub.remove();
      stateSub.remove();
      powerSub.remove();
    };
  }, []);

  return status;
}
