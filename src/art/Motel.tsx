import React from 'react';
import Svg, { Ellipse, G, Path, Rect } from 'react-native-svg';

/** A one-story roadside motel with the lights on. */
export const Motel = React.memo(function Motel({ width }: { width: number }) {
  return (
    <Svg width={width} height={width * 0.34} viewBox="0 0 300 102">
      <Ellipse cx={150} cy={96} rx={148} ry={6} fill="#000" opacity={0.22} />
      <Rect x={10} y={34} width={280} height={62} fill="#F0A4A0" />
      <Rect x={10} y={34} width={280} height={10} fill="#C9706F" />
      <Path d="M0 22 H300 L292 38 H8 Z" fill="#139C9A" />
      <Path d="M0 22 H300 V16 H0 Z" fill="#63D3D0" />
      {[0, 1, 2, 3].map((i) => (
        <G key={i} transform={`translate(${22 + i * 68} 0)`}>
          <Rect x={0} y={52} width={20} height={44} rx={2} fill={['#FFC91F', '#1B5EB4', '#F47A1F', '#0A6B4B'][i]} />
          <Rect x={14} y={74} width={3} height={3} rx={1.5} fill="#FFF7E8" />
          <Rect x={26} y={56} width={28} height={20} rx={2} fill="#FFF7E8" />
          <Rect x={28.500} y={58.500} width={23} height={15} fill={i === 1 ? '#5B4A6B' : '#FFE07F'} />
          {i !== 1 && <Path d="M28.500 58.500 H36 Q36 66 28.500 73.500 Z M51.500 58.500 H44 Q44 66 51.500 73.500 Z" fill="#F47A1F" opacity={0.65} />}
          <Rect x={7} y={45} width={6} height={4} rx={2} fill="#FFF3B0" />
        </G>
      ))}
      <Path d="M20 38 V96 M88 38 V96 M156 38 V96 M224 38 V96 M284 38 V96" stroke="#FFF7E8" strokeWidth={3} />
    </Svg>
  );
});
