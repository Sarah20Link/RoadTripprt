import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, SlideInRight, useAnimatedStyle, useDerivedValue, useReducedMotion, useSharedValue, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import type { Player } from '../state/store';
import { scenePalette, type Biome, type Phase } from '../theme/time';
import { Backdrop, propColors } from './Backdrop';
import { Conifer, Palm, RoundTree, Saguaro } from './props';
import { plateFor, Vehicle, type Mood } from './Vehicle';

/** Where the cars sit, as a share of the space between the horizon and the bottom edge. */
const CAR_AT = 0.36;
const Z_NEAR = 0.8;
const props = { plains: RoundTree, desert: Saguaro, forest: Conifer, coast: Palm } as const;

/** Depth to screen: things at depth z land at 1 / z of the way down from the horizon. */
function useDepth(run: SharedValue<number>, slot: number, slots: number, gap: number) {
  return () => {
    'worklet';
    return Z_NEAR + ((((slot + run.value) % slots) + slots) % slots) * gap;
  };
}

function Dash({ run, slot, len, color, k }: { run: SharedValue<number>; slot: number; len: number; color: string; k: number }) {
  const depth = useDepth(run, slot, 9, 0.8);
  const style = useAnimatedStyle(() => {
    const z = depth();
    const far = len / (z + 0.36);
    return { transform: [{ translateY: far }, { scaleX: k / z }, { scaleY: (len / z - far) / 100 }] };
  });
  return <Animated.View style={[{ position: 'absolute', left: -9, top: 0, width: 18, height: 100, backgroundColor: color, transformOrigin: 'top' }, style]} />;
}

function Verge({ run, slot, side, half, drop, biome, phase, k, out = 1.55 }: { run: SharedValue<number>; slot: number; side: -1 | 1; half: number; drop: number; biome: Biome; phase: Phase; k: number; out?: number }) {
  const depth = useDepth(run, slot, 4, 2.2);
  const Prop = props[biome];
  const style = useAnimatedStyle(() => {
    const z = depth();
    return { opacity: z > 8 ? (9.4 - z) / 1.4 : 1, transform: [{ translateX: (side * half * out) / z }, { translateY: drop / z }, { scale: k / z }] };
  });
  return (
    <Animated.View style={[{ position: 'absolute', left: -200, top: -400, width: 400, height: 400, transformOrigin: 'bottom' }, style]}>
      <Svg width={400} height={400} viewBox="-40 -76 80 80">
        <Prop x={0} y={0} s={1} c={propColors(scenePalette(biome, phase), phase)} />
      </Svg>
    </Animated.View>
  );
}

type SceneProps = { biome: Biome; phase: Phase; width: number; height: number; horizon: number; road?: boolean; /** Add one to surge forward. */ boost?: number; children?: React.ReactNode };

/** A wide window gets a wider view, not a road as wide as a runway. */
const laneWidth = (width: number, drop: number) => Math.min(width, drop * 1.15);

