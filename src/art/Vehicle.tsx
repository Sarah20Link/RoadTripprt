import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { paintById, type PaintId } from '../theme/colors';
import { Topper, type TopperId } from './Topper';

/**
 * Every player is a vehicle seen head-on, because a car's front already looks like a face:
 * headlights are eyes, the grille is a mouth, the mirrors are ears.
 */
export const rides = [
  { id: 'camper', name: 'Camper' },
  { id: 'bug', name: 'Hatchback' },
  { id: 'pickup', name: 'Pickup' },
  { id: 'bus', name: 'School bus' },
  { id: 'rig', name: 'Big rig' },
  { id: 'scooter', name: 'Scooter' },
  { id: 'cone', name: 'Ice cream' },
  { id: 'racer', name: 'Roadster' },
] as const;

export type RideId = (typeof rides)[number]['id'];
export type Mood = 'idle' | 'happy' | 'sad' | 'wow' | 'blink' | 'sleepy';

const INK = '#20262A';
const GLASS = '#BFE6F2';
const GLASS_SHADE = '#8CC7DB';
const CHROME = '#E9EEF0';
const CHROME_DARK = '#A9B4B9';

type Tone = { base: string; dark: string; light: string };

/** A slice off the top of a circle: tilt in degrees, open from 0 (half shut) to 1 (wide open). */
function lid(x: number, y: number, r: number, tilt: number, open: number) {
  const spread = Math.acos(open);
  const top = -Math.PI / 2 + (tilt * Math.PI) / 180;
  const p = (a: number) => `${(x + r * Math.cos(a)).toFixed(2)} ${(y + r * Math.sin(a)).toFixed(2)}`;
  return `M${p(top - spread)} A${r} ${r} 0 0 1 ${p(top + spread)} Z`;
}

function Eye({ x, y, r, mood, side }: { x: number; y: number; r: number; mood: Mood; side: -1 | 1 }) {
  if (mood === 'happy') {
    return (
      <G>
        <Circle cx={x} cy={y} r={r + 2.5} fill={CHROME} />
        <Circle cx={x} cy={y} r={r} fill="#FFF7D6" />
        <Path d={`M${x - r * 0.62} ${y + r * 0.24} Q${x} ${y - r * 0.86} ${x + r * 0.62} ${y + r * 0.24}`} stroke={INK} strokeWidth={r * 0.36} strokeLinecap="round" fill="none" />
      </G>
    );
  }
  const closed = mood === 'blink';
  const pr = mood === 'wow' ? r * 0.44 : r * 0.58;
  return (
    <G>
      <Circle cx={x} cy={y} r={r + 2.5} fill={CHROME} />
      <Path d={`M${x - r - 2.5} ${y} A${r + 2.5} ${r + 2.5} 0 0 0 ${x + r + 2.5} ${y}`} fill={CHROME_DARK} />
      <Circle cx={x} cy={y} r={r} fill={closed ? CHROME_DARK : '#FFFFFF'} />
      {closed ? (
        <Line x1={x - r * 0.7} x2={x + r * 0.7} y1={y + 1} y2={y + 1} stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
      ) : (
        <G>
          <Circle cx={x - side * r * 0.16} cy={y + r * 0.08} r={pr} fill={INK} />
          <Circle cx={x - side * r * 0.16 - pr * 0.34} cy={y - pr * 0.32} r={pr * 0.34} fill="#FFFFFF" />
          {mood === 'sad' && <Path d={lid(x, y, r + 0.4, side * 24, 0.34)} fill={CHROME_DARK} />}
          {mood === 'sleepy' && <Path d={lid(x, y, r + 0.4, 0, 0.02)} fill={CHROME_DARK} />}
        </G>
      )}
    </G>
  );
}

