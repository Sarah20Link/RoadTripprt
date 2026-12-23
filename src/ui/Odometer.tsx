import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { face } from '../theme/type';
import { Txt } from './Txt';

const Wheel = ({ digit, size, last, i }: { digit: number; size: number; last: boolean; i: number }) => {
  const h = Math.round(size * 1.42);
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withDelay(i * 40, withTiming(-digit * h, { duration: 700, easing: Easing.bezier(0.22, 1, 0.36, 1) }));
  }, [digit, h, i, y]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <View style={{ width: size * 0.84, height: h, overflow: 'hidden', borderRadius: 3, backgroundColor: last ? '#F7F3E6' : '#22292B' }}>
      <Animated.View style={move}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <View key={n} style={{ height: h, alignItems: 'center', justifyContent: 'center' }}>
            <Txt size={size} c={last ? '#C9281D' : '#FFFFFF'} style={{ fontFamily: face.extra, lineHeight: h, top: size * 0.08 }}>{n}</Txt>
          </View>
        ))}
      </Animated.View>
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: h * 0.2, backgroundColor: last ? 'rgba(0,0,0,0.12)' : 'rgba(0,0,0,0.38)' }} />
      <View pointerEvents="none" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: h * 0.16, backgroundColor: last ? 'rgba(0,0,0,0.1)' : 'rgba(0,0,0,0.3)' }} />
    </View>
  );
};

/** Miles are the score, so the score is an odometer. The last wheel is the white one, as in an old car. */
export function Odometer({ value, digits = 5, size = 18 }: { value: number; digits?: number; size?: number }) {
  const n = Math.max(0, Math.round(value));
  const text = String(n).padStart(digits, '0');
  return (
    <View accessible accessibilityLabel={`${n}`} style={{ flexDirection: 'row', gap: 1.5, padding: 3, borderRadius: 6, backgroundColor: '#0E1314', alignSelf: 'center' }}>
      {text.split('').map((d, i) => (
        <Wheel key={text.length - i} digit={+d} size={size} last={i === text.length - 1} i={i} />
      ))}
    </View>
  );
}
