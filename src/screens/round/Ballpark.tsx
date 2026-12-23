import React, { useState } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, FadeIn, FadeInDown, runOnJS, useAnimatedStyle, withDelay, withTiming, useSharedValue } from 'react-native-reanimated';
import Svg, { Path, Rect } from 'react-native-svg';
import { plateFor, Vehicle } from '../../art/Vehicle';
import type { NumberCard } from '../../engine/cards';
import { judge, numberText, steps, valueAt } from '../../engine/scoring';
import { play } from '../../services/feel';
import type { Player } from '../../state/store';
import { sign } from '../../theme/colors';
import { useTheme } from '../../theme/ThemeProvider';
import { Icon } from '../../ui/Icon';
import { Press } from '../../ui/Press';
import { Txt } from '../../ui/Txt';

const ease = Easing.bezier(0.22, 1, 0.36, 1);
const TAR = '#434A4E';

export const middle = (c: NumberCard) => Math.round(steps(c) / 2);

type Props = {
  card: NumberCard;
  /** Everyone whose guess belongs on the road. */
  players: Player[];
  /** Whose car is being parked right now. */
  driver: Player;
  /** Where that car stands, in steps from the start. */
  at: number;
  onMove?: (step: number) => void;
  guesses: Record<string, number>;
  revealed: boolean;
};

/** A stretch of road from the lowest number to the highest. Drag your car to where you think the answer is. */
export function NumberRoad({ card, players, driver, at, onMove, guesses, revealed }: Props) {
  const { unit, width: column, text } = useTheme();
  const [w, setW] = useState(column - 32);
  const size = 74 * unit;
  const pad = size * 0.52;
  const span = w - pad * 2;
  const n = steps(card);
  const live = !!onMove && !revealed;
  const set = (step: number) => onMove?.(Math.min(n, Math.max(0, step)));
  const drag = (x: number) => {
    const next = Math.min(n, Math.max(0, Math.round(((x - pad) / span) * n)));
    if (next !== at) set(next);
  };
  const pan = Gesture.Pan()
    .enabled(live)
    .minDistance(0)
    .onBegin((e) => {
      runOnJS(drag)(e.x);
    })
    .onUpdate((e) => {
      runOnJS(drag)(e.x);
    });
  const x = (step: number) => pad + (span * step) / n;

  if (revealed) return <Finish card={card} players={players} guesses={guesses} />;

  const roadH = 62 * unit;
  return (
    <View style={{ gap: 12 }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Nudge icon="minus" label="A little less" onPress={live ? () => { set(at - 1); play('tick'); } : undefined} />
        <View style={{ flex: 1, backgroundColor: '#FFF', borderRadius: 16, paddingVertical: 8 * unit, alignItems: 'center' }} accessible accessibilityLiveRegion="polite" accessibilityLabel={`Your guess: ${numberText(card, valueAt(card, at))}`}>
          <Txt v="hero" px={Math.min(38, 340 / numberText(card, valueAt(card, at)).length) * unit} c="#1A1F1D" center numberOfLines={1} style={{ lineHeight: 44 * unit, fontVariant: ['tabular-nums'], top: 3 }}>{numberText(card, valueAt(card, at))}</Txt>
        </View>
        <Nudge icon="plus" label="A little more" onPress={live ? () => { set(at + 1); play('tick'); } : undefined} />
      </View>
      <GestureDetector gesture={pan}>
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Drive to your guess"
          accessibilityValue={{ text: numberText(card, valueAt(card, at)) }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) => set(at + (e.nativeEvent.actionName === 'increment' ? 1 : -1) * Math.max(1, Math.round(n / 40)))}
          style={{ height: size + 34 * unit, justifyContent: 'flex-end' }}
        >
          <Lane width={w} height={roadH} pad={pad} />
          <Animated.View key={driver.id} entering={FadeIn.duration(200)} style={{ position: 'absolute', left: x(at) - size / 2, bottom: 18 * unit }}>
            <Vehicle ride={driver.ride} paint={driver.paint} top={driver.top} size={size} plate={plateFor(driver.name)} alive />
          </Animated.View>
          <View pointerEvents="none" style={{ position: 'absolute', left: 14, right: 14, bottom: 8, flexDirection: 'row', justifyContent: 'space-between' }}>
            {[card.min, card.max].map((v) => <Txt key={v} v="tiny" px={12.5 * text} c="#FFF">{card.plain ? v : v.toLocaleString('en-US')}</Txt>)}
          </View>
        </View>
      </GestureDetector>
    </View>
  );
}