function Mouth({ x, y, w, mood, color = INK }: { x: number; y: number; w: number; mood: Mood; color?: string }) {
  const h = w * 0.34;
  if (mood === 'happy') {
    return (
      <G>
        <Path d={`M${x - w / 2} ${y - 1} H${x + w / 2} Q${x + w / 2 - 1} ${y + h * 1.7} ${x} ${y + h * 1.7} Q${x - w / 2 + 1} ${y + h * 1.7} ${x - w / 2} ${y - 1} Z`} fill={color} strokeLinejoin="round" stroke={color} strokeWidth={2} />
        <Path d={`M${x - w * 0.24} ${y + h * 1.42} Q${x} ${y + h * 0.5} ${x + w * 0.24} ${y + h * 1.42} Q${x} ${y + h * 1.9} ${x - w * 0.24} ${y + h * 1.42} Z`} fill="#F0685A" />
        <Rect x={x - w * 0.4} y={y - 0.6} width={w * 0.8} height={h * 0.38} rx={1.4} fill="#FFFFFF" />
      </G>
    );
  }
  if (mood === 'wow') return <Ellipse cx={x} cy={y + h * 0.7} rx={w * 0.16} ry={h * 0.72} fill={color} />;
  const d =
    mood === 'sad'
      ? `M${x - w * 0.36} ${y + h} Q${x} ${y - h * 0.3} ${x + w * 0.36} ${y + h}`
      : mood === 'sleepy'
        ? `M${x - w * 0.28} ${y + h * 0.5} H${x + w * 0.28}`
        : `M${x - w * 0.42} ${y} Q${x} ${y + h * 1.7} ${x + w * 0.42} ${y}`;
  return <Path d={d} stroke={color} strokeWidth={3.4} strokeLinecap="round" fill="none" />;
}

function Plate({ x, y, text, w = 30 }: { x: number; y: number; text?: string; w?: number }) {
  return (
    <G>
      <Rect x={x - w / 2} y={y} width={w} height={12.5} rx={2.4} fill="#FFFFFF" stroke="#C5CDD0" strokeWidth={0.9} />
      <SvgText x={x} y={y + 9.6} fontSize={9.4} fontFamily="Overpass_900Black" fill="#17456F" textAnchor="middle" letterSpacing={0.4}>
        {(text ?? 'GO').toUpperCase().slice(0, 4)}
      </SvgText>
    </G>
  );
}

const Tires = ({ l, r, y = 86, w = 15, h = 20 }: { l: number; r: number; y?: number; w?: number; h?: number }) => (
  <G>
    <Rect x={l} y={y} width={w} height={h} rx={4} fill="#23282B" />
    <Rect x={r - w} y={y} width={w} height={h} rx={4} fill="#23282B" />
    <Rect x={l + 3} y={y + h - 6} width={w - 6} height={2} rx={1} fill="#4A5257" />
    <Rect x={r - w + 3} y={y + h - 6} width={w - 6} height={2} rx={1} fill="#4A5257" />
  </G>
);

const Mirrors = ({ l, r, y, c }: { l: number; r: number; y: number; c: Tone }) => (
  <G>
    <Path d={`M${l + 6} ${y + 6} L${l} ${y + 3}`} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
    <Path d={`M${r - 6} ${y + 6} L${r} ${y + 3}`} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
    <Rect x={l - 7} y={y - 5} width={9} height={13} rx={4} fill={c.dark} />
    <Rect x={r - 2} y={y - 5} width={9} height={13} rx={4} fill={c.dark} />
    <Rect x={l - 7} y={y - 5} width={9} height={9} rx={4} fill={c.base} />
    <Rect x={r - 2} y={y - 5} width={9} height={9} rx={4} fill={c.base} />
  </G>
);

type BodyProps = { c: Tone; mood: Mood; plate?: string; /** Something else is tied to the roof. */ topped?: boolean };

