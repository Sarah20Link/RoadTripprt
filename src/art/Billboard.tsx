import React from 'react';
import Svg, { Circle, G, Path, Rect, Text as T } from 'react-native-svg';

/**
 * Where a real ad will sit. Ads live on roadside billboards, so they belong to the scene,
 * and the word "Ad" stays on the frame because the ad networks require it.
 */
export function Billboard({ width = 220 }: { width?: number }) {
  return (
    <Svg width={width} height={width * 0.64} viewBox="0 0 220 140">
      <Path d="M52 88 V138 M168 88 V138" stroke="#5A4A3A" strokeWidth={9} />
      <Path d="M56 88 V138 M172 88 V138" stroke="#453627" strokeWidth={3} />
      <Rect x={4} y={92} width={212} height={5} rx={2} fill="#8B9694" />
      <Rect x={0} y={4} width={220} height={90} rx={6} fill="#2F3A3A" />
      <Rect x={6} y={10} width={208} height={78} rx={3} fill="#FFFDF4" />
      <Path d="M6 66 Q50 48 96 62 T214 54 V85 Q214 88 211 88 H9 Q6 88 6 85 Z" fill="#FFD75E" />
      <Circle cx={182} cy={32} r={14} fill="#F4799B" />
      <G>
        <T x={18} y={39} fontSize={20} fontFamily="Overpass_900Black" fill="#1A1F1D">Your ad here</T>
        <T x={18} y={56} fontSize={11} fontFamily="Overpass_600SemiBold" fill="#4E5753">Sample space for ad networks</T>
      </G>
      <Rect x={188} y={72} width={22} height={12} rx={3} fill="#1A1F1D" />
      <T x={199} y={81.400} fontSize={8.500} fontFamily="Overpass_800ExtraBold" fill="#FFF" textAnchor="middle">Ad</T>
      <Path d="M36 0 V8 M88 0 V8 M140 0 V8 M190 0 V8" stroke="#8B9694" strokeWidth={3} />
      <Path d="M28 0 H44 M80 0 H96 M132 0 H148 M182 0 H198" stroke="#5F6B69" strokeWidth={5} strokeLinecap="round" />
    </Svg>
  );
}
