import React from 'react';
import { View } from 'react-native';
import Svg, { Defs, Ellipse, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '../theme/ThemeProvider';
import { scenePalette, type Phase } from '../theme/time';
import { Backdrop } from './Backdrop';

/** The lobby is a drive-in: the code is on the big screen and everyone parks in front of it. */
export function DriveIn({ height, screenH, top, children }: { height: number; screenH: number; top: number; children: React.ReactNode }) {
  const { full, narrow, unit, phase } = useTheme();
  const width = narrow;
  const x0 = (full - narrow) / 2;
  const light: Phase = phase === 'day' ? 'dusk' : phase === 'dawn' ? 'dusk' : phase;
  const p = scenePalette('desert', light);
  const ground = top + screenH + 54 * unit;
  const lot = light === 'night' ? '#20272E' : '#363744';
  return (
    <View style={{ position: 'absolute', top: 0, left: 0, width: full, height, backgroundColor: lot }}>
      <Backdrop biome="desert" phase={light} width={full} height={Math.round(ground + 10)} />
      <View style={{ position: 'absolute', top: ground, left: 0, right: 0, bottom: 0, backgroundColor: lot }} />
      <Svg width={full} height={height} viewBox={`${-x0} 0 ${full} ${height}`} style={{ position: 'absolute' }}>
        <Path d={`M${-x0} ${ground} H${full} V${ground + 6} H${-x0} Z`} fill={p.nearShade} />
        <Path d={`M${70 * unit} ${top + screenH - 6} L${54 * unit} ${ground + 8} h${13 * unit} l${12 * unit} -${60 * unit} Z M${width - 70 * unit} ${top + screenH - 6} L${width - 54 * unit} ${ground + 8} h-${13 * unit} l-${12 * unit} -${60 * unit} Z`} fill="#6E7B8F" />
        <Path d={`M${76 * unit} ${top + screenH + 10 * unit} L${width - 76 * unit} ${ground} M${width - 76 * unit} ${top + screenH + 10 * unit} L${76 * unit} ${ground}`} stroke="#545F73" strokeWidth={4} />
        <Rect x={16} y={top} width={width - 32} height={screenH + 6} rx={12} fill="#1B2030" />
        <Rect x={16} y={top} width={width - 32} height={screenH} rx={12} fill="#3B4258" />
        <Rect x={26} y={top + 10} width={width - 52} height={screenH - 20} rx={6} fill="#FFFDF2" />
        {/* the glow the screen throws on the parking lot */}
        <Defs>
          <RadialGradient id="beam" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFF3C4" stopOpacity={0.3} />
            <Stop offset="1" stopColor="#FFF3C4" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={width / 2} cy={ground + 74 * unit} rx={width * 0.6} ry={70 * unit} fill="url(#beam)" />
      </Svg>
      <View style={{ position: 'absolute', top: top + 10, left: x0 + 26, right: x0 + 26, height: screenH - 20, alignItems: 'center', justifyContent: 'center' }}>{children}</View>
    </View>
  );
}
