import Svg, { Circle, Path } from 'react-native-svg';

const paths = {
  back: 'M15 5 L8 12 L15 19',
  next: 'M9 5 L16 12 L9 19',
  close: 'M6 6 L18 18 M18 6 L6 18',
  check: 'M5 12.500 L10 17.500 L19.500 7',
  plus: 'M12 5 V19 M5 12 H19',
  minus: 'M5 12 H19',
  speaker: 'M4 9.500 V14.500 H7.500 L12.500 18.500 V5.500 L7.500 9.500 Z M16 9 Q18 12 16 15 M18.800 6.500 Q22.500 12 18.800 17.500',
  mute: 'M4 9.500 V14.500 H7.500 L12.500 18.500 V5.500 L7.500 9.500 Z M16.500 9.500 L21.500 14.500 M21.500 9.500 L16.500 14.500',
  phone: 'M8 3.500 H16 Q17.500 3.500 17.500 5 V19 Q17.500 20.500 16 20.500 H8 Q6.500 20.500 6.500 19 V5 Q6.500 3.500 8 3.500 Z M11 17.500 H13',
  phones: 'M4.500 6 H10.500 Q12 6 12 7.500 V18.500 Q12 20 10.500 20 H4.500 Q3 20 3 18.500 V7.500 Q3 6 4.500 6 Z M15 4 H19.500 Q21 4 21 5.500 V16.500 Q21 18 19.500 18 H16',
  person: 'M12 12 A4 4 0 1 0 12 4 A4 4 0 0 0 12 12 Z M4.500 20 Q5 14.500 12 14.500 Q19 14.500 19.500 20',
  lock: 'M7 11 V8 Q7 3.500 12 3.500 Q17 3.500 17 8 V11 M6 11 H18 V20 H6 Z',
  gear: 'M3.500 8 H10.500 M16.500 8 H20.500 M13.500 11 A3 3 0 1 0 13.500 5 A3 3 0 0 0 13.500 11 Z M3.500 16 H6 M12 16 H20.500 M9 19 A3 3 0 1 0 9 13 A3 3 0 0 0 9 19 Z',
  play: 'M8 5 L19 12 L8 19 Z',
  hint: 'M9 18 H15 M10 21 H14 M8.500 15 Q6 13 6 9.500 Q6 4 12 4 Q18 4 18 9.500 Q18 13 15.500 15 Z',
  list: 'M4 6.500 H5 M9.500 6.500 H20 M4 12 H5 M9.500 12 H20 M4 17.500 H5 M9.500 17.500 H20',
  shuffle: 'M4 7 H8 L16 17 H20 M17 14 L20 17 L17 20 M4 17 H8 L10 14.500 M14 9.500 L16 7 H20 M17 4 L20 7 L17 10',
  flag: 'M6 21 V4 M6 5 H18 L15 9 L18 13 H6',
  edit: 'M5 19 L5.800 15 L15.500 5.300 L18.700 8.500 L9 18.200 Z M13.500 7.300 L16.700 10.500',
  search: 'M10.500 17 A6.500 6.500 0 1 0 10.500 4 A6.500 6.500 0 0 0 10.500 17 Z M15.300 15.300 L20 20',
  trash: 'M5 7 H19 M10 7 V4.500 H14 V7 M7 7 L8 20 H16 L17 7',
  road: 'M8 4 L4 20 M16 4 L20 20 M12 5 V8 M12 11 V14 M12 17 V20',
  group: 'M9 11 A3.500 3.500 0 1 0 9 4 A3.500 3.500 0 0 0 9 11 Z M2.500 19 Q3 13.500 9 13.500 Q15 13.500 15.500 19 M16 4.500 A3.300 3.300 0 0 1 16 10.800 M18 13.800 Q21.500 15 21.500 19',
  garage: 'M3 20 V9.500 L12 4 L21 9.500 V20 M7 20 V12 H17 V20 M7 16 H17',
  bolt: 'M13 3 L5.500 13.500 H11 L10 21 L18.500 10 H12.500 Z',
} as const;

export type IconName = keyof typeof paths | 'wheel';

export function Icon({ name, size = 24, color = '#1A1F1D', stroke = 2.4, fill = 'none' }: { name: IconName; size?: number; color?: string; stroke?: number; fill?: string }) {
  if (name === 'wheel') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Circle cx={12} cy={12} r={8.6} stroke={color} strokeWidth={stroke} fill="none" />
        <Circle cx={12} cy={12} r={2.2} fill={color} />
        <Path d="M4 10.500 H10 M14 10.500 H20 M12 14 V20" stroke={color} strokeWidth={stroke} />
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={paths[name]} stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" fill={name === 'play' ? color : fill} />
    </Svg>
  );
}
