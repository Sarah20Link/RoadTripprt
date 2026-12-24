import React from 'react';
import { View } from 'react-native';
import Svg, { G, Path, Rect, Text as T } from 'react-native-svg';
import type { Postcard as Card } from '../content/trip';
import { tripDay } from '../content/trip';
import { sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import type { Phase } from '../theme/time';
import { twoLines } from '../ui/lines';
import { Txt } from '../ui/Txt';
import { Backdrop } from './Backdrop';
import { plateFor, Vehicle } from './Vehicle';

const inks = { plains: ['#FFC91F', '#D8352A'], desert: ['#FFE27A', '#139C9A'], forest: ['#FFFDF2', '#1F7A4D'], coast: ['#FFFDF2', '#F47A1F'] } as const;

type Props = { card: Pick<Card, 'to' | 'biome' | 'riders'> & { endedAt?: number }; width: number; /** Leave the cars off, for the little ones in a list. */ small?: boolean };

/** Greetings from wherever you ended up, in fat old letters with everybody parked out front. */
export function PostcardArt({ card, width, small }: Props) {
  const { phase } = useTheme();
  const light: Phase = phase === 'night' ? 'dusk' : phase;
  const height = width * 0.66;
  const edge = width * 0.028;
  const w = width - edge * 2;
  const h = height - edge * 2;
  const rows = twoLines(card.to || 'Somewhere', 11);
  const longest = Math.max(...rows.map((r) => r.length));
  const two = rows.length > 1;
  const px = Math.min(w * (two ? (small ? 0.18 : 0.145) : 0.21), (w * 0.9) / (longest * 0.62));
  const [ink, deep] = inks[card.biome];
  // The name hangs below the stamp and stays above the cars.
  const top = h * (small ? (two ? 0.52 : 0.64) : two ? 0.43 : 0.5);
  const cars = card.riders.slice(0, 6);
  const size = Math.min(w * (two ? 0.2 : 0.24), (w * 0.94) / Math.max(1, cars.length));
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`Postcard: greetings from ${card.to}`} style={{ width, height, backgroundColor: '#FFFDF2', borderRadius: width * 0.03, padding: edge, borderBottomWidth: small ? 2 : 4, borderColor: '#D5CDB4' }}>
      <View style={{ width: w, height: h, overflow: 'hidden', borderRadius: width * 0.016 }}>
        <Backdrop biome={card.biome} phase={light} width={w} height={h} />
        <Svg width={w} height={h} style={{ position: 'absolute' }}>
          <T x={w * 0.06} y={h * 0.18} rotation={-3} fontSize={w * (small ? 0.08 : 0.064)} fontFamily="Overpass_800ExtraBold" fill="#FFF" stroke="#1A1F1D" strokeWidth={w * 0.012} strokeLinejoin="round">Greetings from</T>
          <T x={w * 0.06} y={h * 0.18} rotation={-3} fontSize={w * (small ? 0.08 : 0.064)} fontFamily="Overpass_800ExtraBold" fill="#FFF">Greetings from</T>
          {rows.map((r, i) => {
            const y = top + i * px * 0.98;
            const common = { x: w / 2, fontSize: px, fontFamily: 'Overpass_900Black', textAnchor: 'middle' as const, letterSpacing: px * 0.01 };
            return (
              <G key={r}>
                <T {...common} y={y + px * 0.07} fill={deep} stroke={deep} strokeWidth={px * 0.2} strokeLinejoin="round">{r}</T>
                <T {...common} y={y} fill="#FFF" stroke="#FFF" strokeWidth={px * 0.16} strokeLinejoin="round">{r}</T>
                <T {...common} y={y} fill={deep} stroke={deep} strokeWidth={px * 0.045} strokeLinejoin="round">{r}</T>
                <T {...common} y={y} fill={ink === '#FFFDF2' ? deep : ink}>{r}</T>
              </G>
            );
          })}
          {!small && <Path d={`M0 ${h * 0.93} Q${w / 2} ${h * 0.9} ${w} ${h * 0.93} V${h} H0 Z`} fill="#4A5156" />}
        </Svg>
        {!small && (
          <View style={{ position: 'absolute', bottom: h * 0.015, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center' }}>
            {cars.map((r, i) => <View key={i} style={{ marginHorizontal: -size * 0.05 }}><Vehicle ride={r.ride} paint={r.paint} top={r.top} size={size} plate={plateFor(r.name)} mood="happy" /></View>)}
          </View>
        )}
      </View>
      {card.endedAt !== undefined && <Postmark at={card.endedAt} size={width * (small ? 0.2 : 0.15)} right={edge * 1.7} top={edge * 1.7} />}
    </View>
  );
}

const Postmark = ({ at, size, right, top }: { at: number; size: number; right: number; top: number }) => {
  const d = new Date(at);
  return (
    <View style={{ position: 'absolute', right, top, transform: [{ rotate: '8deg' }] }}>
      <Svg width={size} height={size} viewBox="0 0 60 60">
        <Rect x={5} y={3} width={50} height={54} rx={2} fill="#FFFDF2" stroke="#D5CDB4" strokeWidth={1.500} strokeDasharray="3 2.500" />
        <Rect x={9.500} y={7.500} width={41} height={45} fill={sign.red} />
        <T x={30} y={27} fontSize={14} fontFamily="Overpass_900Black" fill="#FFF" textAnchor="middle">{d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}</T>
        <T x={30} y={46} fontSize={20} fontFamily="Overpass_900Black" fill="#FFF" textAnchor="middle">{String(d.getDate())}</T>
      </Svg>
    </View>
  );
};

/** Something somebody said, and who it was. */
export const Said = ({ text, by }: { text: string; by: string }) => (
  <View accessible accessibilityLabel={`${by} said: ${text}`} style={{ borderLeftWidth: 4, borderColor: sign.yellow, paddingLeft: 12 }}>
    <Txt v="strong" size={17.5}>{`“${text}”`}</Txt>
    <Txt v="small" soft>{by}</Txt>
  </View>
);

/** What the back of the card says: when, how far, and what everybody won. */
export function PostcardBack({ card, width, miles }: { card: Card; width: number; miles: (n: number) => string }) {
  const { ui } = useTheme();
  const days = tripDay(card.startedAt, card.endedAt);
  return (
    <View style={{ width, backgroundColor: ui.card, borderRadius: 20, padding: 16, gap: 6 }}>
      <Txt v="small" soft center style={{ marginBottom: 6 }}>{`${days === 1 ? 'One day' : `${days} days`} on the road, ${card.rounds} ${card.rounds === 1 ? 'round' : 'rounds'} played`}</Txt>
      {card.riders.map((r, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, borderTopWidth: 1, borderColor: ui.line, paddingTop: 4 }}>
          <Vehicle ride={r.ride} paint={r.paint} top={r.top} size={52} plate={plateFor(r.name)} mood="happy" />
          <View style={{ flex: 1 }}>
            <Txt v="heading" size={18}>{r.award}</Txt>
            <Txt v="small" soft>{r.name}</Txt>
          </View>
          <Txt v="label" size={17}>{miles(r.miles)}</Txt>
        </View>
      ))}
      {!!card.quotes?.length && (
        <View style={{ borderTopWidth: 1, borderColor: ui.line, paddingTop: 14, marginTop: 4, gap: 12 }}>
          <Txt v="heading" size={18}>Overheard in the car</Txt>
          {card.quotes.map((q) => <Said key={q.at} text={q.text} by={q.by} />)}
        </View>
      )}
    </View>
  );
}