const Camper = ({ c, mood, plate, topped }: BodyProps) => (
  <G>
    <Tires l={24} r={96} />
    {/* surfboards and a bag on the rack */}
    <Rect x={30} y={8} width={60} height={3} rx={1.5} fill={INK} />
    {!topped && <Path d="M28 7 Q28 1.5 36 1.5 H78 Q92 1.5 94 5 Q92 8.5 78 8.5 H36 Q28 8.5 28 7 Z" fill="#FFD75E" />}
    {!topped && <Path d="M30 5 H92" stroke="#E8462F" strokeWidth={1.6} />}
    <Path d="M20 40 Q20 12 44 12 H76 Q100 12 100 40 V84 Q100 92 92 92 H28 Q20 92 20 84 Z" fill={c.base} />
    <Path d="M20 40 Q20 12 44 12 H76 Q100 12 100 40 V46 Q80 53 60 53 Q40 53 20 46 Z" fill="#FFFBF0" />
    <Path d="M20 78 H100 V84 Q100 92 92 92 H28 Q20 92 20 84 Z" fill={c.dark} />
    <Path d="M20 45.5 Q40 52.5 60 52.5 Q80 52.5 100 45.5" stroke={c.dark} strokeWidth={1.6} fill="none" opacity={0.5} />
    <Path d="M27 38 Q27 19 43 19 H57.5 V43 Q41 43 27 38.6 Z" fill={GLASS} />
    <Path d="M93 38 Q93 19 77 19 H62.5 V43 Q79 43 93 38.6 Z" fill={GLASS} />
    <Path d="M34 38 L45 19.4 H51 L39 40 Z" fill="#FFFFFF" opacity={0.65} />
    <Path d="M81 41.6 L88 24 Q92 29 92.6 38.6 Z" fill={GLASS_SHADE} />
    <Mirrors l={18} r={102} y={34} c={c} />
    <Eye x={37} y={64} r={8.6} mood={mood} side={-1} />
    <Eye x={83} y={64} r={8.6} mood={mood} side={1} />
    <Mouth x={60} y={66} w={22} mood={mood} />
    <Rect x={18} y={82} width={84} height={8} rx={4} fill={CHROME} />
    <Rect x={18} y={86.5} width={84} height={3.5} rx={1.75} fill={CHROME_DARK} />
    <Plate x={60} y={81} text={plate} />
  </G>
);

const Bug = ({ c, mood, plate }: BodyProps) => (
  <G>
    <Tires l={20} r={100} y={84} />
    <Path d="M32 52 Q34 20 60 20 Q86 20 88 52 Z" fill={c.base} />
    <Path d="M38 50 Q40 27 60 27 Q80 27 82 50 Z" fill={GLASS} />
    <Path d="M46 49 L56 27.4 H64 L53 49 Z" fill="#FFFFFF" opacity={0.6} />
    <Path d="M73 49 L78 36 Q81 42 82 50 Z" fill={GLASS_SHADE} />
    <Mirrors l={30} r={90} y={46} c={c} />
    <Path d="M14 74 Q14 48 40 47 H80 Q106 48 106 74 V82 Q106 92 96 92 H24 Q14 92 14 82 Z" fill={c.base} />
    <Path d="M38 47 Q42 66 40 78 H80 Q78 66 82 47 Z" fill={c.light} opacity={0.45} />
    <Path d="M14 80 H106 V82 Q106 92 96 92 H24 Q14 92 14 82 Z" fill={c.dark} />
    <Eye x={31} y={65} r={10.4} mood={mood} side={-1} />
    <Eye x={89} y={65} r={10.4} mood={mood} side={1} />
    <Mouth x={60} y={65} w={25} mood={mood} />
    <Rect x={16} y={84} width={88} height={6} rx={3} fill={CHROME} />
    <Plate x={60} y={80.5} text={plate} />
  </G>
);

