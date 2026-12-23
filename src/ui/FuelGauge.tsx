import React from 'react';
import Svg, { Circle, G, Path, Text as T } from 'react-native-svg';
import { TANK } from '../state/store';

/** Free rounds are fuel. Five in a full tank. */
export function FuelGauge({ left, size = 64, face: faceColor = '#FFFFFF' }: { left: number; size?: number; face?: string }) {
  const f = left === Infinity ? 1 : Math.min(1, left / TANK);
  const a = Math.PI * (1.12 - f * 1.24) ;
  const nx = 50 + Math.cos(a) * 31;
  const ny = 54 - Math.sin(a) * 31;
  const arc = (from: number, to: number) => {
    const p = (t: number) => {
      const ang = Math.PI * (1.12 - t * 1.24);
      return `${50 + Math.cos(ang) * 38} ${54 - Math.sin(ang) * 38}`;
    };
    return `M${p(from)} A38 38 0 0 1 ${p(to)}`;
  };
  return (
    <Svg width={size} height={size * 0.78} viewBox="4 8 92 72">
      <Path d={arc(0, 1)} stroke="#D8DDD9" strokeWidth={9} strokeLinecap="round" fill="none" />
      <Path d={arc(0, 0.16)} stroke="#D8352A" strokeWidth={9} strokeLinecap="round" fill="none" />
      {f > 0 && left !== Infinity && <Path d={arc(0, f)} stroke={f <= 0.2 ? '#D8352A' : '#13895F'} strokeWidth={9} strokeLinecap="round" fill="none" />}
      {left === Infinity && <Path d={arc(0, 1)} stroke="#13895F" strokeWidth={9} strokeLinecap="round" fill="none" />}
      <G>
        <Path d={`M50 54 L${nx} ${ny}`} stroke="#1A1F1D" strokeWidth={5} strokeLinecap="round" />
        <Circle cx={50} cy={54} r={7} fill="#1A1F1D" />
        <Circle cx={50} cy={54} r={2.6} fill={faceColor} />
      </G>
      <T x={17} y={79} fontSize={14} fontFamily="Overpass_900Black" fill="#D8352A" textAnchor="middle">E</T>
      <T x={83} y={79} fontSize={14} fontFamily="Overpass_900Black" fill="#1A1F1D" textAnchor="middle">F</T>
    </Svg>
  );
}
