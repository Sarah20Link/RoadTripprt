import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect, Text as T } from 'react-native-svg';
import { sign } from '../theme/colors';

const K = '#1A1F1D';
const F = 'Overpass_900Black';

/** One small thing from every town on Route 66. Each stands on the bottom edge of a 64 by 64 box. */
const art: Record<string, React.ReactElement> = {
  chicago: (
    <G>
      <Rect x={29} y={34} width={6} height={30} fill="#8B9694" /><Rect x={33} y={34} width={2} height={30} fill="#6C7674" />
      <Rect x={9} y={6} width={46} height={34} rx={5} fill={sign.brown} /><Rect x={12} y={9} width={40} height={28} rx={3} fill="none" stroke="#FFF" strokeWidth={1.800} />
      <T x={32} y={21} fontSize={9} fontFamily={F} fill="#FFF" textAnchor="middle">BEGIN</T><T x={32} y={34} fontSize={13} fontFamily={F} fill="#FFC91F" textAnchor="middle">66</T>
    </G>
  ),
  pontiac: (
    <G>
      <Path d="M5 32 Q5 22 14 22 H42 V56 H5 Z" fill="#FFC22E" /><Path d="M42 34 H54 Q60 35 60 42 V56 H42 Z" fill="#FFC22E" /><Path d="M5 47 H60 V56 H5 Z" fill="#D99300" />
      <Path d="M10 28 H17 V37 H10 Z M20 28 H27 V37 H20 Z M30 28 H37 V37 H30 Z" fill="#BFE6F2" /><Path d="M5 42 H60" stroke={K} strokeWidth={2} />
      <Path d="M12 22 V15 H20 V22 M26 22 V17 H34 V22" fill="#8A5E3B" /><Path d="M21 11 q4 -3 0 -6 q-3 -3 1 -5" stroke="#B9C2C0" strokeWidth={2.400} fill="none" strokeLinecap="round" />
      <Circle cx={17} cy={57} r={6.500} fill="#23282B" /><Circle cx={49} cy={57} r={6.500} fill="#23282B" /><Circle cx={17} cy={57} r={2.500} fill="#A9B4B9" /><Circle cx={49} cy={57} r={2.500} fill="#A9B4B9" />
    </G>
  ),
  springfield: (
    <G transform="rotate(14 32 60)">
      <Rect x={30} y={42} width={4.500} height={22} rx={2} fill="#E8C48B" />
      <Rect x={20} y={3} width={24} height={44} rx={12} fill="#C97A2B" /><Path d="M24 14 Q24 6 32 6" stroke="#F0B062" strokeWidth={3.500} strokeLinecap="round" fill="none" />
      <Path d="M27 12 Q40 15 28 21 Q40 25 28 31 Q39 34 31 40" stroke="#FFD23E" strokeWidth={4} strokeLinecap="round" fill="none" />
    </G>
  ),
  stlouis: (
    <G>
      <Path d="M14 10 H50 L45 54 Q32 60 19 54 Z" fill="#FFE27A" /><Path d="M15.600 24 H48.400 L46.800 38 H17.200 Z" fill={sign.red} /><Path d="M42 10 H50 L45 54 Q42 56 38 57 Z" fill={K} opacity={0.09} />
      <Path d="M18 55 Q32 61 46 55 Q46 62 32 63 Q18 62 18 55 Z" fill="#FFE9A8" /><Path d="M12 7 Q32 2 52 7 V12 Q32 7 12 12 Z" fill="#E3B93A" />
      <Path d="M36 58 L49 64" stroke="#FFC91F" strokeWidth={4} strokeLinecap="round" />
    </G>
  ),
  galena: (
    <G>
      <Path d="M4 40 H34 V54 H4 Z" fill="#8A4B2A" /><Path d="M32 24 H47 L53 38 H60 V54 H32 Z" fill="#A65C34" /><Path d="M36 28 H45 L49 38 H36 Z" fill="#BFE6F2" />
      <Path d="M8 40 L24 14 M24 14 L26 40" stroke="#6C7674" strokeWidth={4} strokeLinecap="round" /><Path d="M24 14 H12 V24" stroke="#6C7674" strokeWidth={2} fill="none" /><Path d="M12 24 q-4 5 1 6 q4 0 3 -4" stroke="#6C7674" strokeWidth={2.400} fill="none" strokeLinecap="round" />
      <Circle cx={41} cy={21} r={3} fill="#FFB02E" /><Path d="M10 46 H18 M38 44 H44 M50 48 H56" stroke="#D08A5C" strokeWidth={2.600} strokeLinecap="round" />
      <Circle cx={15} cy={56} r={7} fill="#23282B" /><Circle cx={49} cy={56} r={7} fill="#23282B" /><Circle cx={15} cy={56} r={2.600} fill="#A9B4B9" /><Circle cx={49} cy={56} r={2.600} fill="#A9B4B9" />
    </G>
  ),
  tulsa: (
    <G>
      <Path d="M4 44 Q4 22 28 22 Q46 22 50 38 Q56 38 56 26 Q48 24 47 16 Q55 15 58 21 Q61 14 64 16 Q66 24 60 27 Q63 62 38 62 H16 Q4 60 4 44 Z" fill="#3E9BD6" />
      <Path d="M4 46 H34 Q34 56 26 62 H16 Q4 60 4 46 Z" fill="#DFF1F8" /><Path d="M4 46 H33" stroke="#1F6A9C" strokeWidth={2.600} strokeLinecap="round" />
      <Circle cx={18} cy={36} r={4} fill="#FFF" /><Circle cx={17} cy={36.500} r={2.200} fill={K} /><Path d="M10 24 H24 L22 16 H12 Z" fill={sign.red} /><Path d="M8 24 H27" stroke={sign.redDeep} strokeWidth={3} strokeLinecap="round" />
    </G>
  ),
  arcadia: (
    <G>
      <Path d="M8 36 H56 V62 H8 Z" fill={sign.red} /><Path d="M42 36 H56 V62 H42 Z" fill="#000" opacity={0.14} /><Path d="M4 38 Q8 10 32 8 Q56 10 60 38 Q32 44 4 38 Z" fill="#7F8C8A" /><Path d="M32 8 Q48 14 51 39 Q56 39 60 38 Q56 10 32 8 Z" fill="#65716F" />
      <Path d="M28 9 Q28 3 32 3 Q36 3 36 9 Z" fill="#E9EEF0" /><Path d="M25 62 V48 H39 V62 Z" fill="#FFF7E8" /><Path d="M25 48 L39 62 M39 48 L25 62" stroke={sign.red} strokeWidth={2} /><Rect x={13} y={46} width={7} height={7} fill="#FFF7E8" /><Rect x={44} y={46} width={7} height={7} fill="#FFF7E8" />
    </G>
  ),
  amarillo: (
    <G>
      <G transform="rotate(16 30 62)">
        <Path d="M20 8 L26 2 V20 H20 Z M44 2 L50 8 V20 H44 Z" fill={sign.teal} /><Path d="M18 14 H52 V64 H18 Z" fill={sign.pink} /><Path d="M18 26 H52 L46 38 H24 Z" fill={sign.yellow} /><Path d="M24 42 H46 V56 H24 Z" fill="#BFE6F2" />
        <Circle cx={23} cy={18} r={2.600} fill={sign.red} /><Circle cx={47} cy={18} r={2.600} fill={sign.red} /><Path d="M28 18 q4 6 8 0 t6 2" stroke="#6A3F9C" strokeWidth={3} fill="none" strokeLinecap="round" /><Path d="M20 46 q3 8 -1 14 M50 44 q-4 8 1 16" stroke={sign.greenLit} strokeWidth={3} fill="none" strokeLinecap="round" />
      </G>
      <Path d="M2 64 Q14 54 30 57 Q48 54 62 64 Z" fill="#C9995B" />
    </G>
  ),
  tucumcari: (
    <G>
      <Circle cx={46} cy={14} r={9} fill="none" stroke="#E0A92E" strokeWidth={4.500} /><Path d="M39 21 L24 38 M31 30 L36 35 M26 36 L31 41" stroke="#E0A92E" strokeWidth={4.500} strokeLinecap="round" />
      <Path d="M44 23 L26 40" stroke="#B9C2C0" strokeWidth={1.600} /><Path d="M20 34 L36 48 L22 64 L6 50 Z" fill="#2E6FDB" strokeLinejoin="round" stroke="#2E6FDB" strokeWidth={4} />
      <Path d="M12 50 Q19 50 21 46 Q24 44 26 46 L30 46 L26 49 Q25 54 18 55 L12 58 L15 53 Z" fill="#FFF" />
    </G>
  ),
  albuquerque: (
    <G>
      <Path d="M32 2 Q54 2 54 22 Q54 36 38 47 H26 Q10 36 10 22 Q10 2 32 2 Z" fill={sign.red} /><Path d="M32 2 Q42 4 42 22 Q42 36 35 47 H29 Q22 36 22 22 Q22 4 32 2 Z" fill="#FFC91F" /><Path d="M32 2 Q36 8 36 22 Q36 36 33.500 47 H30.500 Q28 36 28 22 Q28 8 32 2 Z" fill={sign.teal} />
      <Path d="M26 47 L28 54 M38 47 L36 54" stroke={K} strokeWidth={1.600} /><Rect x={26} y={54} width={12} height={9} rx={2} fill="#A8733F" /><Path d="M26 58 H38" stroke="#7E532A" strokeWidth={1.600} />
    </G>
  ),
  holbrook: (
    <G>
      <Path d="M32 8 L56 62 H8 Z" fill="#FFFBF0" /><Path d="M32 8 L56 62 H42 Z" fill={K} opacity={0.1} /><Path d="M27 4 L32 12 L37 4" stroke="#8A5E3B" strokeWidth={2.600} strokeLinecap="round" fill="none" />
      <Path d="M17.500 40 L22 45 L27 40 L32 45 L37 40 L42 45 L46.500 40" stroke={sign.red} strokeWidth={3} fill="none" strokeLinejoin="round" /><Path d="M27 62 V52 Q32 47 37 52 V62 Z" fill={sign.teal} /><Circle cx={34.500} cy={57} r={1.200} fill="#FFF" />
    </G>
  ),
  flagstaff: (
    <G>
      <Path d="M16 16 H48 Q54 20 54 28 V54 Q54 63 45 63 H19 Q10 63 10 54 V28 Q10 20 16 16 Z" fill="#17335C" /><Path d="M10 48 Q32 42 54 48 V54 Q54 63 45 63 H19 Q10 63 10 54 Z" fill="#24507A" />
      <Rect x={14} y={5} width={36} height={11} rx={3.500} fill="#C98B4E" /><Path d="M14 11 H50" stroke="#9A6430" strokeWidth={2} />
      {[[21, 28, 2], [34, 25, 2.800], [44, 34, 1.800], [28, 40, 2.300], [40, 47, 2.200], [19, 50, 1.600], [30, 55, 1.700]].map(([x, y, r]) => <Path key={`${x}`} d={`M${x} ${y - r * 1.900} L${x + r * 0.600} ${y - r * 0.600} L${x + r * 1.900} ${y} L${x + r * 0.600} ${y + r * 0.600} L${x} ${y + r * 1.900} L${x - r * 0.600} ${y + r * 0.600} L${x - r * 1.900} ${y} L${x - r * 0.600} ${y - r * 0.600} Z`} fill="#FFE27A" />)}
      <Path d="M15 26 V50" stroke="#FFF" strokeWidth={3} strokeLinecap="round" opacity={0.35} />
    </G>
  ),
  seligman: (
    <G>
      <Circle cx={32} cy={7} r={5.500} fill="#E0A92E" /><Rect x={20} y={11} width={24} height={8} rx={3} fill="#A9B4B9" /><Rect x={20} y={55} width={24} height={9} rx={3} fill="#A9B4B9" />
      <Rect x={22} y={18} width={20} height={38} fill="#FFF" /><Path d="M22 26 L42 18 V25 L22 33 Z M22 48 L42 40 V47 L22 55 Z" fill={sign.red} /><Path d="M22 37 L42 29 V36 L22 44 Z" fill={sign.blue} /><Rect x={36} y={18} width={6} height={38} fill={K} opacity={0.1} />
    </G>
  ),
  oatman: (
    <G>
      <Path d="M18 34 H48 Q54 36 54 44 V63 H48 V50 H28 V63 H22 V48 Q17 44 18 34 Z" fill="#9A8B7C" /><Path d="M54 40 Q60 44 58 54" stroke="#6E6156" strokeWidth={3} strokeLinecap="round" fill="none" />
      <Path d="M18 6 Q12 8 15 21 L20 21 Z M27 5 Q32 9 26 21 L22 21 Z" fill="#9A8B7C" /><Path d="M12 22 Q22 14 30 22 Q31 34 24 44 Q19 48 13 45 Q8 42 10 34 Z" fill="#9A8B7C" /><Path d="M10 37 Q8 45 14 46 Q21 47 23 41 Q18 35 10 37 Z" fill="#E9DFD2" />
      <Circle cx={18} cy={29} r={2.300} fill={K} /><Path d="M28 20 Q36 24 36 35" stroke="#6E6156" strokeWidth={4} strokeLinecap="round" fill="none" /><Path d="M32 34 H46 V44 H32 Z" fill={sign.red} /><Path d="M32 39 H46" stroke="#FFC91F" strokeWidth={2.400} />
    </G>
  ),
  orogrande: (
    <G>
      <Path d="M27 4 H37 V20 Q47 25 47 36 V57 Q47 63 41 63 H23 Q17 63 17 57 V36 Q17 25 27 20 Z" fill="#2E6FDB" /><Path d="M40 23 Q47 27 47 36 V57 Q47 63 41 63 H38 Q42 45 40 23 Z" fill="#1E4C9C" /><Rect x={25} y={2} width={14} height={6} rx={2} fill="#5E97F0" />
      <Path d="M22 36 Q22 29 27 26" stroke="#BFD8FF" strokeWidth={3.500} strokeLinecap="round" fill="none" /><Path d="M22 44 V52" stroke="#BFD8FF" strokeWidth={3.500} strokeLinecap="round" />
    </G>
  ),
  santamonica: (
    <G>
      <Path d="M32 62 L24 58 Q4 44 6 26 Q9 9 32 7 Q55 9 58 26 Q60 44 40 58 Z" fill="#FFB59A" /><Path d="M32 60 V12 M29 59 L18 14 M35 59 L46 14 M26 58 L9 24 M38 58 L55 24" stroke="#EE8367" strokeWidth={2.600} strokeLinecap="round" /><Path d="M22 56 H42 L45 63 H19 Z" fill="#EE8367" /><Ellipse cx={22} cy={20} rx={5} ry={3} fill="#FFF" opacity={0.45} transform="rotate(-30 22 20)" />
    </G>
  ),
};

export const Souvenir = React.memo(function Souvenir({ id, size = 64 }: { id: string; size?: number }) {
  return <Svg width={size} height={size} viewBox="-2 -2 68 68">{art[id]}</Svg>;
});
