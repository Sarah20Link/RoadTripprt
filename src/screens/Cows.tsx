import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, FadeInDown, FadeOut, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { Backdrop } from '../art/Backdrop';
import { BingoIcon } from '../art/BingoIcon';
import { plateFor, Vehicle } from '../art/Vehicle';
import { rng, shuffle } from '../engine/rng';
import { back } from '../nav';
import { buzz, play } from '../services/feel';
import { byId, HERD, sideOf, useApp } from '../state/store';
import { sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { scenePalette } from '../theme/time';
import { Button, RoundButton } from '../ui/Button';
import { Press } from '../ui/Press';
import { SignBoard } from '../ui/SignBoard';
import { Txt } from '../ui/Txt';
import { Leave } from './round/Leave';

const ease = Easing.bezier(0.22, 1, 0.36, 1);
const names = ['Left side', 'Right side'] as const;

/** The oldest car game there is. Your side of the road is your ranch. */
export function Cows() {
  const insets = useSafeAreaInsets();
  const { full, unit, phase, ui, col, width } = useTheme();
  const cows = useApp((s) => s.cows);
  const me = useApp((s) => s.me);
  const crew = useApp((s) => s.crew);
  const riding = useApp((s) => s.riding);
  const [asking, setAsking] = useState(false);
  const [field, setField] = useState(0);
  const p = scenePalette('plains', phase);
  const road = 58 * unit;
  const half = (full - road) / 2;
  const top = Math.round(insets.top + 150 * unit);

  const change = (side: 0 | 1, what: 'cow' | 'barn' | 'burger') => {
    const { won } = useApp.getState().setHerd(side, what);
    play(won ? 'win' : what === 'cow' ? 'moo' : what === 'barn' ? 'right' : 'wrong');
    buzz(what === 'cow' ? 'light' : 'success');
  };

  return (
    <View style={{ flex: 1, backgroundColor: p.ground }}>
      <Backdrop biome="plains" phase={phase} width={full} height={top} />
      <View style={{ flex: 1 }} onLayout={(e) => setField(e.nativeEvent.layout.height)}>
        {/* over the hill, then straight at you */}
        <Svg width={road} height={46 * unit} viewBox="0 0 58 46" style={{ position: 'absolute', left: half, top: -45 * unit }}>
          <Path d="M27 0 H31 L58 46 H0 Z" fill={p.road} />
        </Svg>
        <Svg width={road} height={Math.max(1, field)} style={{ position: 'absolute', left: half }}>
          <Rect width={road} height={field} fill={p.road} />
          <Path d={`M4 0 V${field} M${road - 4} 0 V${field}`} stroke={p.paint} strokeWidth={2.500} />
          <Path d={`M${road / 2} 0 V${field}`} stroke="#FFC91F" strokeWidth={4} strokeDasharray="20 16" />
        </Svg>
        {([0, 1] as const).map((side) => {
          const people = sideOf({ me, crew, riding, cows }, side).map((id) => byId({ me, crew }, id)!);
          return (
            <View key={side} style={{ position: 'absolute', top: 0, bottom: 0, width: half, ...(side ? { right: 0 } : { left: 0 }) }}>
              <Press sound={null} scaleTo={0.985} disabled={cows.won !== null} onPress={() => change(side, 'cow')} accessibilityLabel={`Add a cow for the ${names[side].toLowerCase()}. ${cows.herd[side]} now`} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
                {field > 0 && <Herd n={cows.herd[side]} width={half} height={field - 96 * unit} side={side} />}
                {cows.herd[side] === 0 && cows.won === null && (
                  <Animated.View exiting={FadeOut} style={{ position: 'absolute', left: 14, right: 14, top: field * 0.36 }}><Txt v="label" size={17} c={ui.dark ? '#F1F5EE' : '#23380F'} center>Tap here when you see a cow</Txt></Animated.View>
                )}
              </Press>
              <View pointerEvents="box-none" style={{ position: 'absolute', bottom: 4, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap' }}>
                {people.map((m) => (
                  <Press key={m.id} sound="roll" onPress={() => useApp.getState().swapSide(m.id, side ? 0 : 1)} accessibilityLabel={`${m.name}. Move to the other side`} style={{ alignItems: 'center', width: Math.min(84 * unit, half / Math.min(3, people.length)) }}>
                    <Vehicle ride={m.ride} paint={m.paint} top={m.top} size={(people.length > 2 ? 48 : 68) * unit} plate={plateFor(m.name)} mood={cows.won === side ? 'happy' : 'idle'} />
                    <Txt v="tiny" size={13} c={ui.dark ? '#FFF' : '#1A1F1D'} numberOfLines={1}>{m.name}</Txt>
                  </Press>
                ))}
              </View>
            </View>
          );
        })}
      </View>

      <View pointerEvents="box-none" style={{ position: 'absolute', top: insets.top + 8, left: 0, right: 0 }}>
        <View style={{ ...col, paddingHorizontal: 16, flexDirection: 'row', justifyContent: 'space-between' }}>
          <RoundButton icon="back" label="Back" onPress={back} />
          {cows.undo.length > 0 && cows.won === null && <Button small tone="white" label="Undo" onPress={() => useApp.getState().undoHerd()} />}
        </View>
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', top: top - 84 * unit, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between' }}>
        {([0, 1] as const).map((side) => (
          <View key={side} style={{ width: half, alignItems: 'center' }}>
            <SignBoard color={sign.brown} edge={sign.brownDeep} inner={{ paddingVertical: 6, paddingHorizontal: 14, alignItems: 'center', minWidth: 112 * unit }}>
              <Txt v="label" px={14.500 * unit} c="#FFEFD2">{names[side]}</Txt>
              <Animated.View key={cows.herd[side]} entering={ZoomIn.duration(200)}><Txt v="hero" px={40 * unit} c="#FFF" style={{ lineHeight: 44 * unit }}>{cows.herd[side]}</Txt></Animated.View>
            </SignBoard>
          </View>
        ))}
      </View>

      <View style={{ backgroundColor: ui.card, borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingTop: 14, paddingBottom: Math.max(insets.bottom, 14) }}>
        <View style={{ ...col, width, paddingHorizontal: 16, gap: 10 }}>
          {cows.won !== null ? (
            <Animated.View entering={FadeInDown.duration(300).easing(ease)} style={{ gap: 10 }}>
              <Txt v="title" size={26} center>{`${names[cows.won]} has ${HERD} cows`}</Txt>
              <Txt v="body" soft center>That is a ranch. 50 miles for the winners.</Txt>
              <Button label="Start new herds" onPress={() => useApp.getState().resetCows()} />
            </Animated.View>
          ) : (
            <>
              <View style={{ flexDirection: 'row', gap: 20 }}>
                {([0, 1] as const).map((side) => (
                  <View key={side} style={{ flex: 1, gap: 8 }}>
                    <Button tone="red" label="Barn" note="Double your cows" sound={null} disabled={cows.herd[side] === 0} onPress={() => change(side, 'barn')} />
                    <Button tone="yellow" label="Burgers" note="Halve their cows" sound={null} disabled={cows.herd[side ? 0 : 1] === 0} onPress={() => change(side, 'burger')} />
                  </View>
                ))}
              </View>
              <Txt v="small" soft center>{`Shout it when you see it. First side to ${HERD} wins.`}</Txt>
              {cows.undo.length > 0 && <Press onPress={() => setAsking(true)} hitSlop={8} style={{ alignSelf: 'center' }}><Txt v="small" soft style={{ textDecorationLine: 'underline' }}>Start over</Txt></Press>}
            </>
          )}
        </View>
      </View>
      {asking && <Leave title="Start over?" body="Every cow wanders off and both sides go back to zero." leave="Start over" onStay={() => setAsking(false)} onLeave={() => { useApp.getState().resetCows(); setAsking(false); }} />}
    </View>
  );
}

/** Up to a few dozen cows, always in the same spots, so the field fills up instead of jumping around. */
const Herd = React.memo(function Herd({ n, width, height, side }: { n: number; width: number; height: number; side: 0 | 1 }) {
  const { unit } = useTheme();
  const spots = useMemo(() => {
    const size = 46 * unit;
    const cols = Math.max(2, Math.floor(width / (size * 0.95)));
    const rows = Math.max(2, Math.floor(height / (size * 0.72)));
    const next = rng(41 + side);
    const all = Array.from({ length: cols * rows }, (_, i) => ({ row: Math.floor(i / cols), x: ((i % cols) + (Math.floor(i / cols) % 2 ? 0.12 : -0.1)) * (width / cols) + next() * 8, y: 26 * unit + Math.floor(i / cols) * ((height - 40 * unit) / rows) + next() * 9, flip: next() > 0.5 }));
    return { size, all: shuffle(all, next).slice(0, 40) };
  }, [height, side, unit, width]);
  return (
    <>
      {spots.all.slice(0, n).map((s, i) => (
        <Animated.View key={i} entering={ZoomIn.duration(260).easing(ease)} exiting={FadeOut.duration(300)} pointerEvents="none" style={{ position: 'absolute', left: Math.min(width - spots.size, Math.max(0, s.x)), top: s.y, zIndex: s.row }}>
          <View style={{ transform: [{ scaleX: s.flip ? -1 : 1 }] }}><BingoIcon id="cow" size={spots.size} /></View>
        </Animated.View>
      ))}
    </>
  );
});