/** The road, seen from just in front of the car, so everything we pass shrinks away behind it. */
export const RoadScene = React.memo(function RoadScene({ biome, phase, width, height, horizon, road = true, boost = 0, children }: SceneProps) {
  const p = scenePalette(biome, phase);
  const still = useReducedMotion();
  const cruise = useSharedValue(0);
  const surge = useSharedValue(0);
  // One value drives every dash and tree. 36 is a whole number of laps for both.
  const run = useDerivedValue(() => cruise.value + surge.value);
  useEffect(() => {
    if (still || !road) return;
    cruise.value = 0;
    cruise.value = withRepeat(withTiming(36, { duration: 36 * 760, easing: Easing.linear }), -1);
  }, [cruise, road, still]);
  useEffect(() => {
    if (boost > 0 && !still) surge.value = withTiming(boost * 4, { duration: 1100, easing: Easing.bezier(0.22, 1, 0.36, 1) });
  }, [boost, still, surge]);
  const drop = height - horizon;
  const across = laneWidth(width, drop);
  const half = across * 1.18;
  const k = across / 390;
  const ground = Math.round(horizon + 40 * Math.max(1, Math.min(width / 400, horizon / 250)));
  const lane = half / 3;
  const angle = Math.atan(lane / drop);
  const paint = phase === 'night' ? '#C9D3D4' : p.paint;
  return (
    <View style={{ width, height, backgroundColor: p.ground, overflow: 'hidden' }}>
      <Backdrop biome={biome} phase={phase} width={width} height={ground} />
      <View style={{ position: 'absolute', top: ground - 2, left: 0, right: 0, bottom: 0, backgroundColor: p.ground }} />
      {road && (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Svg width={width} height={height} style={{ position: 'absolute' }}>
            <Path d={`M${width / 2 - 5} ${horizon} H${width / 2 + 5} L${width / 2 + half * 1.13} ${height} H${width / 2 - half * 1.13} Z`} fill={p.groundShade} />
            <Path d={`M${width / 2 - 3} ${horizon} H${width / 2 + 3} L${width / 2 + half} ${height} H${width / 2 - half} Z`} fill={p.road} />
            <Path d={`M${width / 2 - 2.6} ${horizon} L${width / 2 - half * 0.965} ${height} H${width / 2 - half * 0.925} Z M${width / 2 + 2.6} ${horizon} L${width / 2 + half * 0.965} ${height} H${width / 2 + half * 0.925} Z`} fill={paint} />
          </Svg>
          <View style={{ position: 'absolute', left: width / 2, top: horizon }}>
            {([-1, 1] as const).map((side) => (
              <View key={side} style={{ position: 'absolute', width: 0, height: 0, transform: [{ rotate: `${-side * angle}rad` }] }}>
                {Array.from({ length: 9 }, (_, i) => <Dash key={i} run={run} slot={i} len={drop / Math.cos(angle)} color={paint} k={k} />)}
              </View>
            ))}
            {([-1, 1] as const).flatMap((side) => [3, 2, 1, 0].map((i) => <Verge key={`${side}${i}`} run={run} slot={i + (side === 1 ? 0.5 : 0)} side={side} half={half} drop={drop} biome={biome} phase={phase} k={k} />))}
            {width > across * 1.15 && ([-1, 1] as const).flatMap((side) => [3, 2, 1, 0].map((i) => <Verge key={`far${side}${i}`} run={run} slot={i + (side === 1 ? 0.2 : 0.7)} side={side} half={half} drop={drop} biome={biome} phase={phase} k={k * 1.15} out={3.1} />))}
          </View>
        </View>
      )}
      {children}
    </View>
  );
});

export type Pose = 'front' | 'road' | 'ahead';

/** One to three cars abreast. Front is the close-up used when the phone changes hands. */
export function Convoy({ players, moods, width, height, horizon, unit, pose = 'road', steer }: { players: Player[]; moods?: Record<string, Mood>; width: number; height: number; horizon: number; unit: number; pose?: Pose; steer?: SharedValue<number> }) {
  const still = useReducedMotion();
  const size = 250 * unit;
  const shown = players.slice(0, 3);
  const at = (share: number) => horizon + (height - horizon) * share;
  const spot = { front: { y: at(0.62), s: 1 }, road: { y: at(CAR_AT), s: shown.length > 1 ? 0.4 : 0.48 }, ahead: shown.length > 1 ? { y: at(0.235), s: 0.31 } : { y: at(0.19), s: 0.38 } }[pose];
  const bob = useSharedValue(0);
  useEffect(() => {
    if (!still) bob.value = withRepeat(withTiming(1, { duration: 260, easing: Easing.inOut(Easing.quad) }), -1, true);
  }, [bob, still]);
  const { y, s } = spot;
  const drive = useAnimatedStyle(() => {
    const how = { duration: 460, easing: Easing.bezier(0.22, 1, 0.36, 1) };
    return { transform: [{ translateY: withTiming(y, how) }, { scale: withTiming(s, how) }] };
  }, [y, s]);
  const sway = useAnimatedStyle(() => {
    const x = steer ? Math.max(-150, Math.min(150, steer.value)) : 0;
    return { transform: [{ translateX: x * 1.1 }, { translateY: -bob.value * 3 }, { rotate: `${x * 0.035}deg` }] };
  });
  const spread = (laneWidth(width, height - horizon) * (pose === 'ahead' ? 0.21 : 0.29)) / s;
  return (
    <Animated.View key={shown.map((p) => p.id).join()} entering={SlideInRight.duration(420).easing(Easing.bezier(0.22, 1, 0.36, 1))} pointerEvents="none" style={{ position: 'absolute', left: 0, top: -size * 0.96, width, height: size }}>
      <Animated.View style={[{ width, height: size, transformOrigin: 'bottom' }, drive]}>
        <Animated.View style={sway}>
          {shown.map((p, i) => (
            <View key={p.id} style={{ position: 'absolute', left: width / 2 - size / 2 + (i - (shown.length - 1) / 2) * spread }}>
              <Vehicle ride={p.ride} paint={p.paint} top={p.top} size={size} plate={plateFor(p.name)} mood={moods?.[p.id] ?? 'idle'} alive />
            </View>
          ))}
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}