const Pickup = ({ c, mood, plate }: BodyProps) => (
  <G>
    <Tires l={14} r={106} y={84} w={17} h={22} />
    <Path d="M32 48 L37 21 Q38 16 44 16 H76 Q82 16 83 21 L88 48 Z" fill={c.base} />
    <Path d="M38 46 L42 25 Q42.6 22 46 22 H74 Q77.4 22 78 25 L82 46 Z" fill={GLASS} />
    <Path d="M46 46 L54 22 H61 L53 46 Z" fill="#FFFFFF" opacity={0.6} />
    <Path d="M74 46 L78 27 L82 46 Z" fill={GLASS_SHADE} />
    <Mirrors l={29} r={91} y={38} c={c} />
    <Path d="M12 56 Q12 46 22 46 H98 Q108 46 108 56 V84 Q108 92 100 92 H20 Q12 92 12 84 Z" fill={c.base} />
    <Path d="M12 56 Q12 46 22 46 H98 Q108 46 108 56 V58 H12 Z" fill={c.light} opacity={0.6} />
    <Path d="M12 80 H108 V84 Q108 92 100 92 H20 Q12 92 12 84 Z" fill={c.dark} />
    <Rect x={40} y={56} width={40} height={24} rx={6} fill={INK} />
    <Rect x={42} y={58} width={36} height={20} rx={4.5} fill={CHROME} />
    <Mouth x={60} y={63} w={24} mood={mood} />
    <Eye x={27} y={66} r={8.8} mood={mood} side={-1} />
    <Eye x={93} y={66} r={8.8} mood={mood} side={1} />
    <Rect x={9} y={82} width={102} height={9} rx={4} fill={CHROME} />
    <Rect x={9} y={87} width={102} height={4} rx={2} fill={CHROME_DARK} />
    <Plate x={60} y={81} text={plate} />
  </G>
);

const Bus = ({ c, mood, plate }: BodyProps) => (
  <G>
    <Tires l={22} r={98} y={86} />
    <Path d="M20 20 Q20 6 34 6 H86 Q100 6 100 20 V84 Q100 92 92 92 H28 Q20 92 20 84 Z" fill={c.base} />
    <Path d="M24 10.500 Q28 6 34 6 H86 Q92 6 96 10.500 Q99 14 99.600 19.500 H20.400 Q21 14 24 10.500 Z" fill={c.dark} opacity={0.35} />
    <Circle cx={29} cy={14} r={3.6} fill={mood === 'sad' ? '#FF5A48' : '#C22B20'} />
    <Circle cx={38.6} cy={14} r={3.6} fill={mood === 'happy' ? '#FFE27A' : '#E59A00'} />
    <Circle cx={91} cy={14} r={3.6} fill={mood === 'sad' ? '#FF5A48' : '#C22B20'} />
    <Circle cx={81.4} cy={14} r={3.6} fill={mood === 'happy' ? '#FFE27A' : '#E59A00'} />
    <Rect x={45} y={10} width={30} height={8} rx={2} fill={INK} />
    <SvgText x={60} y={16.4} fontSize={6.4} fontFamily="Overpass_900Black" fill="#FFD75E" textAnchor="middle">PLAY</SvgText>
    <Path d="M27 23 H93 V46 Q93 48 91 48 H29 Q27 48 27 46 Z" fill={INK} />
    <Path d="M29 25 H59 V46 H31 Q29 46 29 44 Z" fill={GLASS} />
    <Path d="M61 25 H91 V44 Q91 46 89 46 H61 Z" fill={GLASS} />
    <Path d="M36 46 L45 25 H52 L43 46 Z" fill="#FFFFFF" opacity={0.6} />
    <Path d="M80 46 L88 25 H91 V46 Z" fill={GLASS_SHADE} />
    <Mirrors l={18} r={102} y={30} c={c} />
    <Rect x={20} y={51} width={80} height={2.6} fill={INK} />
    <Eye x={34} y={67} r={8.4} mood={mood} side={-1} />
    <Eye x={86} y={67} r={8.4} mood={mood} side={1} />
    <Mouth x={60} y={66} w={24} mood={mood} />
    <Rect x={17} y={82} width={86} height={9} rx={3} fill={INK} />
    <Plate x={60} y={80.5} text={plate} />
  </G>
);

