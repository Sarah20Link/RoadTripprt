import React from 'react';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, Rect, Text as T } from 'react-native-svg';
import type { StickerId } from '../content/stickers';
import { sign } from '../theme/colors';

const K = '#1A1F1D';
const F = 'Overpass_900Black';
const night = '#14304A';

type Shape = { outer: React.ReactElement; inner: React.ReactElement };
const circle = (fill: string): Shape => ({ outer: <Circle cx={60} cy={60} r={56} />, inner: <Circle cx={60} cy={60} r={50} fill={fill} /> });
const oval = (fill: string): Shape => ({ outer: <Ellipse cx={60} cy={60} rx={58} ry={43} />, inner: <Ellipse cx={60} cy={60} rx={52} ry={37} fill={fill} /> });
const box = (fill: string, h = 66): Shape => ({ outer: <Rect x={3} y={60 - h / 2 - 5} width={114} height={h + 10} rx={16} />, inner: <Rect x={9} y={60 - h / 2 + 1} width={102} height={h - 2} rx={11} fill={fill} /> });
const hex = (fill: string): Shape => ({
  outer: <Path d="M60 2 L110 31 V89 L60 118 L10 89 V31 Z" strokeLinejoin="round" strokeWidth={6} stroke="#FFF" />,
  inner: <Path d="M60 10 L104 35 V85 L60 110 L16 85 V35 Z" fill={fill} />,
});
const burst = (fill: string): Shape => {
  const p = (r1: number, r2: number) => {
    const n = 16;
    return `M${Array.from({ length: n * 2 }, (_, i) => {
      const a = (Math.PI * i) / n - Math.PI / 2;
      const r = i % 2 ? r2 : r1;
      return `${(60 + Math.cos(a) * r).toFixed(1)} ${(60 + Math.sin(a) * r).toFixed(1)}`;
    }).join('L')}Z`;
  };
  return { outer: <Path d={p(58, 52)} strokeLinejoin="round" strokeWidth={5} stroke="#FFF" />, inner: <Path d={p(52, 46)} fill={fill} strokeLinejoin="round" /> };
};
const shield = (fill: string): Shape => ({
  outer: <Path d="M60 2 Q78 12 104 9 Q117 30 112 58 Q108 98 60 118 Q12 98 8 58 Q3 30 16 9 Q42 12 60 2 Z" />,
  inner: <Path d="M60 9 Q78 18 100 16 Q110 34 105.500 58 Q101 92 60 111 Q19 92 14.500 58 Q10 34 20 16 Q42 18 60 9 Z" fill={fill} />,
});

const Text = ({ x = 60, y, s, c = '#FFF', children, l = 0 }: { x?: number; y: number; s: number; c?: string; children: string; l?: number }) => (
  <T x={x} y={y} fontSize={s} fontFamily={F} fill={c} textAnchor="middle" letterSpacing={l}>{children}</T>
);
const Clip = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <G>
    <Defs><ClipPath id={`st-${id}`}><Circle cx={60} cy={60} r={50} /></ClipPath></Defs>
    <G clipPath={`url(#st-${id})`}>{children}</G>
  </G>
);

