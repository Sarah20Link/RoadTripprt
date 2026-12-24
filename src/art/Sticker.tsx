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
  detour: {
    shape: box(sign.orange, 76),
    body: <G><Rect x={14} y={29} width={92} height={62} rx={7} fill="none" stroke={K} strokeWidth={3} /><Text y={52} s={18} c={K}>DETOUR</Text>{[0, 1, 2, 3, 4, 5, 6].map((i) => <Circle key={i} cx={24 + i * 12} cy={72} r={4.600} fill={i === 6 ? '#FFF' : K} />)}</G>,
  },
  signs: {
    shape: circle('#2F6B4F'),
    body: <G><Path d="M60 34 L98 50 L60 66 L22 50 Z" fill="#FFF" stroke="#FFF" strokeWidth={3} strokeLinejoin="round" /><Path d="M40 62 V76 Q60 90 80 76 V62 L60 71 Z" fill="#DCEFE4" /><Path d="M90 53 V74" stroke={sign.yellow} strokeWidth={4} strokeLinecap="round" /><Circle cx={90} cy={78} r={5} fill={sign.yellow} /></G>,
  },
  ballpark: {
    shape: circle('#FFFFFF'),
    body: <G><Circle cx={60} cy={60} r={44} fill={sign.red} /><Circle cx={60} cy={60} r={33} fill="#FFF" /><Circle cx={60} cy={60} r={22} fill={sign.red} /><Circle cx={60} cy={60} r={11} fill="#FFF" /><Path d="M60 60 L92 24" stroke={K} strokeWidth={5} strokeLinecap="round" /><Path d="M88 28 L88 14 L98 6 V17 L110 18 L101 28 Z" fill={sign.yellow} stroke={K} strokeWidth={2.500} strokeLinejoin="round" /></G>,
  },
  visor: {
    shape: hex('#6A3F9C'),
    body: <G><Path d="M42 82 Q28 74 28 56 Q28 30 58 30 Q86 30 88 56 L95 68 Q96 72 88 72 V80 Q88 86 74 84 V94 H44 Z" fill="#F6D9BC" /><Rect x={28} y={36} width={62} height={18} rx={5} fill={sign.yellow} stroke={K} strokeWidth={2.500} /><Text x={59} y={50} s={13} c={K}>PIZZA</Text><Circle cx={76} cy={63} r={2.800} fill={K} /></G>,
  },
  trunk: {
    shape: box('#8A5E3B', 80),
    body: <G><Rect x={46} y={20} width={28} height={14} rx={5} fill="none" stroke="#FFE07F" strokeWidth={4.500} /><Path d="M30 30 V92 M90 30 V92" stroke="#5F3D23" strokeWidth={7} /><Text y={62} s={26}>10</Text><Text y={82} s={14} c="#FFE07F" l={1}>PACKED</Text></G>,
  },
  cows: {
    shape: oval('#CDE9F4'),
    body: <G><Path d="M10 70 Q60 60 110 70 Q104 97 60 97 Q16 97 10 70 Z" fill="#7DBF63" /><Path d="M38 84 V68 M46 84 V70 M74 84 V70 M82 84 V68" stroke={K} strokeWidth={5} strokeLinecap="round" /><Rect x={34} y={44} width={54} height={28} rx={12} fill="#FFF" stroke={K} strokeWidth={2.600} /><Path d="M48 45 Q62 44 62 54 Q54 64 46 57 Q42 50 48 45 Z M74 71 Q68 60 80 58 Q88 58 85 68 Z" fill={K} /><Path d="M37 44 Q22 39 21 51 Q23 61 35 59 L42 52 Z" fill="#FFF" stroke={K} strokeWidth={2.600} strokeLinejoin="round" /><Path d="M26 38 L30 26 L36 34 L42 24 L46 35 L52 28 L52 41 H28 Z" fill={sign.yellow} stroke={K} strokeWidth={2.200} strokeLinejoin="round" transform="translate(-6 4) rotate(-6 38 34)" /></G>,
  },
  tour: {
    shape: burst('#139C9A'),
    body: <G>{[[42, 42, sign.red], [78, 42, sign.yellow], [42, 78, sign.orange], [78, 78, sign.blue]].map(([x, y, c]) => <Path key={`${x}${y}`} d="M0 -17 L17 0 L0 17 L-17 0 Z" fill={c as string} stroke="#FFF" strokeWidth={3.500} strokeLinejoin="round" transform={`translate(${x} ${y})`} />)}<Circle cx={60} cy={60} r={13} fill="#FFF" /><Path d="M53 60 L58.500 65.500 L68 54.500" stroke="#0C6968" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" /></G>,
  },
  quotes: { shape: box('#FFFDF2', 84), body: <G><Path d="M22 40 H98 M22 54 H98 M22 68 H98 M22 82 H66" stroke="#BFD6E4" strokeWidth={2.400} /><Path d="M34 24 V96" stroke="#F0A59C" strokeWidth={2.400} /><Text x={54} y={76} s={62} c={sign.red}>“</Text><Text x={84} y={98} s={62} c={sign.red}>”</Text></G> },
  slow: { shape: hex('#31507A'), body: <G><Path d="M88 30 A12 12 0 1 0 96 47 A10 10 0 0 1 88 30 Z" fill="#FFE27A" transform="translate(-6 2)" /><Path d="M38 86 V76 H48 V86 Z M70 86 V76 H80 V86 Z" fill="#8DB368" /><Path d="M36 72 Q22 68 22 57 Q24 47 33 49 Q41 51 41 66 Z" fill="#8DB368" /><Circle cx={30} cy={57} r={2.600} fill={K} /><Path d="M33 76 Q36 44 62 44 Q88 46 89 76 Z" fill="#D9A441" /><Path d="M47 71 L53 57 H71 L77 71 Z" fill="#7A5230" /><Path d="M30 75 H91 V80 H30 Z" fill="#7A5230" /></G> },
  shelf: { shape: circle('#F6D9A8'), body: <Clip id="shelf"><Path d="M10 80 H110 V90 H10 Z" fill="#A8733F" /><Path d="M10 90 H110 V94 H10 Z" fill="#7E532A" /><Path d="M27 80 V58 Q27 54 31 53 V46 H39 V53 Q43 54 43 58 V80 Z" fill="#2E6FDB" /><Path d="M60 80 Q48 72 48 60 Q49 48 60 47 Q71 48 72 60 Q72 72 60 80 Z" fill="#FFB59A" /><Path d="M60 78 V50 M56 77 L51 54 M64 77 L69 54" stroke="#EE8367" strokeWidth={2} /><Path d="M88 42 L102 80 H76 Z" fill="#FFFBF0" /><Path d="M80 68 L85 73 L90 68 L95 73 L98 69" stroke={sign.red} strokeWidth={3} fill="none" /></Clip> },
  wave: { shape: circle('#A9D98A'), body: <Clip id="wave"><Path d="M10 84 Q60 74 110 84 V112 H10 Z" fill="#7DBF63" /><Path d="M42 48 Q30 14 39 12 Q50 14 52 44 Z M66 44 Q69 12 80 15 Q88 20 74 49 Z" fill="#C9A77C" /><Path d="M44 42 Q37 20 40 19 Q46 23 48.500 41 Z M70 41 Q73 21 78 21 Q80 25 73 43 Z" fill="#F0B7A8" /><Path d="M34 108 Q32 82 48 76 H70 Q86 82 84 108 Z" fill="#C9A77C" /><Circle cx={59} cy={60} r={21} fill="#D6B68C" /><Circle cx={50} cy={57} r={3.600} fill={K} /><Circle cx={68} cy={57} r={3.600} fill={K} /><Path d="M55.500 66 H62.500 L59 70 Z" fill="#E07F78" /><Path d="M80 86 Q98 78 96 62" stroke="#C9A77C" strokeWidth={10} strokeLinecap="round" fill="none" /></Clip> },
  trip: {
    shape: box('#FFFDF2', 78),
    body: (
      <G>
        <Rect x={14} y={27} width={92} height={66} rx={6} fill="#4DB3E6" />
        <Circle cx={30} cy={42} r={8} fill="#FFE27A" />
        <Path d="M14 74 Q40 58 62 72 T106 66 V87 Q106 93 100 93 H20 Q14 93 14 87 Z" fill="#7DBF63" />
        <Path d="M54 93 L60 69 H64 L78 93 Z" fill="#4A5156" />
        <Rect x={82} y={32} width={18} height={21} rx={1.500} fill="#FFF" /><Rect x={84.500} y={34.500} width={13} height={16} fill={sign.red} />
        <Path d="M66 40 q5 -4 10 0 t10 0 M66 47 q5 -4 10 0 t10 0" stroke={K} strokeWidth={2} fill="none" />
        <Text x={48} y={62} s={17} c="#FFF">HELLO</Text>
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
