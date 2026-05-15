import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming, interpolate } from 'react-native-reanimated';
import { useTheme } from 'react-native-paper';

interface Props {
  /** Number of skeleton cards to render. Defaults to 6. */
  count?: number;
}

export function ProductGridSkeleton({ count = 6 }: Props) {
  return (
    <View style={styles.grid}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </View>
  );
}

function SkeletonCard() {
  const theme = useTheme();
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(withTiming(1, { duration: 900 }), -1, true);
  }, [pulse]);

  const style = useAnimatedStyle(() => ({
    opacity: interpolate(pulse.value, [0, 1], [0.55, 1]),
  }));

  return (
    <View style={styles.card}>
      <Animated.View style={[styles.image, { backgroundColor: theme.colors.surfaceVariant }, style]} />
      <Animated.View style={[styles.titleBar, { backgroundColor: theme.colors.surfaceVariant }, style]} />
      <Animated.View style={[styles.priceBar, { backgroundColor: theme.colors.surfaceVariant }, style]} />
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 6 },
  card: { width: '50%', padding: 6 },
  image: { height: 140, borderRadius: 12 },
  titleBar: { height: 14, marginTop: 10, borderRadius: 4, width: '85%' },
  priceBar: { height: 12, marginTop: 6, borderRadius: 4, width: '40%' },
});
