import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors } from '@/theme';

/** `.sw` — 46×28 track, knob starts on the right (RTL "off") and slides left when on. */
export function Switch({ on, color = colors.violet }: { on: boolean; color?: string }) {
  const progress = useSharedValue(on ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(on ? 1 : 0, { duration: 200 });
  }, [on, progress]);

  const knob = useAnimatedStyle(() => ({
    transform: [{ translateX: -18 * progress.value }],
  }));

  return (
    <View style={[styles.track, on && { backgroundColor: color }]}>
      <Animated.View style={[styles.knob, knob]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: 46,
    height: 28,
    borderRadius: 999,
    backgroundColor: colors.surface300,
  },
  knob: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
  },
});