const art: Record<StickerId, { shape: Shape; body: React.ReactElement }> = {
  first: {
    shape: circle('#7CC7EA'),
    body: (
      <Clip id="first">
        <Path d="M10 78 H110 V112 H10 Z" fill="#7DBF63" />
        <Path d="M52 74 H68 L84 112 H36 Z" fill="#4A5156" />
        <Path d="M60 80 V86 M60 91 V99 M60 104 V112" stroke="#FFC91F" strokeWidth={3} />
        <Rect x={33} y={46} width={54} height={32} fill="#FFF7E8" />
        <Path d="M26 49 L60 22 L94 49 Z" fill={sign.red} />
        <Rect x={48} y={54} width={24} height={24} fill="#8A9A98" />
        <Path d="M48 60 H72 M48 66 H72 M48 72 H72" stroke="#6C7A78" strokeWidth={2} />
      </Clip>
    ),
  },
  crew: { shape: oval('#FFFFFF'), body: <G><Ellipse cx={60} cy={60} rx={49} ry={34} fill="none" stroke={K} strokeWidth={3.500} /><Text y={62} s={25} c={K}>CAR</Text><Text y={83} s={21} c={sign.red}>POOL</Text></G> },
  hundred: { shape: box(sign.green, 92), body: <G><Rect x={14} y={21} width={92} height={78} rx={8} fill="none" stroke="#FFF" strokeWidth={3} /><Text y={46} s={18} l={1}>MILE</Text><Text y={88} s={43}>100</Text></G> },
  streak: {
    shape: box('#2A3230', 54),
    body: <G>{[30, 60, 90].map((x) => <G key={x}><Circle cx={x} cy={60} r={13} fill="#3BE08A" /><Path d={`M${x - 6} 54 q4 -5 9 -3`} stroke="#D8FFE9" strokeWidth={3} strokeLinecap="round" fill="none" /></G>)}</G>,
  },
  perfect: { shape: circle(sign.blue), body: <G><Circle cx={60} cy={60} r={44} fill="none" stroke="#FFF" strokeWidth={3} /><Path d="M46 88 V58 Q46 46 58 46 H72" stroke="#FFF" strokeWidth={11} fill="none" strokeLinecap="round" /><Path d="M68 29 L90 46 L68 63 Z" fill="#FFF" stroke="#FFF" strokeWidth={3} strokeLinejoin="round" /></G> },
  campfire: { shape: hex('#3E2A5C'), body: <G><Path d="M60 26 Q65 40 77 50 Q88 62 82 76 Q77 90 60 90 Q43 90 38 76 Q34 64 45 54 Q48 60 52 60 Q50 42 60 26 Z" fill="#F0562B" /><Path d="M60 56 Q71 66 69 76 Q67 87 60 87 Q51 87 50 77 Q50 68 60 56 Z" fill="#FFD75E" /><Path d="M36 92 L84 84 M36 84 L84 92" stroke="#A8713F" strokeWidth={7} strokeLinecap="round" /></G> },
  bingo: { shape: oval(sign.yellow), body: <G><Path d="M20 60 Q60 24 100 60 Q60 96 20 60 Z" fill="#FFF" stroke={K} strokeWidth={4} strokeLinejoin="round" /><Circle cx={60} cy={60} r={16} fill={sign.orange} /><Circle cx={60} cy={60} r={8.500} fill={K} /><Circle cx={55} cy={54} r={4} fill="#FFF" /></G> },
  plates10: { shape: box('#FFFFFF', 62), body: <G><Rect x={9} y={30} width={102} height={18} rx={9} fill={sign.blue} /><Rect x={9} y={40} width={102} height={8} fill={sign.blue} /><Text y={44.500} s={12} l={1}>SPOTTER</Text><Text y={83} s={36} c={sign.blueDeep} l={2}>TEN</Text></G> },
  north: {
    shape: circle(night),
    body: (
      <Clip id="north">
        <Path d="M10 34 Q34 18 52 36 T112 28 V52 Q84 40 62 58 T10 58 Z" fill="#3BE0A0" opacity={0.75} />
        <Path d="M10 52 Q36 40 58 58 T112 50 V62 Q84 58 62 70 T10 70 Z" fill="#8F7BE8" opacity={0.6} />
        <Path d="M10 90 L28 60 L46 90 Z M36 94 L58 54 L80 94 Z M70 92 L88 64 L108 92 Z" fill="#0A1C2C" />
        <Rect x={10} y={88} width={100} height={30} fill="#DDEBF2" />
      </Clip>
    ),
  },
  islands: {
    shape: circle('#FFB36B'),
    body: (
      <Clip id="islands">
        <Circle cx={74} cy={56} r={21} fill="#FFE27A" />
        <Rect x={8} y={74} width={104} height={40} fill="#17979A" />
        <Path d="M22 82 Q50 62 86 82 Z" fill="#F3D08A" />
        <Path d="M48 74 Q47 52 54 38 L58 39 Q53 54 53 74 Z" fill="#7F5932" />
        <Path d="M56 38 Q42 24 28 38 Q42 34 56 38 Z M56 38 Q46 40 40 54 Q50 46 56 38 Z M56 38 Q70 24 84 38 Q70 34 56 38 Z M56 38 Q68 42 72 54 Q62 46 56 38 Z" fill="#1F7A4D" />
        <Path d="M20 92 H46 M58 97 H92" stroke="#BFF0EE" strokeWidth={3} strokeLinecap="round" />
      </Clip>
    ),
  },
  alphabet: { shape: burst(sign.lime), body: <Text y={75} s={41} c={K}>A–Z</Text> },
  night: {
    shape: circle('#23406B'),
    body: (
      <G>
        <Circle cx={84} cy={34} r={11} fill="#FFF0B8" />
        <Path d="M34 92 V54 Q34 40 38 32 L48 40 Q60 36 72 40 L82 32 Q86 40 86 54 V92 Q60 104 34 92 Z" fill="#8A5E3B" />
        <Path d="M46 96 Q44 72 60 68 Q76 72 74 96 Q60 100 46 96 Z" fill="#D9B183" />
        <Circle cx={48} cy={56} r={12} fill="#FFF" /><Circle cx={72} cy={56} r={12} fill="#FFF" />
        <Circle cx={49.500} cy={57} r={6.500} fill={K} /><Circle cx={70.500} cy={57} r={6.500} fill={K} />
        <Path d="M55 64 H65 L60 73 Z" fill={sign.yellow} />
      </G>
    ),
  },
  convoy: {
    shape: box(sign.orange, 72),
    body: <G>{[24, 50, 76].map((x, i) => <G key={x}><Rect x={x} y={38 + i * 0} width={20} height={36} rx={4} fill={K} /><Rect x={x + 2.500} y={42} width={15} height={26} rx={1.500} fill={['#7CC7EA', '#FFE27A', '#F4A9BE'][i]} /></G>)}<Path d="M18 84 H102" stroke={K} strokeWidth={4} strokeDasharray="10 7" /></G>,
  },
  thousand: {
    shape: box('#12181A', 50),
    body: <G>{['1', '0', '0', '0'].map((d, i) => <G key={i}><Rect x={17 + i * 22} y={41} width={20} height={38} rx={3} fill={i === 3 ? '#F7F3E6' : '#2B3436'} /><Text x={27 + i * 22} y={71} s={29} c={i === 3 ? '#C9281D' : '#FFF'}>{d}</Text></G>)}</G>,
  },
  allplates: { shape: burst('#F4B51E'), body: <G><Path d="M60 24 L70 47 L95 49.500 L76 66 L82 91 L60 78 L38 91 L44 66 L25 49.500 L50 47 Z" fill="#FFF6D6" stroke="#A66E00" strokeWidth={3.500} strokeLinejoin="round" /><Text y={70} s={19} c="#8A5A00">ALL</Text></G> },
  coast: {
    shape: shield('#F58A6B'),
    body: (
      <G>
        <Circle cx={60} cy={56} r={24} fill="#FFE27A" />
        <Path d="M15 62 H105 Q101 92 60 111 Q19 92 15 62 Z" fill="#167B9A" />
        <Path d="M22 74 Q34 66 46 74 T70 74 T98 74 M34 88 Q44 81 54 88 T86 88" stroke="#FFF" strokeWidth={4} fill="none" strokeLinecap="round" />
        <Text y={37} s={15} c="#7B2A1C" l={0.500}>THE END</Text>
      </G>
    ),
  },
};

const tilt: Record<string, number> = {};
export const StickerArt = React.memo(function StickerArt({ id, size = 84, locked = false }: { id: StickerId; size?: number; locked?: boolean }) {
  const { shape, body } = art[id];
  tilt[id] ??= ((id.charCodeAt(0) * 7 + id.length * 13) % 13) - 6;
  return (
    <Svg width={size} height={size} viewBox="-6 -6 132 134">
      <G transform={`rotate(${locked ? 0 : tilt[id]} 60 60)`}>
        {locked ? (
          <G opacity={0.9}>
            <G fill="rgba(0,0,0,0.16)" stroke="none">{React.cloneElement(shape.outer as React.ReactElement<object>, { stroke: 'none' } as object)}</G>
          </G>
        ) : (
          <G>
            <G fill="#000" opacity={0.2} transform="translate(2 4)">{React.cloneElement(shape.outer as React.ReactElement<object>, { stroke: 'none' } as object)}</G>
            <G fill="#FFFFFF">{shape.outer}</G>
            {shape.inner}
            {body}
          </G>
        )}
      </G>
    </Svg>
  );
});
