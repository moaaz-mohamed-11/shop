import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Icon, Text, useTheme } from 'react-native-paper';
import { useBatteryStatus } from '@hooks/useBatteryStatus';

export function LowBatteryBanner() {
  const theme = useTheme();
  const battery = useBatteryStatus();

  const show = battery.isCritical || (battery.isLowPowerMode && !battery.isCharging);
  if (!show) return null;

  const pct = battery.level !== null ? `${Math.round(battery.level * 100)}%` : '';

  return (
    <View style={[styles.row, { backgroundColor: theme.colors.surfaceVariant }]}>
      <Icon source="battery-alert-variant" size={16} color={theme.colors.onSurfaceVariant} />
      <Text variant="labelMedium" style={[styles.text, { color: theme.colors.onSurfaceVariant }]} numberOfLines={1}>
        {battery.isCritical
          ? `Battery low${pct ? ` (${pct})` : ''} — background updates paused`
          : 'Low Power Mode — background updates paused'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 8,
  },
  text: { flex: 1 },
});
