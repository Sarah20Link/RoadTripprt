import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { Backdrop } from '../art/Backdrop';
import { BingoIcon } from '../art/BingoIcon';
import { bingoName, type BingoId } from '../content/bingo';
import { back } from '../nav';
import { buzz, play } from '../services/feel';
import { bingoLine, useApp } from '../state/store';
import { sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { Button, RoundButton } from '../ui/Button';
import { Press } from '../ui/Press';
import { Txt } from '../ui/Txt';
import { Leave } from './round/Leave';

export function Bingo() {
  const insets = useSafeAreaInsets();
  const { full, narrow, height, unit, phase, tablet } = useTheme();
  const { card, marks, won } = useApp((s) => s.bingo);
  const [asking, setAsking] = useState(false);
  const line = bingoLine(marks) ?? [];
  const pad = 12;
  // On a tablet the whole card has to fit on the screen at once.
  const wide = (narrow - 32 - pad * 2 - 18) / 4;
  const cell = tablet ? Math.min(wide, (height - insets.top - insets.bottom - 290) / 4 / 1.22) : wide;
  const k = tablet ? cell / 82 : unit;
  const card4 = cell * 4 + pad * 2 + 18;

  const tap = (i: number) => {
    const on = !marks.includes(i);
    const { line: bingo } = useApp.getState().markBingo(i);
    if (bingo) {
      play('win');
      buzz('success');
    } else play(on ? 'sticker' : 'tap');
  };
  const fresh = () => {
    setAsking(false);
    useApp.getState().newBingo();
    play('roll');
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={{ position: 'absolute' }}><Backdrop biome="plains" phase={phase} width={full} height={height} /></View>
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, flexDirection: 'row', justifyContent: 'space-between' }}>
        <RoundButton icon="back" label="Back" onPress={back} />
        <RoundButton icon="shuffle" label="New card" onPress={() => (marks.length && !won ? setAsking(true) : fresh())} />
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingTop: 10, paddingBottom: insets.bottom + 20, gap: 14, flexGrow: 1, justifyContent: 'center' }}>
        <Animated.View entering={FadeInUp.duration(320)} style={{ backgroundColor: sign.yellowDeep, borderRadius: 24, paddingBottom: 6, width: card4, alignSelf: 'center' }}>
          <View style={{ backgroundColor: sign.yellow, borderRadius: 24, padding: pad }}>
            <View style={{ flexDirection: 'row', paddingTop: 4, paddingBottom: 8 }}>
              {'ROAD BINGO'.split(' ').map((w) => <Txt key={w} v="hero" px={35 * k} c="#1A1F1D" center style={{ flex: 1, letterSpacing: 1 }} accessibilityRole="header">{w.charAt(0) + w.slice(1).toLowerCase()}</Txt>)}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {card.map((id, i) => {
                const on = marks.includes(i);
                return (
                  <Press key={id} sound={null} onPress={() => tap(i)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={bingoName(id)} style={{ width: cell, height: cell * 1.22, borderRadius: 12, backgroundColor: line.includes(i) ? '#CFF1DD' : '#FFFDF6', alignItems: 'center', paddingTop: 5 }}>
                    <BingoIcon id={id as BingoId} size={cell * 0.74} />
                    <View style={{ flex: 1, justifyContent: 'center' }}>
                      <Txt v="tiny" px={(bingoName(id).length > 11 ? 10.5 : 12) * k} c="#1A1F1D" center numberOfLines={2} style={{ lineHeight: 12.5 * k, paddingHorizontal: 2 }}>{bingoName(id)}</Txt>
                    </View>
                    {on && (
                      <Animated.View entering={ZoomIn.duration(180)} pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center', paddingTop: 4 }}>
                        <Svg width={cell * 0.82} height={cell * 0.82} viewBox="0 0 100 100">
                          <Circle cx={50} cy={50} r={43} fill={line.includes(i) ? sign.greenLit : sign.red} opacity={0.9} />
                          <Path d="M28 52 L44 67 L73 36" stroke="#FFF" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                        </Svg>
                      </Animated.View>
                    )}
                  </Press>
                );
              })}
            </View>
          </View>
        </Animated.View>
        {won ? (
          <Animated.View entering={FadeInDown.duration(300)} style={{ backgroundColor: '#FFF', borderRadius: 20, padding: 16, gap: 10, width: card4, alignSelf: 'center' }}>
            <Txt v="title" c="#1A1F1D" center>Bingo, +50 miles</Txt>
            <Button label="Deal a new card" icon="shuffle" onPress={fresh} />
          </Animated.View>
        ) : (
          <View style={{ backgroundColor: '#FFF', borderRadius: 16, padding: 13, width: card4, alignSelf: 'center' }}>
            <Txt v="strong" size={16} c="#1A1F1D" center>{marks.length === 0 ? 'Tap what you spot. Four in a row wins.' : `${marks.length} spotted. Four in a row wins.`}</Txt>
          </View>
        )}
      </ScrollView>
      {asking && <Leave title="Deal a new card?" body="The ones you have spotted on this card will be cleared." leave="New card" onStay={() => setAsking(false)} onLeave={fresh} />}
    </View>
  );
}