const Rig = ({ c, mood, plate }: BodyProps) => (
  <G>
    <Tires l={16} r={104} y={84} w={18} h={22} />
    <Rect x={13} y={4} width={7} height={62} rx={3.5} fill={CHROME} />
    <Rect x={100} y={4} width={7} height={62} rx={3.5} fill={CHROME} />
    <Rect x={17} y={4} width={3} height={62} rx={1.5} fill={CHROME_DARK} />
    <Rect x={104} y={4} width={3} height={62} rx={1.5} fill={CHROME_DARK} />
    <Path d="M26 50 V16 Q26 4 38 4 H82 Q94 4 94 16 V50 Z" fill={c.base} />
    <Path d="M32 18 Q32 9 40 9 H80 Q88 9 88 18 V19 H32 Z" fill={c.dark} />
    <Circle cx={44} cy={14} r={2.2} fill="#FFC62B" />
    <Circle cx={60} cy={14} r={2.2} fill="#FFC62B" />
    <Circle cx={76} cy={14} r={2.2} fill="#FFC62B" />
    <Path d="M32 22 H88 V42 Q74 46 60 46 Q46 46 32 42 Z" fill={GLASS} />
    <Path d="M39 43.6 L48 22 H55 L46 45 Z" fill="#FFFFFF" opacity={0.6} />
    <Path d="M80 44 L87 22 H88 V42 Z" fill={GLASS_SHADE} />
    <Mirrors l={12} r={108} y={26} c={c} />
    <Path d="M18 58 Q18 48 28 48 H92 Q102 48 102 58 V88 H18 Z" fill={c.base} />
    <Path d="M18 58 Q18 48 28 48 H92 Q102 48 102 58 V60 H18 Z" fill={c.light} opacity={0.55} />
    <Rect x={41} y={50} width={38} height={33} rx={7} fill={CHROME_DARK} />
    <Rect x={43} y={52} width={34} height={29} rx={5.5} fill={CHROME} />
    <Path d="M49 52 V58 M55 52 V58 M60 52 V58 M65 52 V58 M71 52 V58" stroke={CHROME_DARK} strokeWidth={2} />
    <Mouth x={60} y={64} w={23} mood={mood} />
    <Eye x={29} y={70} r={7.6} mood={mood} side={-1} />
    <Eye x={91} y={70} r={7.6} mood={mood} side={1} />
    <Rect x={12} y={83} width={96} height={11} rx={4} fill={CHROME} />
    <Rect x={12} y={89.5} width={96} height={4.5} rx={2.2} fill={CHROME_DARK} />
    <Plate x={60} y={82.4} text={plate} />
  </G>
);

const Scooter = ({ c, mood, plate }: BodyProps) => (
  <G>
    <Rect x={51} y={78} width={18} height={28} rx={8} fill="#23282B" />
    <Rect x={57} y={82} width={6} height={22} rx={3} fill="#4A5257" />
    <Path d="M27 34 Q42 30 60 31 Q78 30 93 34" stroke={INK} strokeWidth={5} strokeLinecap="round" fill="none" />
    <Path d="M20 33 Q27 31 33 33" stroke={INK} strokeWidth={8} strokeLinecap="round" fill="none" />
    <Path d="M100 33 Q93 31 87 33" stroke={INK} strokeWidth={8} strokeLinecap="round" fill="none" />
    <Path d="M36 31 L29 15" stroke={CHROME_DARK} strokeWidth={2.6} />
    <Path d="M84 31 L91 15" stroke={CHROME_DARK} strokeWidth={2.6} />
    <Circle cx={27} cy={12} r={8} fill={c.dark} />
    <Circle cx={93} cy={12} r={8} fill={c.dark} />
    <Circle cx={27} cy={12} r={5.4} fill={GLASS} />
    <Circle cx={93} cy={12} r={5.4} fill={GLASS} />
    <Path d="M42 14 Q60 -2 78 14 L82 32 Q60 26 38 32 Z" fill={GLASS} opacity={0.85} />
    <Path d="M49 15 Q53 9 60 7 L54 27 L46 28 Z" fill="#FFFFFF" opacity={0.6} />
    <Path d="M30 40 Q30 28 60 28 Q90 28 90 40 Q90 60 82 74 Q76 86 60 86 Q44 86 38 74 Q30 60 30 40 Z" fill={c.base} />
    <Path d="M38 74 Q44 86 60 86 Q76 86 82 74 Q72 78 60 78 Q48 78 38 74 Z" fill={c.dark} />
    <Path d="M36 36 Q46 32 60 32 Q50 40 48 58 Q38 48 36 36 Z" fill={c.light} opacity={0.55} />
    <Eye x={47} y={49} r={9} mood={mood} side={-1} />
    <Eye x={73} y={49} r={9} mood={mood} side={1} />
    <Mouth x={60} y={62} w={19} mood={mood} />
    <Path d="M46 88 Q46 78 60 78 Q74 78 74 88 V93 H46 Z" fill={c.base} />
    <Plate x={60} y={81} text={plate} w={28} />
  </G>
);

