import React from 'react';
import Svg, { Circle, G, Path, Rect, Text as T } from 'react-native-svg';
import { regions } from '../content/regions.data';
import type { GameId } from '../content/games';
import { sign } from '../theme/colors';

const K = '#1A1F1D';
const black = 'Overpass_900Black';

const Bolts = ({ pts }: { pts: [number, number][] }) => (
  <G>
    {pts.map(([x, y]) => (
      <G key={`${x}-${y}`}>
        <Circle cx={x} cy={y} r={2.4} fill="#D9DEDD" />
        <Circle cx={x} cy={y} r={1} fill="#8B9694" />
      </G>
    ))}
  </G>
);

const texas = regions.find((r) => r.code === 'TX')!.shape;

const faces: Record<GameId, React.ReactElement> = {
  mix: (
    <G>
      <Rect x={6} y={18} width={108} height={84} rx={12} fill={sign.green} />
      <Rect x={11} y={23} width={98} height={74} rx={8} fill="none" stroke="#FFF" strokeWidth={3} />
      <Path d="M60 84 V44 M60 38 L47 53 M60 38 L73 53" stroke="#FFF" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </G>
  ),
  trivia: (
    <G>
      <Path d="M60 6 Q74 16 92 11 Q99 20 107 30 Q100 43 106 60 Q109 90 60 116 Q11 90 14 60 Q20 43 13 30 Q21 20 28 11 Q46 16 60 6 Z" fill="#FFF" />
      <Path d="M60 12 Q75 21 90 16.500 Q95 23 101 31 Q95 44 101 60 Q103 86 60 109 Q17 86 19 60 Q25 44 19 31 Q25 23 30 16.500 Q45 21 60 12 Z" fill={sign.blue} />
      <Path d="M60 12 Q75 21 90 16.500 Q95 23 101 31 Q99.500 34.500 98.800 38 H21.200 Q20.500 34.500 19 31 Q25 23 30 16.500 Q45 21 60 12 Z" fill={sign.red} />
      <Rect x={20.800} y={37} width={78.400} height={3.400} fill="#FFF" />
      <Path d="M60 47 Q78 47 78 64 Q78 73 71 79 Q69 81 69 85 H51 Q51 81 49 79 Q42 73 42 64 Q42 47 60 47 Z" fill={sign.yellow} />
      <Path d="M54 85 V73 L49.500 66 M66 85 V73 L70.500 66" stroke={sign.yellowDeep} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <Rect x={51.500} y={86.500} width={17} height={4.200} rx={2.100} fill="#FFF" />
      <Rect x={54} y={92.200} width={12} height={4} rx={2} fill="#FFF" />
    </G>
  ),
  truefalse: (
    <G>
      <Path d="M8 22 H88 L112 40 L88 58 H8 Q4 58 4 54 V26 Q4 22 8 22 Z" fill={sign.green} />
      <Path d="M10 27 H86.500 L104 40 L86.500 53 H10 Z" fill="none" stroke="#FFF" strokeWidth={2.600} strokeLinejoin="round" />
      <Path d="M30 40 L40 49 L58 31" stroke="#FFF" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d="M112 64 H32 L8 82 L32 100 H112 Q116 100 116 96 V68 Q116 64 112 64 Z" fill={sign.red} />
      <Path d="M110 69 H33.500 L16 82 L33.500 95 H110 Z" fill="none" stroke="#FFF" strokeWidth={2.600} strokeLinejoin="round" />
      <Path d="M65 73 L83 91 M83 73 L65 91" stroke="#FFF" strokeWidth={7} strokeLinecap="round" />
    </G>
  ),
  riddles: (
    <G>
      <Path d="M54.500 5.500 Q60 0 65.500 5.500 L114.500 54.500 Q120 60 114.500 65.500 L65.500 114.500 Q60 120 54.500 114.500 L5.500 65.500 Q0 60 5.500 54.500 Z" fill={sign.yellow} />
      <Path d="M56.500 11.500 Q60 8 63.500 11.500 L108.500 56.500 Q112 60 108.500 63.500 L63.500 108.500 Q60 112 56.500 108.500 L11.500 63.500 Q8 60 11.500 56.500 Z" fill="none" stroke={K} strokeWidth={4} />
      <Path d="M43 49 Q43 31 60 31 Q78 31 78 47 Q78 57 68 62 Q60 66.500 60 75" stroke={K} strokeWidth={10.500} strokeLinecap="round" fill="none" />
      <Circle cx={60} cy={90} r={6.400} fill={K} />
    </G>
  ),
  rather: (
    <G>
      <Path d="M54.500 5.500 Q60 0 65.500 5.500 L114.500 54.500 Q120 60 114.500 65.500 L65.500 114.500 Q60 120 54.500 114.500 L5.500 65.500 Q0 60 5.500 54.500 Z" fill={sign.orange} />
      <Path d="M56.500 11.500 Q60 8 63.500 11.500 L108.500 56.500 Q112 60 108.500 63.500 L63.500 108.500 Q60 112 56.500 108.500 L11.500 63.500 Q8 60 11.500 56.500 Z" fill="none" stroke={K} strokeWidth={4} />
      <Path d="M60 93 V72 Q60 62 49 54 L42 48 M60 72 Q60 62 71 54 L78 48" stroke={K} strokeWidth={10} strokeLinecap="round" fill="none" />
      <Path d="M31 38 L51 41 L37 57 Z M89 38 L69 41 L83 57 Z" fill={K} stroke={K} strokeWidth={3} strokeLinejoin="round" />
    </G>
  ),
  plates: (
    <G transform="rotate(-4 60 60)">
      <Rect x={2} y={26} width={116} height={68} rx={9} fill="#FFF" />
      <Path d="M2 44 V35 Q2 26 11 26 H109 Q118 26 118 35 V44 Z" fill={sign.teal} />
      <Path d="M2 84 Q18 74 34 82 T66 80 T100 82 L118 78 V85 Q118 94 109 94 H11 Q2 94 2 85 Z" fill="#BFE8E4" />
      <Rect x={6} y={30} width={108} height={60} rx={6} fill="none" stroke={sign.tealDeep} strokeWidth={2} />
      <T x={60} y={41.500} fontSize={10.500} fontFamily={black} fill="#FFF" textAnchor="middle" letterSpacing={1}>SPOT ME</T>
      <T x={60} y={75.500} fontSize={34} fontFamily={black} fill={sign.tealDeep} textAnchor="middle" letterSpacing={1}>GO 50</T>
      <Bolts pts={[[17, 36], [103, 36], [17, 85], [103, 85]]} />
    </G>
  ),
  bingo: (
    <G>
      <Rect x={10} y={8} width={100} height={104} rx={12} fill={sign.yellow} />
      <Rect x={14.500} y={12.500} width={91} height={95} rx={8.500} fill="none" stroke={K} strokeWidth={3} />
      <T x={60} y={33.500} fontSize={19} fontFamily={black} fill={K} textAnchor="middle" letterSpacing={0.600}>BINGO</T>
      {[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <Rect key={`${r}${c}`} x={22 + c * 26} y={39 + r * 21.500} width={23} height={18.500} rx={3.600} fill="#FFF" />))}
      {[0, 1, 2].map((i) => <Circle key={i} cx={33.500 + i * 26} cy={48.250 + i * 21.500} r={8} fill={sign.red} />)}
      <Path d="M54 93.500 Q59.500 82 65 93.500 M85.500 46 V54 M82 49 H89 M28 88 L33.500 82 L39 88 V95 H28 Z M80 74 H91 M85.500 66 L91 74 H80 Z M56 44 H63 V52 H56 Z" stroke="#9AA5A2" strokeWidth={2.200} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    </G>
  ),
  alphabet: (
    <G>
      <Path d="M55 6 Q60 2 65 6 L109 40 Q113 43 113 48 V104 Q113 112 105 112 H15 Q7 112 7 104 V48 Q7 43 11 40 Z" fill={sign.lime} />
      <Path d="M57 11.500 Q60 9 63 11.500 L105 44 Q108 46 108 50 V102 Q108 107 103 107 H17 Q12 107 12 102 V50 Q12 46 15 44 Z" fill="none" stroke={K} strokeWidth={3.600} />
      <T x={60} y={86} fontSize={39} fontFamily={black} fill={K} textAnchor="middle" letterSpacing={-0.500}>A–Z</T>
    </G>
  ),
  marquee: (
    <G>
      <Path d="M18 8 Q74 -4 110 26 L118 20 L116 52 L88 40 L97 35 Q70 14 22 26 Z" fill={sign.red} />
      {[[30, 14.500], [47, 13], [64, 15.500], [80, 21.500], [95, 30]].map(([x, y]) => <Circle key={x} cx={x} cy={y} r={3} fill="#FFE79A" />)}
      <Rect x={6} y={42} width={104} height={62} rx={6} fill="#2B3A67" />
      <Rect x={11} y={47} width={94} height={52} rx={3} fill="#FFFDF2" />
      <Path d="M11 73 H105 M11 71 H105" stroke="#D9D4C0" strokeWidth={1.400} />
      <T x={58} y={69} fontSize={20} fontFamily={black} fill={K} textAnchor="middle" letterSpacing={2}>MOLTE</T>
      <T x={33} y={93.500} fontSize={17} fontFamily={black} fill={sign.red} textAnchor="middle" transform="rotate(-10 33 88)">P</T>
      <T x={52} y={93.500} fontSize={17} fontFamily={black} fill={sign.red} textAnchor="middle">O</T>
      <T x={70} y={93.500} fontSize={17} fontFamily={black} fill={sign.red} textAnchor="middle" transform="rotate(9 70 88)">L</T>
      <T x={87} y={93.500} fontSize={17} fontFamily={black} fill={sign.red} textAnchor="middle">O</T>
    </G>
  ),
  shapes: (
    <G>
      <Rect x={9} y={9} width={102} height={102} rx={14} fill={sign.pink} />
      <Rect x={14} y={14} width={92} height={92} rx={10} fill="none" stroke={K} strokeWidth={3.600} />
      <Path d={texas} fill={K} transform="translate(22 22) scale(0.38)" />
    </G>
  ),
  daily: (
    <G>
      <Rect x={3} y={26} width={114} height={70} rx={10} fill={sign.orange} />
      <Rect x={8} y={31} width={104} height={60} rx={6.500} fill="none" stroke={K} strokeWidth={3.400} />
      <T x={60} y={55} fontSize={21} fontFamily={black} fill={K} textAnchor="middle" letterSpacing={0.500}>DETOUR</T>
      <Path d="M22 74 H84" stroke={K} strokeWidth={9} />
      <Path d="M80 61 L101 74 L80 87 Z" fill={K} stroke={K} strokeWidth={2} strokeLinejoin="round" />
    </G>
  ),
  visor: (
    <G>
      <Path d="M20 8 H100 M34 8 V24 M86 8 V24" stroke="#8B9694" strokeWidth={6} strokeLinecap="round" />
      <Rect x={2} y={22} width={116} height={74} rx={15} fill="#47286C" />
      <Rect x={2} y={19} width={116} height={73} rx={15} fill="#6A3F9C" />
      <Rect x={8} y={25} width={104} height={61} rx={10} fill="none" stroke="#FFF" strokeWidth={2.800} />
      <Path d="M31 56 Q31 46 40 46 Q49 46 49 53 Q49 58 43 60 Q40 61.500 40 65" stroke="#FFC91F" strokeWidth={6} strokeLinecap="round" fill="none" />
      <Circle cx={40} cy={73.500} r={3.700} fill="#FFC91F" />
      <Path d="M61 47 H98 M61 57 H98 M61 67 H84" stroke="#FFF" strokeWidth={5.500} strokeLinecap="round" />
    </G>
  ),
  overheat: (
    <G>
      <Path d="M30 30 Q18 20 28 11 Q36 4 28 -2 M60 24 Q48 14 58 5 M90 30 Q78 20 88 11 Q96 4 88 -2" stroke="#FFF" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.9} />
      <Path d="M6 96 Q6 34 60 34 Q114 34 114 96 Q114 106 104 106 H16 Q6 106 6 96 Z" fill="#20282B" />
      <Path d="M11 94 Q11 39 60 39 Q109 39 109 94 Q109 101 102 101 H18 Q11 101 11 94 Z" fill="none" stroke="#FFF" strokeWidth={2.800} />
      <Path d="M23 90 A37 37 0 0 1 60 53" stroke="#4DB3E6" strokeWidth={9} fill="none" />
      <Path d="M60 53 A37 37 0 0 1 86 64" stroke="#FFC91F" strokeWidth={9} fill="none" />
      <Path d="M86 64 A37 37 0 0 1 97 90" stroke={sign.red} strokeWidth={9} fill="none" />
      <Path d="M60 90 L84 71" stroke="#FFF" strokeWidth={6} strokeLinecap="round" />
      <Circle cx={60} cy={90} r={7.500} fill="#FFF" />
    </G>
  ),
  trunk: (
    <G>
      <Path d="M20 34 L30 8 Q32 4 37 4 H83 Q88 4 90 8 L100 34 Z" fill="#8A5E3B" />
      <Path d="M29 31 L37 11 H83 L91 31 Z" fill="#5F3D23" />
      <G transform="rotate(-8 40 46)"><Rect x={24} y={28} width={32} height={30} rx={4} fill={sign.teal} /><Rect x={34} y={22} width={12} height={8} rx={3} fill="none" stroke={sign.tealDeep} strokeWidth={3} /></G>
      <Circle cx={74} cy={42} r={16} fill={sign.red} /><Path d="M59 38 Q74 46 89 38 M70 27 Q66 42 70 58" stroke="#FFF" strokeWidth={3} fill="none" />
      <Path d="M92 24 L100 50 H84 Z" fill={sign.yellow} />
      <Path d="M6 56 Q6 50 12 50 H108 Q114 50 114 56 V96 Q114 104 106 104 H14 Q6 104 6 96 Z" fill="#8A5E3B" />
      <Path d="M11 58 Q11 55 14 55 H106 Q109 55 109 58 V94 Q109 99 104 99 H16 Q11 99 11 94 Z" fill="none" stroke="#FFF" strokeWidth={2.600} />
      <Rect x={16} y={66} width={16} height={11} rx={3} fill={sign.red} /><Rect x={88} y={66} width={16} height={11} rx={3} fill={sign.red} />
      <Rect x={41} y={72} width={38} height={18} rx={3} fill="#FFF" />
      <T x={60} y={86.500} fontSize={14} fontFamily={black} fill={K} textAnchor="middle">PACK</T>
    </G>
  ),
  ballpark: (
    <G>
      <Rect x={4} y={22} width={112} height={78} rx={11} fill={sign.greenLit} />
      <Rect x={9} y={27} width={102} height={68} rx={7.500} fill="none" stroke="#FFF" strokeWidth={3} />
      {['4', '2', '?'].map((d, i) => (
        <G key={d}><Rect x={20 + i * 28} y={35} width={24} height={32} rx={4} fill={i === 2 ? sign.yellow : '#12181A'} /><T x={32 + i * 28} y={60} fontSize={25} fontFamily={black} fill={i === 2 ? K : '#FFF'} textAnchor="middle">{d}</T></G>
      ))}
      <Path d="M20 84 H100 M20 78 V90 M36 80 V88 M52 80 V88 M68 80 V88 M84 80 V88 M100 78 V90" stroke="#FFF" strokeWidth={3} strokeLinecap="round" />
      <Path d="M71 72 L79 72 L75 81 Z" fill={sign.yellow} stroke={sign.yellow} strokeWidth={3} strokeLinejoin="round" />
    </G>
  ),
  signs: (
    <G>
      <Path d="M54.500 5.500 Q60 0 65.500 5.500 L114.500 54.500 Q120 60 114.500 65.500 L65.500 114.500 Q60 120 54.500 114.500 L5.500 65.500 Q0 60 5.500 54.500 Z" fill="#FF9F1C" />
      <Path d="M56.500 11.500 Q60 8 63.500 11.500 L108.500 56.500 Q112 60 108.500 63.500 L63.500 108.500 Q60 112 56.500 108.500 L11.500 63.500 Q8 60 11.500 56.500 Z" fill="none" stroke={K} strokeWidth={4} />
      <Path d="M60 32 L98 49 L60 66 L22 49 Z" fill={K} stroke={K} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M38 61 V74 Q60 88 82 74 V61 L60 71 Z" fill={K} />
      <Path d="M91 52 V74" stroke={K} strokeWidth={4} strokeLinecap="round" /><Circle cx={91} cy={77} r={4.600} fill={K} />
    </G>
  ),
  slowlane: (
    <G>
      <Rect x={5} y={14} width={110} height={92} rx={13} fill="#31507A" />
      <Rect x={10} y={19} width={100} height={82} rx={9} fill="none" stroke="#FFF" strokeWidth={3} />
      <Path d="M92 30 A11 11 0 1 0 99 46 A9.500 9.500 0 0 1 92 30 Z" fill="#FFE27A" />
      <Path d="M36 84 Q34 74 42 73 H50 V84 Z M68 84 V73 H78 Q84 76 82 84 Z" fill="#8DB368" />
      <Path d="M34 70 Q20 66 19 55 Q20 44 30 46 Q39 48 39 64 Z" fill="#8DB368" /><Circle cx={28} cy={54} r={2.800} fill={K} /><Path d="M21 60 Q25 64 30 62" stroke={K} strokeWidth={2} strokeLinecap="round" fill="none" />
      <Path d="M31 74 Q34 40 62 40 Q90 42 91 74 Z" fill="#D9A441" /><Path d="M45 69 L51 54 H70 L77 69 Z M55 49 L62 44 L69 49 Z" fill="#7A5230" /><Path d="M28 73 H93 Q93 80 86 80 H35 Q28 80 28 73 Z" fill="#7A5230" />
      <Path d="M24 92 H96" stroke="#FFC91F" strokeWidth={4} strokeDasharray="14 9" />
    </G>
  ),
  cows: (
    <G>
      <Rect x={5} y={14} width={110} height={92} rx={13} fill="#5E9E3F" />
      <Rect x={10} y={19} width={100} height={82} rx={9} fill="none" stroke="#FFF" strokeWidth={3} />
      <Path d="M34 40 Q22 38 21 29 Q32 28 40 35 M86 40 Q98 38 99 29 Q88 28 80 35" fill="#FFF" stroke={K} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M36 44 Q36 30 60 30 Q84 30 84 44 Q84 58 79 70 Q76 90 60 90 Q44 90 41 70 Q36 58 36 44 Z" fill="#FFF" stroke={K} strokeWidth={3} />
      <Path d="M38 40 Q42 31 56 31.500 Q58 46 48 55 Q39 54 38 40 Z" fill={K} />
      <Path d="M40.500 72 Q46 64 60 64 Q74 64 79.500 72 Q76 88.500 60 88.500 Q44 88.500 40.500 72 Z" fill="#F4A7B4" />
      <Circle cx={53} cy={76} r={2.800} fill="#B8566B" /><Circle cx={67} cy={76} r={2.800} fill="#B8566B" />
      <Circle cx={49} cy={52} r={3.600} fill="#FFF" /><Circle cx={49} cy={52} r={2} fill={K} /><Circle cx={71} cy={52} r={3.600} fill={K} />
    </G>
  ),
};

/** The road sign that stands for a game. */
export const GameSign = React.memo(function GameSign({ id, size = 120 }: { id: GameId; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="-3 -3 126 126">
      {faces[id]}
    </Svg>
  );
});
