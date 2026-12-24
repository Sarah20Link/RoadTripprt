import React from 'react';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

/** Animals that turn up beside the home road, a different one every day. Each stands on the bottom of a 60 by 60 box. */
export const visitors = [
  { id: 'rabbit', name: 'A jackrabbit', says: 'It wiggles its nose at you.' },
  { id: 'raccoon', name: 'A raccoon', says: 'It’s after your snacks.' },
  { id: 'armadillo', name: 'An armadillo', says: 'It nods, very politely.' },
  { id: 'roadrunner', name: 'A roadrunner', says: 'It slowed down just for you.' },
  { id: 'turtle', name: 'A box turtle', says: 'It left home on Tuesday.' },
  { id: 'fox', name: 'A fox', says: 'It winks. You’re sure of it.' },
  { id: 'owl', name: 'A burrowing owl', says: 'It has been watching you first.' },
] as const;
export type VisitorId = (typeof visitors)[number]['id'];

const K = '#22282B';
const Eye = ({ x, y, r = 2.4 }: { x: number; y: number; r?: number }) => <G><Circle cx={x} cy={y} r={r} fill={K} /><Circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.35} fill="#FFF" /></G>;

const art: Record<VisitorId, React.ReactElement> = {
  rabbit: (
    <G>
      <Path d="M22 24 Q14 2 20 1 Q27 2 28 22 Z M32 22 Q34 0 41 2 Q46 5 37 25 Z" fill="#C9A77C" /><Path d="M22.500 20 Q18 6 20.500 5 Q24 7 25.500 20 Z M34.500 20 Q37 6 40 6 Q41 9 36.500 21 Z" fill="#F0B7A8" />
      <Path d="M16 58 Q12 40 24 36 H36 Q48 40 44 58 Z" fill="#C9A77C" /><Circle cx={30} cy={30} r={13} fill="#D6B68C" /><Ellipse cx={30} cy={50} rx={8} ry={8} fill="#F6EAD8" /><Path d="M14 58 Q14 52 21 52 Q27 53 26 58 Z M34 58 Q33 53 39 52 Q46 52 46 58 Z" fill="#B8936A" />
      <Eye x={24.500} y={28} /><Eye x={35.500} y={28} /><Path d="M28 34 H32 L30 36.500 Z" fill="#E07F78" /><Path d="M30 36.500 V39" stroke={K} strokeWidth={1.300} />
    </G>
  ),
  raccoon: (
    <G>
      <Path d="M44 54 Q60 52 56 36 Q54 30 49 34 Q52 44 42 48 Z" fill="#8E979A" /><Path d="M55 34 L49 38 M57 42 L50 43 M54 50 L48 47" stroke="#3A4246" strokeWidth={3.400} />
      <Path d="M15 58 Q12 40 22 36 H38 Q48 40 45 58 Z" fill="#8E979A" /><Ellipse cx={30} cy={51} rx={8} ry={7} fill="#D4DADB" /><Path d="M14 20 L15 8 L25 13 Z M46 20 L45 8 L35 13 Z" fill="#5B6468" />
      <Path d="M10 27 Q14 11 30 11 Q46 11 50 27 Q42 41 30 41 Q18 41 10 27 Z" fill="#A9B2B5" /><Path d="M11 28 Q18 20 27 25 Q27 33 20 34 Q14 33 11 28 Z M49 28 Q42 20 33 25 Q33 33 40 34 Q46 33 49 28 Z" fill="#3A4246" /><Path d="M24 34 Q30 27 36 34 Q34 41 30 41 Q26 41 24 34 Z" fill="#F1F4F4" />
      <Circle cx={21} cy={28} r={3} fill="#FFF" /><Circle cx={39} cy={28} r={3} fill="#FFF" /><Eye x={21.500} y={28.500} r={1.900} /><Eye x={38.500} y={28.500} r={1.900} /><Ellipse cx={30} cy={34} rx={2.600} ry={1.900} fill={K} />
    </G>
  ),
  armadillo: (
    <G>
      <Path d="M50 48 Q60 48 59 58" stroke="#A98F7C" strokeWidth={3.500} strokeLinecap="round" fill="none" /><Path d="M18 58 V48 M26 58 V50 M42 58 V50 M48 58 V48" stroke="#8A7261" strokeWidth={5} strokeLinecap="round" />
      <Path d="M14 48 Q14 22 34 22 Q54 22 54 48 Q34 56 14 48 Z" fill="#B79E8A" /><Path d="M24 25 Q20 38 22 51 M31 22 Q28 38 29 53 M38 22 Q38 38 37 53 M45 26 Q47 38 45 51" stroke="#8A7261" strokeWidth={2.200} fill="none" />
      <Path d="M20 34 Q18 24 14 27 L13 35 Z" fill="#D9BBA8" /><Path d="M20 36 Q12 30 7 38 Q1 46 3 49 Q8 51 18 47 Z" fill="#C9AF9B" /><Eye x={11} y={40} r={2} /><Circle cx={3.500} cy={47} r={1.700} fill={K} />
    </G>
  ),
  roadrunner: (
    <G>
      <Path d="M28 44 V57 H34 M36 44 L40 57 H46" stroke="#C98B4E" strokeWidth={2.600} fill="none" strokeLinecap="round" strokeLinejoin="round" /><Path d="M40 34 L60 12 L57 26 L44 42 Z" fill="#4A5C66" />
      <Path d="M16 24 Q24 26 30 28 Q46 30 46 38 Q42 48 30 47 Q18 44 18 32 Z" fill="#7C8E97" /><Path d="M28 32 Q42 32 44 39 Q36 44 28 40 Z" fill="#4A5C66" /><Path d="M19 34 Q22 42 30 46 Q22 45 19 40 Z" fill="#E8E2D4" />
      <Path d="M20 10 L34 5 L28 11 L35 12 L26 17 Z" fill="#4A5C66" /><Circle cx={20} cy={18} r={8.500} fill="#7C8E97" /><Path d="M12 17 L-1 21 L12 23 Z" fill="#3A4246" /><Path d="M20 16 H28" stroke={'#F47A1F'} strokeWidth={3.200} strokeLinecap="round" /><Eye x={18} y={16.500} />
    </G>
  ),
  turtle: (
    <G>
      <Path d="M18 58 Q16 50 22 48 H28 V58 Z M40 58 V48 H48 Q52 52 50 58 Z" fill="#7FA35B" /><Path d="M16 44 Q6 40 5 32 Q6 24 13 25 Q20 27 20 40 Z" fill="#8DB368" /><Eye x={11} y={31} r={2.200} /><Path d="M6 36 Q9 39 13 37" stroke={K} strokeWidth={1.500} fill="none" strokeLinecap="round" />
      <Path d="M12 48 Q14 22 36 22 Q58 24 58 48 Z" fill="#7A5230" /><Path d="M24 44 L28 32 H42 L47 44 Z M31 28 L36 24 L42 28 Z" fill="#D9A441" /><Path d="M17 44 L23 32 L20 45 Z M53 44 L47 33 L51 45 Z" fill="#D9A441" /><Path d="M10 47 H59 Q59 53 54 53 H15 Q10 53 10 47 Z" fill="#5F3D23" />
    </G>
  ),
  fox: (
    <G>
      <Path d="M42 56 Q62 54 58 34 Q54 26 48 34 Q50 44 40 48 Z" fill="#E8762B" /><Path d="M58 34 Q54 26 48 34 Q49 39 47 42 Q54 42 58.500 40 Z" fill="#FFF7E8" />
      <Path d="M18 58 Q14 42 24 36 H36 Q46 42 42 58 Z" fill="#E8762B" /><Path d="M24 58 Q22 44 30 40 Q38 44 36 58 Z" fill="#FFF7E8" /><Path d="M12 24 L13 5 L25 15 Z M48 24 L47 5 L35 15 Z" fill="#C95B17" />
      <Path d="M10 24 Q18 12 30 13 Q42 12 50 24 Q42 38 30 42 Q18 38 10 24 Z" fill="#F08A3C" /><Path d="M10 24 Q20 24 30 42 Q18 38 10 24 Z M50 24 Q40 24 30 42 Q42 38 50 24 Z" fill="#FFF7E8" />
      <Eye x={23} y={25} /><Path d="M34 26 Q37 23 40 26" stroke={K} strokeWidth={2.200} strokeLinecap="round" fill="none" /><Ellipse cx={30} cy={39.500} rx={3} ry={2.300} fill={K} />
    </G>
  ),
  owl: (
    <G>
      <Path d="M24 50 V58 M36 50 V58" stroke="#E3C48F" strokeWidth={4} strokeLinecap="round" /><Path d="M14 30 Q14 10 30 10 Q46 10 46 30 V38 Q44 54 30 54 Q16 54 14 38 Z" fill="#A07A50" /><Path d="M20 38 Q30 32 40 38 Q38 52 30 52 Q22 52 20 38 Z" fill="#F0E2C8" />
      <Path d="M24 41 H28 M32 41 H36 M27 46 H33" stroke="#A07A50" strokeWidth={2.200} strokeLinecap="round" /><Path d="M14 32 Q10 44 18 50 Q17 40 18 34 Z M46 32 Q50 44 42 50 Q43 40 42 34 Z" fill="#7D5C39" />
      <Circle cx={23} cy={24} r={7} fill="#FFF7E8" /><Circle cx={37} cy={24} r={7} fill="#FFF7E8" /><Circle cx={23} cy={24} r={5} fill="#FFD23E" /><Circle cx={37} cy={24} r={5} fill="#FFD23E" /><Eye x={23} y={24} r={2.600} /><Eye x={37} y={24} r={2.600} /><Path d="M28 28 H32 L30 33 Z" fill="#D98A12" /><Path d="M16 17 L28 20 M44 17 L32 20" stroke="#7D5C39" strokeWidth={2.600} strokeLinecap="round" />
    </G>
  ),
};

export const VisitorArt = React.memo(function VisitorArt({ id, size }: { id: VisitorId; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="-2 0 64 62">
      <Ellipse cx={31} cy={58.500} rx={21} ry={2.600} fill="#000" opacity={0.18} />
      {art[id]}
    </Svg>
  );
});
