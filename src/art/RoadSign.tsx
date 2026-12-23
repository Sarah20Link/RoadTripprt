import React from 'react';
import Svg, { Circle, G, Path, Rect, Text as T } from 'react-native-svg';
import type { RoadSignId } from '../content/signs';
import { sign } from '../theme/colors';

const K = '#1A1F1D';
const F = 'Overpass_900Black';
const line = { stroke: K, fill: 'none', strokeLinecap: 'butt', strokeLinejoin: 'round' } as const;

const Diamond = ({ children, color = sign.yellow }: { children: React.ReactNode; color?: string }) => (
  <G>
    <Path d="M55 5 Q60 0 65 5 L115 55 Q120 60 115 65 L65 115 Q60 120 55 115 L5 65 Q0 60 5 55 Z" fill={color} />
    <Path d="M57 10.500 Q60 7.500 63 10.500 L109.500 57 Q112.500 60 109.500 63 L63 109.500 Q60 112.500 57 109.500 L10.500 63 Q7.500 60 10.500 57 Z" fill="none" stroke={K} strokeWidth={3} />
    {children}
  </G>
);
const Blue = ({ children, color = sign.blue }: { children: React.ReactNode; color?: string }) => (
  <G>
    <Rect x={10} y={10} width={100} height={100} rx={11} fill={color} />
    <Rect x={14.500} y={14.500} width={91} height={91} rx={7.500} fill="none" stroke="#FFF" strokeWidth={3} />
    {children}
  </G>
);
const White = ({ children, w = 100, h = 100 }: { children: React.ReactNode; w?: number; h?: number }) => (
  <G>
    <Rect x={60 - w / 2} y={60 - h / 2} width={w} height={h} rx={9} fill="#FFF" />
    <Rect x={60 - w / 2 + 4} y={60 - h / 2 + 4} width={w - 8} height={h - 8} rx={6} fill="none" stroke={K} strokeWidth={2.600} />
    {children}
  </G>
);
/** The red ring and slash that turn a picture into "do not". */
const Ban = () => (
  <G>
    <Circle cx={60} cy={60} r={37} fill="none" stroke={sign.red} strokeWidth={8} />
    <Path d="M34 34 L86 86" stroke={sign.red} strokeWidth={8} />
  </G>
);
const Head = ({ x, y, r = 0, s = 1, c = K }: { x: number; y: number; r?: number; s?: number; c?: string }) => <Path d="M0 -13 L11 5 H-11 Z" fill={c} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} />;
const Person = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <G transform={`translate(${x} ${y}) scale(${s})`}>
    <Circle cx={2} cy={-31} r={6.200} fill={K} />
    <Path d="M1 -21 L-1 -2 L-10 20 M0 -3 L8 7 L10 21" stroke={K} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <Path d="M1 -20 L-10 -11 L-11 0 M1 -19 L9 -9 L16 -7" stroke={K} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </G>
);

