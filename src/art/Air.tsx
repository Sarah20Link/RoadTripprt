import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { Phase } from '../theme/time';

/** Fixed scatter, so nothing jumps when the screen draws again. */
const spread = (i: number, n: number) => ((i * 73 + n * 131 + i * i * 17) % 100) / 100;

/** One clock drives every speck. It runs a whole number of laps, so the loop has no seam. */
function useClock(seconds: number) {
  const still = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (still) return;
    t.value = 0;
    t.value = withRepeat(withTiming(1, { duration: seconds * 1000, easing: Easing.linear }), -1);
  }, [seconds, still, t]);
  return t;
}

function Flake({ t, i, width, height }: { t: SharedValue<number>; i: number; width: number; height: number }) {
  const size = 3.5 + spread(i, 3) * 4.5;
  const laps = 1 + (i % 3);
  const x = spread(i, 1) * width;
  const from = spread(i, 2);
  const style = useAnimatedStyle(() => {
    const at = (from + t.value * laps) % 1;
    return { transform: [{ translateX: x + Math.sin((at * 3 + from) * Math.PI * 2) * 12 }, { translateY: at * (height + 20) - 10 }] };
  });
  return <Animated.View style={[{ position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: '#FFF', opacity: 0.9 }, style]} />;
}

function Firefly({ t, i, width, height }: { t: SharedValue<number>; i: number; width: number; height: number }) {
  const x = spread(i, 1) * width;
  const y = height * (0.42 + spread(i, 2) * 0.46);
  const own = spread(i, 5);
  const style = useAnimatedStyle(() => {
    const a = (t.value + own) * Math.PI * 2;
    return { opacity: Math.max(0, Math.sin(a * (3 + (i % 3)))), transform: [{ translateX: x + Math.sin(a * 2) * 26 }, { translateY: y + Math.cos(a * 3) * 18 }] };
  });
  return (
    <Animated.View style={[{ position: 'absolute', width: 14, height: 14, borderRadius: 7, backgroundColor: 'rgba(255,226,122,0.28)', alignItems: 'center', justifyContent: 'center' }, style]}>
      <View style={{ width: 5, height: 5, borderRadius: 2.5, backgroundColor: '#FFF0A8' }} />
    </Animated.View>
  );
}

/** Snow at the end of the year, fireflies after dark. Lies over the whole screen and never takes a touch. */
export const Air = React.memo(function Air({ phase, festive, width, height }: { phase: Phase; festive: boolean; width: number; height: number }) {
  const t = useClock(festive ? 26 : 40);
  const night = phase === 'night';
  if (!festive && !night) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {festive
        ? Array.from({ length: Math.round(Math.min(44, width / 17)) }, (_, i) => <Flake key={i} t={t} i={i} width={width} height={height} />)
        : Array.from({ length: Math.round(Math.min(18, width / 40)) }, (_, i) => <Firefly key={i} t={t} i={i} width={width} height={height} />)}
    </View>
  );
});

/** A few birds by day and a shooting star at night, every now and then. */
export const Sky = React.memo(function Sky({ phase, width, unit }: { phase: Phase; width: number; unit: number }) {
  const still = useReducedMotion();
  const night = phase === 'night';
  const t = useSharedValue(0);
  useEffect(() => {
    if (still) return;
    t.value = 0;
    const cross = night ? 900 : 17_000;
    t.value = withRepeat(withSequence(withDelay(night ? 7000 : 2500, withTiming(1, { duration: cross, easing: night ? Easing.out(Easing.quad) : Easing.linear })), withDelay(night ? 6000 : 9000, withTiming(0, { duration: 0 }))), -1);
  }, [night, still, t]);
  const style = useAnimatedStyle(() =>
    night
      ? { opacity: t.value === 0 || t.value === 1 ? 0 : Math.sin(t.value * Math.PI), transform: [{ translateX: width * (0.86 - t.value * 0.5) }, { translateY: (-14 + t.value * 74) * unit }] }
      : { opacity: t.value === 0 || t.value === 1 ? 0 : 1, transform: [{ translateX: -90 + t.value * (width + 180) }, { translateY: (212 - t.value * 12 + Math.sin(t.value * 18) * 4) * unit }] },
  );
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0 }, style]}>
      {night ? (
        <Svg width={92 * unit} height={52 * unit} viewBox="0 0 92 52">
          <Defs><LinearGradient id="tail" x1="0" y1="1" x2="1" y2="0"><Stop offset="0" stopColor="#FFF" stopOpacity={1} /><Stop offset="1" stopColor="#FFF" stopOpacity={0} /></LinearGradient></Defs>
          <Path d="M4 47 L90 2 L6 50 Z" fill="url(#tail)" stroke="url(#tail)" strokeWidth={1.500} /><Circle cx={5} cy={48} r={3} fill="#FFF" />
        </Svg>
      ) : (
        <Svg width={74 * unit} height={34 * unit} viewBox="0 0 74 34">
          <Path d="M50 14 q5 -7 9 0 q5 -7 9 0 M32 7 q4 -6 8 0 q4 -6 8 0 M32 25 q4 -6 8 0 q4 -6 8 0 M12 4 q4 -6 7 0 q4 -6 7 0 M10 31 q4 -6 7 0 q4 -6 7 0" stroke={phase === 'dusk' ? '#3B3563' : '#3E5560'} strokeWidth={2.400} strokeLinecap="round" fill="none" />
        </Svg>
      )}
    </Animated.View>
  );
});

const bulbs = ['#FF5A48', '#FFD23E', '#3BE08A', '#5FB6FF', '#FF8FB8'];

/** A string of lights, hung between two posts. */
export const Lights = React.memo(function Lights({ width, unit }: { width: number; unit: number }) {
  const swags = Math.max(4, Math.round(width / (92 * unit)));
  const w = width / swags;
  const drop = 15 * unit;
  const each = 4;
  return (
    <Svg width={width} height={drop * 2} pointerEvents="none">
      <Path d={Array.from({ length: swags }, (_, i) => `M${i * w} 2 Q${(i + 0.5) * w} ${drop * 1.7} ${(i + 1) * w} 2`).join('')} stroke="#1D4B36" strokeWidth={1.8 * unit} fill="none" />
      {Array.from({ length: swags * each }, (_, n) => {
        const u = ((n % each) + 0.5) / each;
        const x = (Math.floor(n / each) + u) * w;
        const y = 2 + 2 * u * (1 - u) * (drop * 1.7 - 2);
        return (
          <React.Fragment key={n}>
            <Circle cx={x} cy={y + 5 * unit} r={7 * unit} fill={bulbs[n % bulbs.length]} opacity={0.25} />
            <Rect x={x - 1.6 * unit} y={y} width={3.2 * unit} height={3 * unit} fill="#1D4B36" /><Circle cx={x} cy={y + 5.4 * unit} r={3.7 * unit} fill={bulbs[n % bulbs.length]} />
          </React.Fragment>
        );
      })}
    </Svg>
  );
});