const Nudge = ({ icon, label, onPress }: { icon: 'minus' | 'plus'; label: string; onPress?: () => void }) => {
  const { text } = useTheme();
  return (
    <Press sound={null} disabled={!onPress} onPress={onPress} accessibilityLabel={label} style={{ width: 52 * text, height: 52 * text, borderRadius: 16, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={26} stroke={3.6} />
    </Press>
  );
};

const Lane = ({ width, height, pad }: { width: number; height: number; pad: number }) => (
  <Svg width={width} height={height}>
    <Rect width={width} height={height} rx={16} fill={TAR} />
    <Path d={`M10 6 H${width - 10} M10 ${height - 6} H${width - 10}`} stroke="#F7F5EC" strokeWidth={2.500} opacity={0.9} />
    <Path d={Array.from({ length: 11 }, (_, i) => `M${pad + ((width - pad * 2) * i) / 10} ${height * (i % 5 ? 0.42 : 0.3)} V${height * (i % 5 ? 0.6 : 0.7)}`).join('')} stroke="#FFC91F" strokeWidth={3.500} strokeLinecap="round" />
  </Svg>
);

/** Everyone in a lane of their own, and a flag where the answer was. */
function Finish({ card, players, guesses }: { card: NumberCard; players: Player[]; guesses: Record<string, number> }) {
  const { unit, width: column, height, text } = useTheme();
  const [w, setW] = useState(column - 32);
  const rows = players.filter((p) => p.id in guesses);
  const size = Math.min(58 * unit, (height * 0.3) / Math.max(1, rows.length));
  const lane = size * 0.94;
  const pad = 34 * unit;
  const share = (v: number) => (v - card.min) / (card.max - card.min);
  const at = pad + (w - pad * 2) * share(card.answer);
  const tall = lane * rows.length + 12;
  const label = 150 * text;
  return (
    <Animated.View entering={FadeInDown.duration(280).easing(ease)} onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ paddingTop: 48 * text }}>
      <View style={{ position: 'absolute', top: 0, left: Math.min(w - label, Math.max(0, at - label / 2)), width: label, alignItems: 'center' }}>
        <View style={{ backgroundColor: sign.yellow, borderRadius: 11, paddingHorizontal: 12, paddingTop: 7, paddingBottom: 3 }}>
          <Txt v="title" size={21} c="#1A1F1D" numberOfLines={1}>{numberText(card, card.answer)}</Txt>
        </View>
      </View>
      <View style={{ height: tall, borderRadius: 16, backgroundColor: TAR }}>
        <Svg width={w} height={tall} style={{ position: 'absolute' }}>
          <Path d={`M10 5 H${w - 10} M10 ${tall - 5} H${w - 10}`} stroke="#F7F5EC" strokeWidth={2.500} opacity={0.9} />
          {rows.slice(1).map((p, i) => <Path key={p.id} d={`M12 ${6 + lane * (i + 1)} H${w - 12}`} stroke="#FFC91F" strokeWidth={2.500} strokeDasharray="14 12" opacity={0.8} />)}
          {Array.from({ length: Math.ceil(tall / 7) }, (_, r) => [0, 1].map((c) => <Rect key={`${r}${c}`} x={at - 7 + c * 7} y={r * 7} width={7} height={Math.min(7, tall - r * 7)} fill={(r + c) % 2 ? '#1A1F1D' : '#FFF'} />))}
        </Svg>
        {rows.map((p, i) => (
          <Guess key={p.id} player={p} to={pad + (w - pad * 2) * share(valueAt(card, guesses[p.id]))} y={6 + lane * i} size={size} lane={lane} width={w} text={numberText({ ...card, unit: '' }, valueAt(card, guesses[p.id]))} happy={!!judge(card, guesses[p.id])} delay={i * 120} />
        ))}
      </View>
    </Animated.View>
  );
}

function Guess({ player, to, y, size, lane, width, text, happy, delay }: { player: Player; to: number; y: number; size: number; lane: number; width: number; text: string; happy: boolean; delay: number }) {
  const x = useSharedValue(-size);
  React.useEffect(() => {
    x.value = withDelay(delay, withTiming(to - size / 2, { duration: 900, easing: ease }));
  }, [delay, size, to, x]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const left = to > width / 2;
  return (
    <Animated.View style={[{ position: 'absolute', top: y, left: 0, width: size, height: lane }, move]}>
      <View style={{ position: 'absolute', bottom: 0 }}><Vehicle ride={player.ride} paint={player.paint} top={player.top} size={size} plate={plateFor(player.name)} mood={happy ? 'happy' : 'idle'} /></View>
      <View style={{ position: 'absolute', top: 0, bottom: 0, justifyContent: 'center', width: 140, ...(left ? { right: size + 3, alignItems: 'flex-end' } : { left: size + 3, alignItems: 'flex-start' }) }}>
        <View style={{ backgroundColor: '#FFF', borderRadius: 7, paddingHorizontal: 7, paddingTop: 4, paddingBottom: 1 }}><Txt v="label" size={15} c="#1A1F1D" numberOfLines={1}>{text}</Txt></View>
      </View>
    </Animated.View>
  );
}

/** What to say about one guess. */
export const guessTitle = (off: number) => (off <= 0.02 ? 'Bullseye' : off <= 0.12 ? 'Right in the ballpark' : off <= 0.2 ? 'Not too far off' : 'Way off the map');
