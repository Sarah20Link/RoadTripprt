import React, { useEffect } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

/** A little jump with a squash at the end. Add one to `times` to jump again. */
export function Hop({ times, height = 14, style, children }: { times: number; height?: number; style?: StyleProp<ViewStyle>; children: React.ReactNode }) {
  const still = useReducedMotion();
  const y = useSharedValue(0);
  const squash = useSharedValue(0);
  useEffect(() => {
    if (!times || still) return;
    const up = { duration: 150, easing: Easing.out(Easing.quad) };
    const down = { duration: 140, easing: Easing.in(Easing.quad) };
    y.value = withSequence(withTiming(-height, up), withTiming(0, down));
    squash.value = withSequence(withTiming(0, { duration: 280 }), withTiming(1, { duration: 70 }), withTiming(0, { duration: 170 }));
  }, [height, squash, still, times, y]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }, { scaleX: 1 + squash.value * 0.06 }, { scaleY: 1 - squash.value * 0.08 }] }));
  return <Animated.View style={[{ transformOrigin: 'bottom' }, style, move]}>{children}</Animated.View>;
}