const Cone = ({ c, mood, plate, topped }: BodyProps) => (
  <G>
    <Tires l={24} r={96} />
    {/* the giant cone on the roof */}
    {!topped && (
      <G>
    <Path d="M50 9 L60 26 L70 9 Z" fill="#E9A95B" />
    <Path d="M53 9 L63 21 M57 9 L65.4 17.4 M67 9 L57 21 M63 9 L54.6 17.4" stroke="#C07F35" strokeWidth={1} />
    <Path d="M46 9 Q43 2 50 0 Q52 -8 61 -7 Q70 -7 71 0 Q78 2 74 9 Q71 12.6 67 10 Q63 13.6 60 10.4 Q56 13.6 53 10.2 Q49 12.6 46 9 Z" fill="#FFB3C8" />
    <Circle cx={62} cy={-7} r={3.6} fill="#E8462F" />
      </G>
    )}
    <Path d="M20 34 Q20 18 36 18 H84 Q100 18 100 34 V84 Q100 92 92 92 H28 Q20 92 20 84 Z" fill="#FFFBF0" />
    <Path d="M20 56 H100 V84 Q100 92 92 92 H28 Q20 92 20 84 Z" fill={c.base} />
    <Path d="M20 79 H100 V84 Q100 92 92 92 H28 Q20 92 20 84 Z" fill={c.dark} />
    <Path d="M24 21 H96 V29 Q92 34 87 29 Q82.500 34 78 29 Q73.500 34 69 29 Q64.500 34 60 29 Q55.500 34 51 29 Q46.500 34 42 29 Q37.500 34 33 29 Q28 34 24 29 Z" fill={c.base} />
    <Path d="M42 21 H51 V29 Q46.500 34 42 29 Z M60 21 H69 V29 Q64.500 34 60 29 Z M78 21 H87 V29 Q82.500 34 78 29 Z M24 21 H33 V29 Q28 34 24 29 Z" fill="#FFFFFF" />
    <Path d="M27 34 H93 V50 Q76 54 60 54 Q44 54 27 50 Z" fill={GLASS} />
    <Path d="M36 51.500 L43 34 H50 L43 53 Z" fill="#FFFFFF" opacity={0.6} />
    <Path d="M84 52 L91 34 H93 V50 Z" fill={GLASS_SHADE} />
    <Mirrors l={18} r={102} y={40} c={c} />
    <Eye x={36} y={68} r={8} mood={mood} side={-1} />
    <Eye x={84} y={68} r={8} mood={mood} side={1} />
    <Mouth x={60} y={67} w={22} mood={mood} />
    <Rect x={18} y={82.500} width={84} height={7.500} rx={3.700} fill={CHROME} />
    <Plate x={60} y={81} text={plate} />
  </G>
);

const Racer = ({ c, mood, plate }: BodyProps) => (
  <G>
    <Tires l={10} r={110} y={82} w={19} h={24} />
    <Path d="M34 54 Q38 33 60 33 Q82 33 86 54 Z" fill={INK} />
    <Path d="M39 53 Q43 38 60 38 Q77 38 81 53 Z" fill={GLASS} />
    <Path d="M49 52 L56 38 H62 L56 52 Z" fill="#FFFFFF" opacity={0.6} />
    <Path d="M74 52 L78 45 L81 53 Z" fill={GLASS_SHADE} />
    <Mirrors l={27} r={93} y={52} c={c} />
    <Path d="M8 78 Q8 58 30 54 Q44 51 60 51 Q76 51 90 54 Q112 58 112 78 V84 Q112 92 104 92 H16 Q8 92 8 84 Z" fill={c.base} />
    <Path d="M53 51 H58 V80 H52 Z M62 51 H67 L68 80 H62 Z" fill="#FFFBF0" />
    <Path d="M8 80 H112 V84 Q112 92 104 92 H16 Q8 92 8 84 Z" fill={c.dark} />
    <Eye x={29} y={69} r={9} mood={mood} side={-1} />
    <Eye x={91} y={69} r={9} mood={mood} side={1} />
    <Ellipse cx={60} cy={73} rx={19} ry={9} fill={INK} />
    <Ellipse cx={60} cy={73} rx={16.500} ry={6.900} fill={CHROME} />
    <Mouth x={60} y={70} w={19} mood={mood} />
    <Path d="M6 85 Q60 79 114 85 L112 92 Q60 87 8 92 Z" fill={CHROME} />
    <Plate x={60} y={82} text={plate} />
  </G>
);

