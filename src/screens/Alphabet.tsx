import React, { useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Backdrop } from '../art/Backdrop';
import { plateFor, Vehicle } from '../art/Vehicle';
import { back } from '../nav';
import { play } from '../services/feel';
import { byId, everyone, useApp } from '../state/store';
import { paintById, sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { face } from '../theme/type';
import { Button, RoundButton } from '../ui/Button';
import { Press } from '../ui/Press';
import { Txt } from '../ui/Txt';
import { Leave } from './round/Leave';

const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function Alphabet() {
  const insets = useSafeAreaInsets();
  const { full, width, height, unit, phase, col } = useTheme();
  const claims = useApp((s) => s.alphabet.claims);
  const me = useApp((s) => s.me);
  const crew = useApp((s) => s.crew);
  const riding = useApp((s) => s.riding);
  const [asking, setAsking] = useState(false);
  const [sheetH, setSheetH] = useState(0);
  const people = everyone({ me, crew }).filter((p) => p.id === 'me' || riding.includes(p.id));
  const at = claims.length;
  const done = at >= 26;
  const score = (id: string) => claims.filter((c) => c === id).length;
  const best = [...people].sort((a, b) => score(b.id) - score(a.id))[0];
  const size = Math.min(236 * unit, height * 0.25);

  const claim = (id: string) => {
    useApp.getState().claimLetter(id);
    play(at === 25 ? 'win' : 'right');
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={{ position: 'absolute' }}><Backdrop biome="plains" phase={phase} width={full} height={height - Math.max(0, sheetH - 30)} /></View>
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, flexDirection: 'row', justifyContent: 'space-between' }}>
        <RoundButton icon="back" label="Back" onPress={back} />
        {at > 0 && !done && <Button small tone="white" label="Undo" onPress={() => useApp.getState().undoLetter()} />}
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 }}>
        <Animated.View key={at} entering={ZoomIn.duration(280).easing(Easing.bezier(0.22, 1, 0.36, 1))} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={size} height={size} viewBox="0 0 120 120" style={{ position: 'absolute' }}>
            <Path d="M55 6 Q60 2 65 6 L109 40 Q113 43 113 48 V104 Q113 112 105 112 H15 Q7 112 7 104 V48 Q7 43 11 40 Z" fill={sign.limeDeep} transform="translate(0 4)" />
            <Path d="M55 6 Q60 2 65 6 L109 40 Q113 43 113 48 V104 Q113 112 105 112 H15 Q7 112 7 104 V48 Q7 43 11 40 Z" fill={sign.lime} />
            <Path d="M57 11.500 Q60 9 63 11.500 L105 44 Q108 46 108 50 V102 Q108 107 103 107 H17 Q12 107 12 102 V50 Q12 46 15 44 Z" fill="none" stroke="#1A1F1D" strokeWidth={3} />
          </Svg>
          <Txt px={size * (done ? 0.24 : 0.56)} c="#1A1F1D" style={{ fontFamily: face.black, top: size * 0.09 }} accessibilityRole="header">{done ? 'A to Z' : ABC[at]}</Txt>
        </Animated.View>
        <View style={{ backgroundColor: '#FFF', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 9 }}>
          <Txt v="strong" size={16.5} c="#1A1F1D" center>{done ? `${best.name} found the most with ${score(best.id)}. +100 miles` : `Find ${/[AEFHILMNORSX]/.test(ABC[at]) ? 'an' : 'a'} ${ABC[at]} on a sign, plate or truck outside`}</Txt>
        </View>
      </View>

      <View onLayout={(e) => setSheetH(Math.round(e.nativeEvent.layout.height))} style={{ backgroundColor: '#FFF', borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingTop: 16, paddingHorizontal: 16, paddingBottom: Math.max(insets.bottom, 14) + 4 }}>
        <View style={{ ...col, width: width - 32, gap: 14 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, justifyContent: 'center' }}>
          {ABC.split('').map((l, i) => {
            const p = claims[i] ? byId({ me, crew }, claims[i]) : undefined;
            const c = paintById(p?.paint ?? 'cream');
            const w = (width - 32 - 48) / 13;
            return (
              <View key={l} style={{ width: w, height: w * 1.2, borderRadius: 5, backgroundColor: i < at ? c.base : i === at ? '#1A1F1D' : '#EFEDE2', alignItems: 'center', justifyContent: 'center' }}>
                <Txt v="label" size={15} c={i === at ? '#FFF' : i < at ? (['yellow', 'cream', 'orange', 'pink'].includes(p?.paint ?? 'cream') ? '#1A1F1D' : '#FFF') : '#6B7570'} style={{ top: 1 }}>{l}</Txt>
              </View>
            );
          })}
        </View>
        {done ? (
          <Button label="Start again from A" onPress={() => useApp.getState().resetAlphabet()} />
        ) : (
          <>
            <Txt v="heading" size={18} c="#1A1F1D" center>Who saw it first?</Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
              {people.map((p) => (
                <Animated.View key={p.id} entering={FadeInDown.duration(240)}>
                  <Press sound={null} onPress={() => claim(p.id)} accessibilityLabel={`${p.name} saw it`} style={{ width: people.length > 4 ? (width - 32 - 16) / 3 : Math.max(80, (width - 32 - 24) / Math.min(4, Math.max(people.length, 2))) , maxWidth: 170, borderRadius: 16, backgroundColor: '#F1EFE6', alignItems: 'center', paddingTop: 6, paddingBottom: 7 }}>
                    <Vehicle ride={p.ride} paint={p.paint} top={p.top} size={(people.length > 4 ? 52 : 72) * Math.min(unit, 1.2)} plate={plateFor(p.name)} />
                    <Txt v="label" size={15.5} c="#1A1F1D" numberOfLines={1}>{p.name}{score(p.id) ? `, ${score(p.id)}` : ''}</Txt>
                  </Press>
                </Animated.View>
              ))}
            </View>
          </>
        )}
        {at > 0 && !done && (
          <Press onPress={() => setAsking(true)} hitSlop={8} style={{ alignSelf: 'center', paddingVertical: 2 }}><Txt v="small" c="#4E5753">Start over</Txt></Press>
        )}
        </View>
      </View>
      {asking && <Leave title="Start over from A?" body={`You have found ${at} letters so far.`} leave="Start over" onStay={() => setAsking(false)} onLeave={() => { useApp.getState().resetAlphabet(); setAsking(false); }} />}
    </View>
  );
}
