import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useKeepAwake } from 'expo-keep-awake';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RoadScene } from '../art/RoadScene';
import { plateFor, Vehicle } from '../art/Vehicle';
import { visorWords } from '../content/visor';
import { shuffle } from '../engine/rng';
import { back, type Routes } from '../nav';
import { buzz, play } from '../services/feel';
import { replay } from '../services/fuel';
import type { Player } from '../state/store';
import { sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { Button, RoundButton } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { twoLines } from '../ui/lines';
import { Press } from '../ui/Press';
import { Txt } from '../ui/Txt';
import { partyTally, useParty } from './party';
import { Leave } from './round/Leave';
import { Results } from './round/Results';
import { RoundTop } from './round/RoundTop';

const SECONDS = 60;
const PER_WORD = 10;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

type Word = ReturnType<typeof visorWords>[number];
type Called = { word: string; got: boolean };
type Stage = 'handoff' | 'count' | 'play' | 'list' | 'done';

/** The phone goes on your forehead like a sun visor, and everybody else gives clues. */
export function Visor({ route }: NativeStackScreenProps<Routes, 'Visor'>) {
  useKeepAwake();
  const { count, topics, driverId } = route.params;
  const insets = useSafeAreaInsets();
  const { full, height, unit, ui, phase, col } = useTheme();
  const players = useParty(route.params.players);
  const [turn, setTurn] = useState(0);
  const [stage, setStage] = useState<Stage>('handoff');
  const [called, setCalled] = useState<Called[]>([]);
  const [miles, setMiles] = useState<Record<string, number>>({});
  const [best, setBest] = useState(0);
  const [used] = useState(() => new Set<string>());
  const [leaving, setLeaving] = useState(false);

  const turns = count * players.length;
  const player = players[turn % players.length];
  const driving = player.id === driverId;
  const double = count > 1 && turn >= turns - players.length;
  const got = called.filter((c) => c.got).length;
  const worth = got * PER_WORD * (double ? 2 : 1);

  const finish = () => {
    setMiles((m) => ({ ...m, [player.id]: (m[player.id] ?? 0) + worth }));
    setBest((b) => Math.max(b, got));
    setCalled([]);
    if (turn + 1 >= turns) return setStage('done');
    setTurn(turn + 1);
    setStage('handoff');
  };

  if (stage === 'done') return <Results game="visor" mode="pass" players={players} tally={partyTally(players, miles, { visorBest: best })} qids={[]} onAgain={() => replay('Visor', route.params)} />;

  if (stage === 'count' || stage === 'play')
    return (
      <View style={{ flex: 1 }}>
        {stage === 'count' ? (
          <Countdown player={player} onDone={() => setStage('play')} />
        ) : (
          <Forehead player={player} topics={topics} used={used} onClose={() => setLeaving(true)} paused={leaving} onDone={(list) => { setCalled(list); setStage('list'); }} />
        )}
        {leaving && <Leave onStay={() => setLeaving(false)} onLeave={back} />}
      </View>
    );

  const horizon = height * 0.46;
  return (
    <View style={{ flex: 1, backgroundColor: ui.bg }}>
      <View style={{ position: 'absolute' }}><RoadScene biome="desert" phase={phase} width={full} height={height} horizon={horizon} /></View>
      <View style={{ ...col, flex: 1, paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: Math.max(insets.bottom, 14) }}>
        <RoundTop what="Turn" at={turn} of={turns} player={player} onClose={() => setLeaving(true)} />
        {stage === 'handoff' ? (
          <View key={turn} style={{ flex: 1, justifyContent: 'space-between', paddingTop: 22 }}>
            <Animated.View entering={FadeInDown.duration(300).easing(ease)} style={{ backgroundColor: '#FFF', borderRadius: 22, padding: 20, gap: 4 }}>
              <Txt v="hero" px={34 * unit} c="#1A1F1D" center>{driving ? `${player.name} is guessing` : `Pass it to ${player.name}`}</Txt>
              <Txt v="body" c="#4E5753" center>{driving ? 'A passenger holds up the word where the driver can’t see it, and taps for them.' : 'Hold it sideways on your forehead, screen facing out. Everyone else gives clues without saying the word.'}</Txt>
              {double && <Txt v="label" c={sign.redDeep} center>Last lap. Every word pays double.</Txt>}
            </Animated.View>
            <Demo player={player} unit={unit * (height < 700 ? 0.8 : 1)} driving={driving} />
            <Button label={driving ? 'Ready to hold it up' : `I’m ${player.name}`} sound={player.ride} onPress={() => setStage('count')} />
          </View>
        ) : (
          <View style={{ flex: 1, paddingTop: 18, gap: 14 }}>
            <Animated.View entering={FadeInDown.duration(300).easing(ease)} style={{ flex: 1, backgroundColor: ui.card, borderRadius: 22, overflow: 'hidden' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, paddingBottom: 10, borderBottomWidth: 1, borderColor: ui.line }}>
                <Vehicle ride={player.ride} paint={player.paint} top={player.top} size={70} plate={plateFor(player.name)} mood={got ? 'happy' : 'sad'} />
                <View style={{ flex: 1 }}>
                  <Txt v="title" size={25}>{`${got} ${got === 1 ? 'word' : 'words'}`}</Txt>
                  <Txt v="strong" size={16} soft>{worth ? `+${worth} miles` : 'No miles this time'}</Txt>
                </View>
              </View>
              <ScrollView contentContainerStyle={{ padding: 10, paddingHorizontal: 14 }}>
                {called.map((c, i) => (
                  <Press key={c.word} sound="tick" onPress={() => setCalled((l) => l.map((x, n) => (n === i ? { ...x, got: !x.got } : x)))} accessibilityRole="checkbox" accessibilityState={{ checked: c.got }} accessibilityLabel={c.word} scaleTo={0.99} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48, gap: 12 }}>
                    <View style={{ width: 32, height: 32, borderRadius: 9, backgroundColor: c.got ? sign.greenLit : ui.raised, alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name={c.got ? 'check' : 'close'} size={21} stroke={c.got ? 4 : 3} color={c.got ? '#FFF' : ui.faint} />
                    </View>
                    <Txt v="label" size={19} c={c.got ? ui.ink : ui.faint} style={{ flex: 1, top: 1 }}>{c.word}</Txt>
                  </Press>
                ))}
                {called.length === 0 && <Txt v="body" soft center style={{ paddingVertical: 30 }}>Not a single word. Blame the clues.</Txt>}
                {called.length > 0 && <Txt v="small" soft center style={{ paddingTop: 10 }}>Tap a word to change it.</Txt>}
              </ScrollView>
            </Animated.View>
            <Button label={turn + 1 >= turns ? 'See the finish line' : `Next up, ${players[(turn + 1) % players.length].name}`} onPress={finish} />
          </View>
        )}
      </View>
      {leaving && <Leave onStay={() => setLeaving(false)} onLeave={back} />}
    </View>
  );
}

/** Shows how to hold it: the word faces out, and which hand means what. Seen from the front, right is on the left. */
const Demo = ({ player, unit, driving }: { player: Player; unit: number; driving: boolean }) => (
  <Animated.View entering={ZoomIn.delay(80).duration(320).easing(ease)} style={{ alignItems: 'center', gap: 14 * unit }}>
    <View style={{ alignItems: 'center' }}>
      <View style={{ zIndex: 2, marginBottom: -52 * unit, backgroundColor: '#1A1F1D', borderRadius: 13 * unit, padding: 6 * unit, flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ width: 154 * unit, height: 74 * unit, borderRadius: 8 * unit, backgroundColor: '#6A3F9C', alignItems: 'center', justifyContent: 'center' }}>
          <Txt v="title" px={34 * unit} c="#FFF" style={{ top: 2 }}>Taco</Txt>
        </View>
      </View>
      <Vehicle ride={player.ride} paint={player.paint} size={196 * unit} plate={plateFor(player.name)} alive />
    </View>
    {!driving && (
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Hand color={sign.greenLit} icon="check" title="Right hand" line="Got it" />
        <Hand color={sign.orangeDeep} icon="next" title="Left hand" line="Pass" />
      </View>
    )}
  </Animated.View>
);
const Hand = ({ color, icon, title, line }: { color: string; icon: 'check' | 'next'; title: string; line: string }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FFF', borderRadius: 14, padding: 7, paddingRight: 14 }}>
    <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={25} stroke={4} color="#FFF" /></View>
    <View>
      <Txt v="tiny" c="#4E5753">{title}</Txt>
      <Txt v="label" size={17} c="#1A1F1D">{line}</Txt>
    </View>
  </View>
);

/** The app stays upright, so anything meant for a phone held sideways is turned here. */
function Sideways({ color, children }: { color: string; children: (w: number, h: number) => React.ReactNode }) {
  const { full, height } = useTheme();
  const turned = height > full;
  const w = turned ? height : full;
  const h = turned ? full : height;
  return (
    <View style={{ flex: 1, backgroundColor: color, overflow: 'hidden' }}>
      <View style={{ position: 'absolute', width: w, height: h, left: (full - w) / 2, top: (height - h) / 2, transform: turned ? [{ rotate: '90deg' }] : [] }}>{children(w, h)}</View>
    </View>
  );
}

function Countdown({ player, onDone }: { player: Player; onDone: () => void }) {
  const [n, setN] = useState(3);
  useEffect(() => {
    play('tick');
    const t = setTimeout(() => (n > 1 ? setN(n - 1) : onDone()), 900);
    return () => clearTimeout(t);
    // onDone is new on every render, but only the last tick calls it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  return (
    <Sideways color="#2A3230">
      {(w, h) => (
        <View style={{ width: w, height: h, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View key={n} entering={ZoomIn.duration(240)}><Txt v="hero" px={h * 0.5} c={sign.yellow}>{n}</Txt></Animated.View>
          <Txt v="heading" px={h * 0.075} c="#FFF">{`Up on your forehead, ${player.name}`}</Txt>
        </View>
      )}
    </Sideways>
  );
}

/** One minute of words. The whole screen is two buttons, because nobody can see what they are tapping. */
function Forehead({ player, topics, used, onDone, onClose, paused }: { player: Player; topics: string[]; used: Set<string>; onDone: (list: Called[]) => void; onClose: () => void; paused: boolean }) {
  const [words] = useState<Word[]>(() => {
    const all = visorWords(topics, !!player.kid && !topics.length);
    const fresh = all.filter((w) => !used.has(w.word));
    return shuffle(fresh.length > 25 ? fresh : all, Math.random);
  });
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(SECONDS);
  const [list, setList] = useState<Called[]>([]);
  const [flash, setFlash] = useState<'got' | 'pass' | null>(null);
  const over = left <= 0;
  const word = words[i % words.length];

  useEffect(() => {
    if (paused || over) return;
    const t = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [paused, over]);
  useEffect(() => {
    if (left > 0 && left <= 5) play('tick');
  }, [left]);
  useEffect(() => {
    used.add(word.word);
  }, [used, word]);
  useEffect(() => {
    if (!over) return;
    play('honk');
    buzz('error');
    // The word on screen when time ran out goes on the list too, in case somebody was mid-shout.
    const t = setTimeout(() => onDone(flash || list.some((c) => c.word === word.word) ? list : [...list, { word: word.word, got: false }]), 1300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);

  const call = (got: boolean) => {
    if (flash || over || paused) return;
    setList((l) => [...l, { word: word.word, got }]);
    setFlash(got ? 'got' : 'pass');
    play(got ? 'right' : 'roll');
    buzz(got ? 'success' : 'medium');
    setTimeout(() => {
      setFlash(null);
      setI((n) => n + 1);
    }, 420);
  };

  const color = over ? sign.red : flash === 'got' ? sign.greenLit : flash === 'pass' ? sign.orangeDeep : word.color;
  const said = over ? ['Time!'] : flash === 'got' ? ['Got it!'] : flash === 'pass' ? ['Pass'] : twoLines(word.word, 10);
  return (
    <Sideways color={color}>
      {(w, h) => {
        const longest = Math.max(...said.map((s) => s.length));
        const px = Math.min(h * (said.length > 1 ? 0.27 : 0.36), (w * 0.86) / (longest * 0.6));
        return (
          <View style={{ width: w, height: h }}>
            <View pointerEvents="none" style={{ position: 'absolute', top: h * 0.13, bottom: h * 0.2, left: 0, right: 0, alignItems: 'center', justifyContent: 'center' }}>
              <Animated.View key={said.join()} entering={ZoomIn.duration(180)} accessibilityLiveRegion="polite">
                {said.map((s) => <Txt key={s} v="hero" px={px} c="#FFF" center numberOfLines={1} maxFontSizeMultiplier={1} style={{ lineHeight: px * 1.08 }}>{s}</Txt>)}
              </Animated.View>
            </View>
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, flexDirection: 'row' }}>
              <Pressable accessibilityRole="button" accessibilityLabel="Got it" onPress={() => call(true)} style={{ flex: 1 }} />
              <Pressable accessibilityRole="button" accessibilityLabel="Pass" onPress={() => call(false)} style={{ flex: 1 }} />
            </View>
            <View pointerEvents="none" style={{ position: 'absolute', left: h * 0.08, right: h * 0.08, bottom: h * 0.075, flexDirection: 'row', alignItems: 'center', gap: h * 0.05 }}>
              <Txt v="heading" px={h * 0.066} c="rgba(255,255,255,0.9)">Got it</Txt>
              <View style={{ flex: 1, height: h * 0.042, borderRadius: h * 0.021, backgroundColor: 'rgba(0,0,0,0.28)', overflow: 'hidden' }}>
                <View style={{ width: `${(Math.max(0, left) / SECONDS) * 100}%`, height: '100%', backgroundColor: left <= 10 ? sign.yellow : '#FFF', borderRadius: h * 0.021 }} />
              </View>
              <Txt v="heading" px={h * 0.066} c="rgba(255,255,255,0.9)">Pass</Txt>
            </View>
            <View pointerEvents="box-none" style={{ position: 'absolute', top: h * 0.045, left: 0, right: 0, alignItems: 'center' }}>
              <Txt v="title" px={h * 0.105} c="#FFF" accessibilityLabel={`${left} seconds left`}>{Math.max(0, left)}</Txt>
            </View>
            {/* In a corner nobody holds: past the camera, above the thumb. */}
            <Animated.View entering={FadeIn} style={{ position: 'absolute', top: h * 0.05, right: h * 0.08 }}>
              <RoundButton icon="close" label="Leave this round" bg="rgba(0,0,0,0.28)" tint="#FFF" onPress={onClose} />
            </Animated.View>
          </View>
        );
      }}
    </Sideways>
  );
}
