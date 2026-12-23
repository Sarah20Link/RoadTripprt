import React from 'react';
import { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';

/**
 * Roadside props. Each one is drawn standing on (0, 0) so it can be planted anywhere with a
 * position and a scale. Light comes from the left, so the right side of everything is in shade.
 */
export type PropColors = { tree: string; treeShade: string; near: string; nearShade: string; ground: string; groundShade: string; night: boolean };
type P = { x: number; y: number; s?: number; c: PropColors };

const Plant = ({ x, y, s = 1, children }: { x: number; y: number; s?: number; children: React.ReactNode }) => (
  <G transform={`translate(${x} ${y}) scale(${s})`}>{children}</G>
);
const Shade = ({ w, x = 0 }: { w: number; x?: number }) => <Ellipse cx={x + w * 0.18} cy={0} rx={w} ry={w * 0.2} fill="#000" opacity={0.16} />;

export const Conifer = ({ x, y, s, c }: P) => (
  <Plant x={x} y={y} s={s}>
    <Shade w={14} />
    <Rect x={-2.5} y={-10} width={5} height={10} fill="#6B4A2F" />
    <Path d="M0 -58 L10 -40 H6 L14 -25 H9 L18 -8 Q0 -2 -18 -8 L-9 -25 H-14 L-6 -40 H-10 Z" fill={c.tree} />
    <Path d="M0 -58 L10 -40 H6 L14 -25 H9 L18 -8 Q10 -5 2 -5 Q6 -30 0 -58 Z" fill={c.treeShade} />
  </Plant>
);

export const RoundTree = ({ x, y, s, c }: P) => (
  <Plant x={x} y={y} s={s}>
    <Shade w={17} />
    <Path d="M-3 0 L-2 -20 H2 L3 0 Z" fill="#6B4A2F" />
    <Path d="M-20 -26 Q-24 -40 -11 -43 Q-7 -56 5 -51 Q18 -54 19 -40 Q27 -30 17 -22 Q10 -13 -2 -17 Q-16 -13 -20 -26 Z" fill={c.tree} />
    <Path d="M5 -51 Q18 -54 19 -40 Q27 -30 17 -22 Q10 -13 -2 -17 Q14 -22 12 -34 Q11 -44 5 -51 Z" fill={c.treeShade} />
  </Plant>
);

export const Saguaro = ({ x, y, s, c }: P) => (
  <Plant x={x} y={y} s={s}>
    <Shade w={13} />
    <Path d="M-6 0 V-48 Q-6 -55 0 -55 Q6 -55 6 -48 V0 Z" fill={c.tree} />
    <Path d="M-6 -18 H-11 Q-18 -18 -18 -26 V-34 Q-18 -38 -14.500 -38 Q-11 -38 -11 -34 V-27 Q-11 -25 -9 -25 H-6 Z" fill={c.tree} />
    <Path d="M6 -26 H10 Q12 -26 12 -28 V-39 Q12 -43 15.500 -43 Q19 -43 19 -39 V-27 Q19 -19 11 -19 H6 Z" fill={c.treeShade} />
    <Path d="M1.500 -55 Q6 -54 6 -48 V0 H1.500 Z" fill={c.treeShade} />
    <Path d="M-2.500 -46 V-6" stroke={c.treeShade} strokeWidth={1.2} strokeLinecap="round" />
  </Plant>
);

export const Palm = ({ x, y, s, c }: P) => (
  <Plant x={x} y={y} s={s}>
    <Shade w={12} />
    <Path d="M-3 0 Q0 -28 7 -50 L11 -49 Q5 -26 4 0 Z" fill="#A97B4C" />
    <Path d="M4 0 Q5 -26 11 -49 L9 -49.500 Q3 -26 1 0 Z" fill="#7F5932" />
    <Path d="M9 -50 Q-6 -62 -17 -48 Q-4 -54 9 -50 Z M9 -50 Q-2 -48 -8 -34 Q2 -44 9 -50 Z M9 -50 Q4 -68 -7 -68 Q4 -62 9 -50 Z" fill={c.tree} />
    <Path d="M9 -50 Q22 -64 35 -52 Q22 -55 9 -50 Z M9 -50 Q22 -48 28 -34 Q17 -44 9 -50 Z M9 -50 Q13 -68 25 -69 Q14 -62 9 -50 Z" fill={c.treeShade} />
    <Circle cx={8} cy={-47} r={2.2} fill="#7F5932" />
    <Circle cx={12} cy={-47} r={2.2} fill="#6B4A2F" />
  </Plant>
);

export const Rock = ({ x, y, s, c }: P) => (
  <Plant x={x} y={y} s={s}>
    <Shade w={15} />
    <Path d="M-14 0 L-11 -10 L-2 -16 L8 -13 L15 0 Z" fill={c.near} />
    <Path d="M-2 -16 L8 -13 L15 0 H4 Z" fill={c.nearShade} />
  </Plant>
);

export const Bush = ({ x, y, s, c }: P) => (
  <Plant x={x} y={y} s={s}>
    <Shade w={13} />
    <Path d="M-15 0 Q-18 -10 -8 -11 Q-4 -19 4 -14 Q14 -16 14 -6 Q17 -2 14 0 Z" fill={c.tree} />
    <Path d="M4 -14 Q14 -16 14 -6 Q17 -2 14 0 H2 Q8 -6 4 -14 Z" fill={c.treeShade} />
  </Plant>
);

export const Barn = ({ x, y, s, c }: P) => (
  <Plant x={x} y={y} s={s}>
    <Shade w={34} x={4} />
    <Rect x={26} y={-46} width={13} height={46} rx={1} fill="#D5DBDC" />
    <Rect x={33} y={-46} width={6} height={46} fill="#A9B4B8" />
    <Path d="M25 -46 Q32.500 -56 40 -46 Z" fill="#8C989D" />
    <Path d="M-24 0 V-24 L-15 -38 L0 -45 L15 -38 L24 -24 V0 Z" fill="#C93B2E" />
    <Path d="M0 -45 L15 -38 L24 -24 V0 H10 V-26 Z" fill="#9F2A20" />
    <Path d="M-26 -23 L-16 -39 L0 -46.500 L16 -39 L26 -23" stroke="#FFF7E8" strokeWidth={2.4} fill="none" strokeLinejoin="round" />
    <Rect x={-9} y={-19} width={18} height={19} fill="#FFF7E8" />
    <Rect x={-7.500} y={-17.500} width={15} height={17.500} fill="#9F2A20" />
    <Path d="M-7.500 -17.500 L7.500 0 M7.500 -17.500 L-7.500 0" stroke="#FFF7E8" strokeWidth={1.6} />
    <Rect x={-4} y={-35} width={8} height={8} rx={4} fill={c.night ? '#FFD87A' : '#5A1711'} />
  </Plant>
);

export const Windpump = ({ x, y, s }: P) => (
  <Plant x={x} y={y} s={s}>
    <Shade w={9} />
    <Path d="M-8 0 L-1.500 -48 M8 0 L1.500 -48 M-6.500 -12 H6.500 M-5 -24 H5 M-6.500 -12 L5 -24 M6.500 -12 L-5 -24" stroke="#7A6652" strokeWidth={1.6} />
    <Path d="M2 -52 L18 -57 V-47 Z" fill="#C93B2E" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
      <Path key={a} d="M-1.600 -4 L-3.600 -15 H3.600 L1.600 -4 Z" fill="#E9EEF0" transform={`translate(0 -52) rotate(${a})`} />
    ))}
    <Circle cx={0} cy={-52} r={2.6} fill="#7A6652" />
  </Plant>
);

