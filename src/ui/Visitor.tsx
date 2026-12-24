import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { VisitorArt, visitors } from '../art/Visitor';
import { hash } from '../engine/rng';
import { buzz, play } from '../services/feel';
import { formatMiles, today, useApp, WAVE_MILES } from '../state/store';
import { Bubble } from './Bubble';
import { Hop } from './Hop';
import { Press } from './Press';

/** Who is beside the road today, and which of `spots` they picked. The same all day, different tomorrow. */
export const visitorToday = (spots: number) => {
  const h = hash(`wave ${today()}`);
  return { who: visitors[h % visitors.length], spot: Math.floor(h / 97) % spots };
};

/** Somebody small standing beside the road. The first hello of the day is worth a couple of miles. */
export function Visitor({ who, x, y, unit, lean }: { who: (typeof visitors)[number]; /** Where its feet are, in screen pixels. */ x: number; y: number; unit: number; /** Which way its bubble has room to grow. */ lean: 'left' | 'right' }) {
  const units = useApp((s) => s.settings.units);
  const [hops, setHops] = useState(0);
  const [line, setLine] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const size = 54 * unit;
  const hello = () => {
    const first = useApp.getState().waved !== today();
    const won = useApp.getState().wave().length > 0;
    play(first ? 'sticker' : 'tick');
    buzz('medium');
    setHops((n) => n + 1);
    setLine(first ? `${who.name}! Plus ${formatMiles(WAVE_MILES, units)} for saying hello.${won ? ' And a new sticker!' : ''}` : who.says);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setLine(null), 3600);
  };
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: x - size / 2, top: y - size, width: size, height: size, zIndex: line ? 5 : 0 }}>
      <Press sound={null} hitSlop={6} onPress={hello} accessibilityLabel={`${who.name} beside the road. Say hello`}>
        <Hop times={hops} height={16 * unit}><VisitorArt id={who.id} size={size} /></Hop>
      </Press>
      {line && <Bubble text={line} px={14.5 * Math.max(1, unit * 0.94)} tailAt={size / 2} style={{ position: 'absolute', bottom: size + 2, width: 190 * unit, ...(lean === 'right' ? { left: 0 } : { right: 0 }) }} lean={lean} />}
    </View>
  );
}
