import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useKeepAwake } from 'expo-keep-awake';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, FadeInDown, FadeInUp, useAnimatedStyle, withTiming, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { Backdrop } from '../art/Backdrop';
import { BingoIcon } from '../art/BingoIcon';
import { plateFor, Vehicle } from '../art/Vehicle';
import { bingoName, freshCard, type BingoId } from '../content/bingo';
import { shuffle } from '../engine/rng';
import { back, type Routes } from '../nav';
import { buzz, play } from '../services/feel';
import { replay } from '../services/fuel';
import type { Player } from '../state/store';
import { paintById } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { scenePalette } from '../theme/time';
import { Button, RoundButton } from '../ui/Button';
import { Press } from '../ui/Press';
import { Txt } from '../ui/Txt';
import { partyTally, useParty } from './party';
import { Leave } from './round/Leave';
import { Results } from './round/Results';
import { Handoff } from './round/Round';

const PER = 5;
const LAST = 20;
const FULL = 16;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
/**
 * show: the app packs something and you watch. repeat: tap everything back in order.
 * add: pack one more of your own. flat: you got it wrong. shut: everything went in.
 */
type Stage = 'handoff' | 'show' | 'repeat' | 'add' | 'flat' | 'shut' | 'done';

/** I packed my trunk and in it I put. The same game as in the back seat, but the trunk checks the order. */
export function Trunk({ route }: NativeStackScreenProps<Routes, 'Trunk'>) {
  useKeepAwake();
  const insets = useSafeAreaInsets();
  const { full, height, phase, col, width, ui, unit } = useTheme();
  const players = useParty(route.params.players);
  const solo = players.length === 1;
  const [grid] = useState(freshCard);
  // What the app packs, in which order, when you play alone.
  const [plan] = useState(() => shuffle(grid, Math.random));
  const [chain, setChain] = useState<string[]>(solo ? [plan[0]] : []);
  const [at, setAt] = useState(0);
  const [up, setUp] = useState(0);
  const [out, setOut] = useState<string[]>([]);
  const [stage, setStage] = useState<Stage>(solo ? 'show' : 'handoff');
  const [miles, setMiles] = useState<Record<string, number>>({});
  const [most, setMost] = useState(0);
  const [missed, setMissed] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);

  const player = players[up];
  const driving = player.id === route.params.driverId;
  const inPlay = players.filter((p) => !out.includes(p.id));
  const pay = (id: string, n: number) => setMiles((m) => ({ ...m, [id]: (m[id] ?? 0) + n }));

  useEffect(() => {
    if (stage !== 'show') return;
    play('sticker');
    const t = setTimeout(() => { setAt(0); setStage('repeat'); }, chain.length === 1 ? 2100 : 1500);
    return () => clearTimeout(t);
  }, [stage, chain.length]);

  /** The next one still in, going round the car. */
  const pass = (gone: string[]) => {
    for (let k = 1; k <= players.length; k++) {
      const n = (up + k) % players.length;
      if (!gone.includes(players[n].id)) return setUp(n);
    }
  };

  const tap = (id: string) => {
    if (stage === 'repeat') {
      if (chain[at] !== id) {
        setMissed(id);
        setStage('flat');
        play('wrong');
        buzz('error');
        return;
      }
      play('tap');
      const next = at + 1;
      setAt(next);
      if (next < chain.length) return;
      setMost((m) => Math.max(m, chain.length));
      pay(player.id, PER);
      if (chain.length >= FULL) {
        play('right');
        setTimeout(() => setStage('shut'), 500);
      } else if (solo) {
        play('right');
        setTimeout(() => { setChain(plan.slice(0, chain.length + 1)); setStage('show'); }, 700);
      } else setStage('add');
    } else if (stage === 'add' && !chain.includes(id)) {
      play('right');
      buzz('success');
      if (!chain.length) pay(player.id, PER);
      setChain([...chain, id]);
      setAt(chain.length + 1);
      setTimeout(() => { pass(out); setAt(0); setStage('handoff'); }, 750);
      setStage('show');
    }
  };

  const carryOn = () => {
    if (solo || stage === 'shut') return setStage('done');
    const gone = [...out, player.id];
    setOut(gone);
    setMissed(null);
    const left = players.filter((p) => !gone.includes(p.id));
    if (left.length === 1) {
      pay(left[0].id, LAST);
      return setStage('done');
    }
    pass(gone);
    setAt(0);
    setStage('handoff');
  };

  if (stage === 'done') return <Results game="trunk" mode={solo ? 'solo' : 'pass'} players={players} tally={partyTally(players, miles, { trunkBest: most })} qids={[]} headline={solo ? (most >= FULL ? 'The whole trunk' : `${most} ${most === 1 ? 'thing' : 'things'} in order`) : undefined} onAgain={() => replay('Trunk', route.params)} />;

  const small = height < 700;
  const cell = Math.min((width - 32 - 24) / 4, (height * (small ? 0.4 : 0.44)) / 4.3);
  const watching = stage === 'show';
  const showing = solo && watching ? [chain[chain.length - 1]] : stage === 'flat' || stage === 'shut' || (watching && !solo) ? chain : chain.slice(0, at);
  const line = {
    handoff: '',
    show: solo ? (chain.length === 1 ? 'First thing in the trunk' : `Then a ${bingoName(chain[chain.length - 1]).toLowerCase()}`) : 'Packed',
    repeat: chain.length === 1 ? 'What went in?' : at === 0 ? `All ${chain.length}, in order` : at < chain.length ? `${at} of ${chain.length}` : 'Got them all',
    add: chain.length ? 'Now pack one more' : 'Pack the first thing',
    flat: `It was the ${bingoName(chain[at] ?? '').toLowerCase()}`,
    shut: 'Not one thing left behind',
    done: '',
  }[stage];

  return (
    <View style={{ flex: 1, backgroundColor: scenePalette('plains', phase).ground }}>
      <View style={{ position: 'absolute' }}><Backdrop biome="plains" phase={phase} width={full} height={Math.round(height * 0.44)} /></View>
      <View style={{ ...col, flex: 1, paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: Math.max(insets.bottom, 14) }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 48 }}>
          <RoundButton icon="close" label="Leave this round" onPress={() => setLeaving(true)} />
          {!solo && (
            <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'flex-end', gap: 2 }}>
              {players.map((p) => <View key={p.id} accessible accessibilityLabel={`${p.name}${out.includes(p.id) ? ', out' : ''}`} style={{ opacity: out.includes(p.id) ? 0.45 : 1 }}><Vehicle ride={p.ride} paint={p.paint} top={p.top} size={42} plate=" " shadow={false} mood={out.includes(p.id) ? 'sleepy' : 'idle'} /></View>)}
            </View>
          )}
        </View>
        {stage === 'handoff' ? (
          <>
            <Handoff
              player={player}
              driving={driving}
              miles={miles[player.id] ?? 0}
              line={driving ? 'Keep it. They say it out loud, you tap.' : chain.length === 0 ? 'The trunk is empty. Pack the first thing.' : `${chain.length} ${chain.length === 1 ? 'thing' : 'things'} in the trunk. Remember the order?`}
              ready={driving ? 'Ready to tap' : undefined}
              onReady={() => setStage(chain.length ? 'repeat' : 'add')}
            />
            <Animated.View entering={ZoomIn.duration(300).easing(ease)} pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: height * 0.2, alignItems: 'center' }}>
              <Vehicle ride={player.ride} paint={player.paint} top={player.top} size={230 * unit * (small ? 0.75 : 1)} plate={plateFor(player.name)} alive />
            </Animated.View>
          </>
        ) : (
          <View style={{ flex: 1, justifyContent: 'space-between', gap: 10 }}>
            <View style={{ flex: 1, justifyContent: 'center' }}>
              <TrunkArt player={player} width={Math.min(width - 32, 460 * unit)} items={showing} open={stage !== 'flat'} flat={stage === 'flat'} />
            </View>
            {stage === 'flat' || stage === 'shut' ? (
              <Animated.View entering={FadeInDown.duration(280)} style={{ backgroundColor: ui.card, borderRadius: 22, padding: 16, gap: 12 }}>
                <Txt v="title" size={26} center>{stage === 'shut' ? 'The trunk is full' : solo ? 'Flat tire' : `${player.name} got a flat`}</Txt>
                <Txt v="body" soft center style={{ marginTop: -8 }}>{stage === 'shut' ? line : `${line}, not the ${bingoName(missed ?? '').toLowerCase()}.`}</Txt>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 4 }}>
                  {chain.map((c, n) => <View key={c} style={{ backgroundColor: n === at && stage === 'flat' ? '#FFC91F' : ui.bg, borderRadius: 9, padding: 4 }}><BingoIcon id={c as BingoId} size={30} /></View>)}
                </View>
                <Button label={solo || stage === 'shut' || inPlay.length <= 2 ? 'See the finish line' : 'Drive on without them'} onPress={carryOn} />
              </Animated.View>
            ) : (
              <View style={{ gap: 8 }}>
                <Animated.View key={line} entering={FadeInUp.duration(200)} style={{ alignSelf: 'center', backgroundColor: '#FFF', borderRadius: 12, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 5 }}>
                  <Txt v="heading" size={19} c="#1A1F1D" accessibilityLiveRegion="polite">{line}</Txt>
                </Animated.View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', width: cell * 4 + 25, alignSelf: 'center' }}>
                  {grid.map((id) => {
                    const packed = stage === 'add' ? chain.includes(id) : stage === 'repeat' && chain.slice(0, at).includes(id);
                    return (
                      <Press key={id} sound={null} disabled={watching || packed} onPress={() => tap(id)} accessibilityLabel={bingoName(id)} style={{ width: cell, height: cell, borderRadius: 16, backgroundColor: '#FFFDF4', alignItems: 'center', justifyContent: 'center', opacity: packed ? 0.28 : watching ? 0.6 : 1 }}>
                        <BingoIcon id={id as BingoId} size={cell * 0.78} />
                      </Press>
                    );
                  })}
                </View>
              </View>
            )}
          </View>
        )}
      </View>
      {leaving && <Leave onStay={() => setLeaving(false)} onLeave={back} />}
    </View>
  );
}