export const Lighthouse = ({ x, y, s, c }: P) => (
  <Plant x={x} y={y} s={s}>
    <Shade w={14} />
    <Path d="M-9 0 L-5.500 -48 H5.500 L9 0 Z" fill="#FFFFFF" />
    <Path d="M-8 -14 L-7.100 -26 H7.100 L8 -14 Z M-6.200 -38 L-5.500 -48 H5.500 L6.200 -38 Z" fill="#D8352A" />
    <Path d="M1.500 -48 H5.500 L9 0 H2.500 Z" fill="#000" opacity={0.16} />
    <Rect x={-7.500} y={-51} width={15} height={3} fill="#2A3338" />
    <Rect x={-4.500} y={-59} width={9} height={8} fill={c.night ? '#FFE79A' : '#BFE6F2'} />
    <Path d="M-6 -59 Q0 -67 6 -59 Z" fill="#D8352A" />
    {c.night && <Path d="M0 -55 L-72 -72 V-40 Z" fill="#FFE79A" opacity={0.18} />}
  </Plant>
);

export const Tent = ({ x, y, s, c }: P) => (
  <Plant x={x} y={y} s={s}>
    <Shade w={24} />
    <Path d="M-22 0 L-2 -28 L6 0 Z" fill="#FFB53B" />
    <Path d="M-2 -28 L22 -3 L6 0 Z" fill="#D98A12" />
    <Path d="M-13 0 L-3 -18 L1 0 Z" fill={c.night ? '#FFF0B8' : '#7B4A08'} />
    <Path d="M-2 -28 L-3 -32" stroke="#6B4A2F" strokeWidth={1.6} />
  </Plant>
);