const faces: Record<RoadSignId, React.ReactElement> = {
  stop: (
    <G>
      <Path d="M38 4 H82 L116 38 V82 L82 116 H38 L4 82 V38 Z" fill="#FFF" />
      <Path d="M40 9 H80 L111 40 V80 L80 111 H40 L9 80 V40 Z" fill={sign.red} />
      <T x={60} y={72} fontSize={35} fontFamily={F} fill="#FFF" textAnchor="middle" letterSpacing={0.500}>STOP</T>
    </G>
  ),
  yield: (
    <G>
      <Path d="M10 10 H110 Q119 10 115 18 L66 107 Q60 116 54 107 L5 18 Q1 10 10 10 Z" fill={sign.red} />
      <Path d="M29 27 H91 L60 83 Z" fill="#FFF" stroke="#FFF" strokeWidth={4} strokeLinejoin="round" />
      <T x={60} y={44} fontSize={15} fontFamily={F} fill={sign.red} textAnchor="middle">YIELD</T>
    </G>
  ),
  slippery: (
    <Diamond>
      <Path d="M44 34 H72 Q76 34 77 38 L80 47 Q85 48 85 53 V62 H31 V53 Q31 48 36 47 L39 38 Q40 34 44 34 Z" fill={K} transform="rotate(-7 58 48)" />
      <Path d="M44 38 H70 L73 46 H41 Z" fill={sign.yellow} transform="rotate(-7 58 48)" />
      <Path d="M42 66 Q54 74 44 82 T48 98 M72 63 Q84 72 74 80 T78 94" {...line} strokeWidth={5.500} />
    </Diamond>
  ),
  merge: <Diamond><Path d="M56 94 V42 M81 88 Q80 70 58 60" {...line} strokeWidth={10} /><Head x={56} y={36} s={1.350} /></Diamond>,
  winding: <Diamond><Path d="M56 98 Q56 88 65 82 Q76 74 64 64 Q50 54 60 40" {...line} strokeWidth={9.500} /><Head x={63} y={33} r={16} s={1.350} /></Diamond>,
  hill: (
    <Diamond>
      <Path d="M22 62 L92 88 H48 Z" fill={K} />
      <G transform="rotate(20 60 60)"><Rect x={36} y={38} width={33} height={22} fill={K} /><Path d="M71 44 H81 L87 52 V60 H71 Z" fill={K} /><Circle cx={45} cy={62} r={5.500} fill={K} stroke={sign.yellow} strokeWidth={2} /><Circle cx={78} cy={62} r={5.500} fill={K} stroke={sign.yellow} strokeWidth={2} /></G>
    </Diamond>
  ),
  twoway: <Diamond><Path d="M47 42 V74 M73 46 V78" {...line} strokeWidth={9} /><Head x={47} y={78} r={180} s={1.150} /><Head x={73} y={42} s={1.150} /></Diamond>,
  roundabout: (
    <Diamond><G transform="translate(120 0) scale(-1 1)">
      {[0, 120, 240].map((a) => (
        <G key={a} transform={`rotate(${a} 60 61)`}><Path d="M81.500 50 A24 24 0 0 0 48 40" {...line} strokeWidth={8.500} /><Head x={43} y={43} r={-117} s={1.150} /></G>
      ))}
    </G></Diamond>
  ),
  signal: <Diamond><Rect x={45} y={24} width={30} height={72} rx={8} fill={K} /><Circle cx={60} cy={38} r={9} fill={sign.red} /><Circle cx={60} cy={60} r={9} fill="#FFE27A" /><Circle cx={60} cy={82} r={9} fill="#25B871" /></Diamond>,
  laneends: <Diamond><Path d="M41 92 V32" {...line} strokeWidth={6} /><Path d="M80 92 V72 Q80 64 73 56 Q68 50 68 42 V32" {...line} strokeWidth={6} /><Path d="M59 92 V82 M59 74 V64" {...line} strokeWidth={5} /></Diamond>,
  rail: (
    <G>
      <Circle cx={60} cy={60} r={57} fill={sign.yellow} />
      <Circle cx={60} cy={60} r={52} fill="none" stroke={K} strokeWidth={3} />
      <Path d="M23 23 L97 97 M97 23 L23 97" stroke={K} strokeWidth={10} />
      <T x={27} y={71} fontSize={31} fontFamily={F} fill={K} textAnchor="middle">R</T>
      <T x={93} y={71} fontSize={31} fontFamily={F} fill={K} textAnchor="middle">R</T>
    </G>
  ),
  nouturn: <White><Path d="M74 84 V50 Q74 38 61 38 Q48 38 48 50 V64" {...line} strokeWidth={9} /><Head x={48} y={68} r={180} s={1.200} /><Ban /></White>,
  noleft: <White><Path d="M72 86 V58 Q72 51 65 51 H52" {...line} strokeWidth={9} /><Head x={45} y={51} r={-90} s={1.200} /><Ban /></White>,
  noentry: (
    <G>
      <Rect x={6} y={6} width={108} height={108} rx={8} fill="#FFF" />
      <Circle cx={60} cy={60} r={49} fill={sign.red} />
      <Rect x={22} y={52} width={76} height={16} fill="#FFF" />
    </G>
  ),
  noparking: <White><T x={60} y={83} fontSize={64} fontFamily={F} fill={K} textAnchor="middle">P</T><Ban /></White>,
  hospital: <Blue><Path d="M38 30 V90 M82 30 V90 M38 60 H82" stroke="#FFF" strokeWidth={15} /></Blue>,
  lodging: <Blue><Path d="M27 36 V86 M27 74 H94 M94 60 V86" stroke="#FFF" strokeWidth={8} /><Path d="M50 54 H84 Q94 54 94 64 V70 H50 Z" fill="#FFF" /><Circle cx={40} cy={58} r={7.500} fill="#FFF" /></Blue>,
  camping: <Blue color={sign.brown}><Path d="M60 32 L94 86 H26 Z" fill="#FFF" /><Path d="M60 32 L66 23 M60 32 L54 23" stroke="#FFF" strokeWidth={5} /><Path d="M60 56 L74 86 H46 Z" fill={sign.brown} /></Blue>,
  food: <Blue><Path d="M44 54 V94 M33 27 V46 Q33 55 44 55 Q55 55 55 46 V27 M44 27 V50" stroke="#FFF" strokeWidth={6.500} strokeLinecap="round" fill="none" /><Path d="M73 94 V28 Q90 36 86 62 H76" stroke="#FFF" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="#FFF" /></Blue>,
  gas: <Blue><Rect x={31} y={28} width={36} height={60} rx={5} fill="#FFF" /><Rect x={38} y={36} width={22} height={16} rx={2} fill={sign.blue} /><Rect x={26} y={86} width={46} height={7} fill="#FFF" /><Path d="M67 56 H74 Q79 56 79 62 V76 Q79 83 85 83 Q91 83 91 76 V50 L79 37" stroke="#FFF" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Blue>,
  walkers: <Diamond><Person x={59} y={68} s={1.200} /></Diamond>,
  school: (
    <G>
      <Path d="M55 5 Q60 1 65 5 L110 41 Q114 44 114 49 V106 Q114 114 106 114 H14 Q6 114 6 106 V49 Q6 44 10 41 Z" fill="#C9E32B" />
      <Path d="M57 11 Q60 9 63 11 L106 45.500 Q109 48 109 51.500 V103 Q109 109 103 109 H17 Q11 109 11 103 V51.500 Q11 48 14 45.500 Z" fill="none" stroke={K} strokeWidth={3} />
      <Person x={43} y={78} s={1.050} /><Person x={75} y={82} s={0.850} />
      <Rect x={84} y={74} width={11} height={14} rx={2} fill={K} />
    </G>
  ),
  deer: (
    <Diamond>
      <Path d="M36 62 Q34 54 44 54 L64 56 Q70 50 74 40 L82 40 L89 46 L86 50 L80 50 Q78 62 74 68 L84 80 L78 84 L66 72 L52 70 L42 76 L30 88 L26 84 L36 70 Z" fill={K} />
      <Path d="M52 70 L46 82 L50 94 M68 70 L68 82 L60 90" stroke={K} strokeWidth={5} strokeLinejoin="round" fill="none" />
      <Path d="M76 41 Q68 36 70 25 M71 33 L64 29 M79 41 Q80 34 86 27 M81 35 L76 27" stroke={K} strokeWidth={3} strokeLinecap="round" fill="none" />
    </Diamond>
  ),
  deadend: <Diamond><T x={60} y={57} fontSize={24} fontFamily={F} fill={K} textAnchor="middle">DEAD</T><T x={60} y={83} fontSize={24} fontFamily={F} fill={K} textAnchor="middle">END</T></Diamond>,
  clearance: <Diamond><Head x={60} y={39} r={180} s={1.200} /><Head x={60} y={82} s={1.200} /><T x={60} y={69} fontSize={24} fontFamily={F} fill={K} textAnchor="middle">12’–6”</T></Diamond>,
  divided: <Diamond><Path d="M50 42 Q50 30 60 30 Q70 30 70 42 Q70 52 60 54 Q50 52 50 42 Z" fill={K} transform="translate(0 4)" /><Path d="M36 70 V44 M84 72 V46" {...line} strokeWidth={8.500} /><Head x={36} y={72} r={180} s={1.200} /><Head x={84} y={42} s={1.200} /></Diamond>,
  keepright: <White w={84} h={106}><Path d="M42 90 V66 Q42 56 50 56 Q57 56 57 66 V90 Z" fill={K} /><Path d="M46 28 V38 Q46 47 56 51 Q71 57 71 70 V82" {...line} strokeWidth={8} /><Head x={71} y={86} r={180} s={1.100} /></White>,
  bike: <Diamond><Circle cx={40} cy={72} r={14} {...line} strokeWidth={5} /><Circle cx={80} cy={72} r={14} {...line} strokeWidth={5} /><Path d="M40 72 L50 50 H71 L80 72 M50 50 L60 72 L71 50 M60 72 H40 M50 50 L47 43 M41 43 H53 M71 50 L68 40 H77" {...line} strokeWidth={4.500} /></Diamond>,
  turn: <Diamond><Path d="M48 92 V60 Q48 52 56 52 H72" {...line} strokeWidth={11} /><Head x={79} y={52} r={90} s={1.450} /></Diamond>,
  speed: <White w={86} h={108}><T x={60} y={32} fontSize={16} fontFamily={F} fill={K} textAnchor="middle">SPEED</T><T x={60} y={50} fontSize={16} fontFamily={F} fill={K} textAnchor="middle">LIMIT</T><T x={60} y={98} fontSize={48} fontFamily={F} fill={K} textAnchor="middle">65</T></White>,
  airport: <Blue color={sign.green}><Path d="M60 24 Q66 28 66 40 V50 L94 68 V76 L66 68 V84 L74 91 V97 L60 93 L46 97 V91 L54 84 V68 L26 76 V68 L54 50 V40 Q54 28 60 24 Z" fill="#FFF" /></Blue>,
  picnic: <Blue color={sign.brown}><Path d="M34 42 H86 M24 62 H96 M46 42 L34 88 M74 42 L86 88" stroke="#FFF" strokeWidth={8} strokeLinecap="round" /></Blue>,
};

/** A real road sign, for guessing what it means. */
export const RoadSign = React.memo(function RoadSign({ id, size = 180 }: { id: RoadSignId; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 124">
      <G fill="#000" opacity={0.22} transform="translate(0 4)">
        {id === 'stop' ? <Path d="M38 4 H82 L116 38 V82 L82 116 H38 L4 82 V38 Z" /> : id === 'yield' ? <Path d="M10 10 H110 Q119 10 115 18 L66 107 Q60 116 54 107 L5 18 Q1 10 10 10 Z" /> : null}
      </G>
      {faces[id]}
    </Svg>
  );
});