/** The back of the player's own car with the lid up. */
function TrunkArt({ player, width, items, open, flat }: { player: Player; width: number; items: string[]; open: boolean; flat: boolean }) {
  const c = paintById(player.paint);
  const h = width * 0.62;
  const lid = useAnimatedStyle(() => ({ transform: [{ translateY: withTiming(open ? 0 : h * 0.3, { duration: 260 }) }, { scaleY: withTiming(open ? 1 : 0.3, { duration: 260 }) }] }), [open, h]);
  const n = items.length;
  const icon = width * (n > 12 ? 0.078 : n > 4 ? 0.103 : n > 2 ? 0.15 : 0.23);
  return (
    <View accessible accessibilityLabel={`In the trunk: ${items.map(bingoName).join(', ') || 'nothing yet'}`} style={{ width, height: h, alignSelf: 'center', transform: [{ rotate: flat ? '-3deg' : '0deg' }] }}>
      <Animated.View style={[{ position: 'absolute', top: 0, left: 0, transformOrigin: 'bottom' }, lid]}>
        <Svg width={width} height={h * 0.34} viewBox="0 0 200 42">
          <Path d="M30 42 L38 8 Q40 2 47 2 H153 Q160 2 162 8 L170 42 Z" fill={c.base} />
          <Path d="M39 40 L45 12 Q46 8 50 8 H150 Q154 8 155 12 L161 40 Z" fill={c.dark} />
          <Path d="M66 18 H134 M62 28 H138" stroke={c.base} strokeWidth={2.600} strokeLinecap="round" />
        </Svg>
      </Animated.View>
      <Svg width={width} height={h * 0.7} viewBox="0 0 200 86.800" style={{ position: 'absolute', bottom: 0 }}>
        <Rect x={26} y={60} width={26} height={26} rx={5} fill="#20262A" />
        <Rect x={148} y={flat ? 66 : 60} width={26} height={flat ? 20 : 26} rx={5} fill="#20262A" />
        <Path d="M12 14 Q14 2 28 2 H172 Q186 2 188 14 L192 58 Q192 72 178 72 H22 Q8 72 8 58 Z" fill={c.base} />
        <Path d="M8 56 H192 V58 Q192 72 178 72 H22 Q8 72 8 58 Z" fill={c.dark} />
        <Path d="M30 4 H170 L166 48 Q165 52 160 52 H40 Q35 52 34 48 Z" fill="#23292B" />
        <Path d="M34 48 Q35 52 40 52 H160 Q165 52 166 48 L166.500 42 H33.500 Z" fill="#3B464A" />
        <Rect x={12} y={24} width={16} height={22} rx={5} fill="#D8352A" /><Rect x={172} y={24} width={16} height={22} rx={5} fill="#D8352A" />
        <Rect x={15} y={38} width={10} height={6} rx={2} fill="#FFE9A8" /><Rect x={175} y={38} width={10} height={6} rx={2} fill="#FFE9A8" />
        <Rect x={4} y={60} width={192} height={8} rx={4} fill="#D9DFDE" />
      </Svg>
      <View style={{ position: 'absolute', left: width * 0.18, right: width * 0.18, bottom: h * 0.285, minHeight: h * 0.36, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'flex-end', gap: width * 0.004 }}>
        {items.map((id) => <Animated.View key={id} entering={FadeInUp.duration(240).easing(ease)}><BingoIcon id={id as BingoId} size={icon} /></Animated.View>)}
      </View>
      <View style={{ position: 'absolute', bottom: h * 0.115, alignSelf: 'center', backgroundColor: '#FFF', borderRadius: 5, paddingHorizontal: 8, paddingTop: 3, borderWidth: 2, borderColor: '#23406B' }}>
        <Txt v="label" px={width * 0.043} c="#23406B">{plateFor(player.name)}</Txt>
      </View>
    </View>
  );
}