export const Pole = ({ x, y, s }: P) => (
  <Plant x={x} y={y} s={s}>
    <Shade w={7} />
    <Path d="M0 0 V-62 M-13 -54 H13 M-9 -46 H9" stroke="#6B4A2F" strokeWidth={3} />
    <Path d="M-11 -57 V-54 M11 -57 V-54 M-7 -49 V-46 M7 -49 V-46" stroke="#DDE4E4" strokeWidth={2} />
  </Plant>
);

export const Cloud = ({ x, y, s = 1, fill, opacity = 1 }: { x: number; y: number; s?: number; fill: string; opacity?: number }) => (
  <G transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
    <Path d="M-44 0 Q-52 -14 -34 -17 Q-30 -34 -11 -29 Q2 -42 18 -28 Q34 -32 36 -17 Q50 -15 45 0 Z" fill={fill} />
  </G>
);

export const Cow = ({ x, y, s }: P) => (
  <Plant x={x} y={y} s={s}>
    <Shade w={16} />
    <Path d="M-13 0 V-9 M-8 0 V-9 M8 0 V-9 M12 0 V-9" stroke="#2A2F31" strokeWidth={2.6} />
    <Rect x={-16} y={-21} width={31} height={14} rx={6} fill="#FFFFFF" />
    <Path d="M-8 -21 Q-2 -21 -1 -16 Q-4 -11 -9 -13 Q-12 -17 -8 -21 Z M6 -9 Q3 -14 8 -16 Q14 -15 14 -10 Q10 -7 6 -9 Z" fill="#2A2F31" />
    <Path d="M-16 -22 Q-24 -24 -25 -17 Q-24 -12 -18 -13 L-13 -17 Z" fill="#FFFFFF" />
    <Path d="M-25 -17 Q-24 -12 -20 -13 L-21 -18 Z" fill="#F2A7A7" />
    <Path d="M-15 -22 L-13 -25" stroke="#2A2F31" strokeWidth={2} strokeLinecap="round" />
    <Path d="M15 -18 Q19 -15 17 -8" stroke="#2A2F31" strokeWidth={1.6} fill="none" />
  </Plant>
);

export const Fence = ({ x, y, s, w = 60 }: P & { w?: number }) => (
  <Plant x={x} y={y} s={s}>
    <Line x1={0} x2={w} y1={-9} y2={-9} stroke="#FFF7E8" strokeWidth={2} />
    <Line x1={0} x2={w} y1={-4} y2={-4} stroke="#FFF7E8" strokeWidth={2} />
    {Array.from({ length: Math.floor(w / 15) + 1 }, (_, i) => (
      <Line key={i} x1={i * 15} x2={i * 15} y1={0} y2={-13} stroke="#E3D8C0" strokeWidth={2.6} />
    ))}
  </Plant>
);