const bodies: Record<RideId, (p: BodyProps) => React.ReactElement> = {
  camper: Camper, bug: Bug, pickup: Pickup, bus: Bus, rig: Rig, scooter: Scooter, cone: Cone, racer: Racer,
};

/** Where the roof is, for tying things to it. */
const roofs: Record<RideId, number> = { camper: 9, bug: 21, pickup: 17, bus: 7, rig: 5, scooter: 9, cone: 19, racer: 34 };

/** How tall a ride is, as a share of its own picture, so a speech bubble can sit right on top of it. */
export const headOf = (ride: RideId, top?: string) => (ride === 'cone' ? 0.97 : 1 - (roofs[ride] ?? 9) / 120) + (top ? 0.16 : 0);
/** Room above the car for whatever is on the roof. */
const HEAD = 14;

/** Raw vehicle group, for placing inside a larger drawing. */
export const VehicleBody = ({ ride, paint, mood = 'idle', plate, topped }: { ride: RideId; paint: PaintId; mood?: Mood; plate?: string; topped?: boolean }) => {
  const Body = bodies[ride] ?? Camper;
  return <Body c={paintById(paint)} mood={mood} plate={plate} topped={topped} />;
};

export const plateFor = (name: string) => {
  const clean = name.replace(/[^\p{L}\p{N}]/gu, '');
  return (clean.length <= 4 ? clean : clean.slice(0, 3)).toUpperCase() || 'GO';
};

type VehicleProps = {
  ride: RideId;
  paint: PaintId;
  /** What is tied to the roof. */
  top?: TopperId;
  size?: number;
  mood?: Mood;
  plate?: string;
  shadow?: boolean;
  /** Blink now and then. */
  alive?: boolean;
};

export const Vehicle = React.memo(function Vehicle({ ride, paint, top, size = 96, mood = 'idle', plate, shadow = true, alive = false }: VehicleProps) {
  const [blink, setBlink] = useState(false);
  useEffect(() => {
    if (!alive || mood !== 'idle') return;
    let t: ReturnType<typeof setTimeout>;
    const next = () => {
      t = setTimeout(() => {
        setBlink(true);
        t = setTimeout(() => {
          setBlink(false);
          next();
        }, 130);
      }, 2200 + Math.random() * 3800);
    };
    next();
    return () => clearTimeout(t);
  }, [alive, mood]);
  // The topper may stick out above the box, so the car keeps its size and its place on the page.
  const extra = top ? HEAD : 0;
  const body = (
    <Svg width={size} height={(size * (124 + extra)) / 124} viewBox={`-2 ${-14 - extra} 124 ${124 + extra}`} style={top ? { position: 'absolute', bottom: 0 } : undefined}>
      {shadow && <Ellipse cx={60} cy={105} rx={ride === 'scooter' ? 26 : 52} ry={4.6} fill="#000000" opacity={0.22} />}
      <VehicleBody ride={ride} paint={paint} plate={plate} mood={blink && mood === 'idle' ? 'blink' : mood} topped={!!top} />
      {top && <Topper id={top} x={60} y={(roofs[ride] ?? 9) + 1} s={ride === 'scooter' ? 0.8 : ride === 'rig' || ride === 'bus' ? 1.1 : 1.25} />}
    </Svg>
  );
  return top ? <View style={{ width: size, height: size }}>{body}</View> : body;
});
