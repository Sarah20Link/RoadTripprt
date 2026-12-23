import React from 'react';
import { View } from 'react-native';
import Animated, { Easing, FadeInLeft, FadeInRight, ZoomIn } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { plateFor, Vehicle } from '../../art/Vehicle';
import type { Player } from '../../state/store';
import { sign } from '../../theme/colors';
import { useTheme } from '../../theme/ThemeProvider';
import { Press } from '../../ui/Press';
import { SignBoard } from '../../ui/SignBoard';
import { Txt } from '../../ui/Txt';

/** Two roads. Everyone parks on the one they would take. */
export function RatherBoard({ id, a, b, votes, players, onPick, done }: { id: string; a: string; b: string; votes: Record<string, 0 | 1>; players: Player[]; onPick?: (side: 0 | 1) => void; done: boolean }) {
  const { unit, tablet, split } = useTheme();
  const ease = Easing.bezier(0.22, 1, 0.36, 1);
  const count = (side: 0 | 1) => Object.values(votes).filter((v) => v === side).length;
  const lead = count(0) === count(1) ? -1 : count(0) > count(1) ? 0 : 1;
  const road = (side: 0 | 1, text: string, color: string, edge: string, on: string) => (
    <Animated.View key={`${id}${side}`} entering={(side === 0 ? FadeInLeft : FadeInRight).duration(320).easing(ease)} style={{ flex: 1 }}>
      <Press sound={null} disabled={!onPick} onPress={() => onPick?.(side)} accessibilityLabel={text} scaleTo={0.985} style={{ flex: 1, opacity: done && lead !== -1 && lead !== side ? 0.72 : 1 }}>
        <SignBoard color={color} edge={edge} line={on === '#FFFFFF' ? '#FFF' : '#1A1F1D'} radius={22} style={{ flex: 1 }} inner={{ justifyContent: 'center', alignItems: 'center', gap: 8, paddingBottom: 14, paddingTop: side === 1 && !split ? 30 : 14, ...(tablet ? { paddingHorizontal: split ? 34 : 60 } : {}) }}>
          <Txt v="question" px={(text.length > 42 ? 23 : 27) * unit * (tablet ? 1.25 : 1)} c={on} center>{text}</Txt>
          <View style={{ height: 58 * unit, flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end' }}>
            {players
              .filter((p) => votes[p.id] === side)
              .map((p) => (
                <Animated.View key={p.id} entering={ZoomIn.duration(220)} style={{ marginHorizontal: players.length > 5 ? -8 : -2 }}>
                  <Vehicle ride={p.ride} paint={p.paint} top={p.top} size={60 * unit} plate={plateFor(p.name)} mood={done ? (lead === side ? 'happy' : 'idle') : 'idle'} />
                </Animated.View>
              ))}
          </View>
        </SignBoard>
      </Press>
    </Animated.View>
  );
  return (
    <View style={{ flex: 1, gap: 12, justifyContent: 'center', flexDirection: split ? 'row' : 'column' }}>
      {road(0, a, sign.teal, sign.tealDeep, '#FFFFFF')}
      <View pointerEvents="none" style={{ position: 'absolute', alignSelf: 'center', zIndex: 2, width: 78, height: 70, alignItems: 'center' }}>
        <Svg width={78} height={70} viewBox="0 0 78 70">
          <Path d="M8 4 H70 Q78 4 74 11 L43 64 Q39 70 35 64 L4 11 Q0 4 8 4 Z" fill={sign.red} />
          <Path d="M17 13 H61 L39 51 Z" fill="#FFF" stroke="#FFF" strokeWidth={4} strokeLinejoin="round" />
        </Svg>
        <Txt v="title" size={17} c={sign.red} style={{ position: 'absolute', top: 14 }}>or</Txt>
      </View>
      {road(1, b, sign.orange, sign.orangeDeep, '#1A1F1D')}
    </View>
  );
}
