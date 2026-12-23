import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useKeepAwake } from 'expo-keep-awake';
import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, FadeInDown, FadeInUp, SlideInRight, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { RoadScene } from '../art/RoadScene';
import { plateFor, Vehicle } from '../art/Vehicle';
import { prompts } from '../content/overheat';
import { shuffle } from '../engine/rng';
import { back, type Routes } from '../nav';
import { buzz, play } from '../services/feel';
import { replay } from '../services/fuel';
import { useApp } from '../state/store';
import { sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { Button } from '../ui/Button';
import { Txt } from '../ui/Txt';
import { partyTally, useParty } from './party';
import { Overhead } from './round/boards';
import { Leave } from './round/Leave';
import { Results } from './round/Results';
import { RoundTop } from './round/RoundTop';

const SAFE = 10;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
/** Nobody knows how long the engine lasts, not even the gauge. */
const newFuse = () => 18 + Math.random() * 24;
type Stage = 'ready' | 'run' | 'boom' | 'done';

export function Overheat({ route }: NativeStackScreenProps<Routes, 'Overheat'>) {
  useKeepAwake();
  const { count } = route.params;
  const insets = useSafeAreaInsets();
  const { full, height, unit, ui, phase, col } = useTheme();
  const players = useParty(route.params.players);
  const [picks] = useState(() => {
    const seen = new Set(useApp.getState().seen);
    const all = shuffle(prompts.map((_, i) => i), Math.random);
    return [...all.filter((i) => !seen.has(`oh${i}`)), ...all.filter((i) => seen.has(`oh${i}`))].slice(0, count);
  });
  const [i, setI] = useState(0);
  const [up, setUp] = useState(0);
  const [said, setSaid] = useState(0);
  const [stage, setStage] = useState<Stage>('ready');
  const [heat, setHeat] = useState(0);
  const [miles, setMiles] = useState<Record<string, number>>({});
  const [leaving, setLeaving] = useState(false);
  const fuse = useRef({ total: 30, gone: 0, tick: 0 });

  const player = players[up];
  const after = players[(up + 1) % players.length];
  const double = count > 1 && i === count - 1;
  const running = stage === 'run' && !leaving;

  useEffect(() => {
    if (!running) return;
    const STEP = 0.1;
    const t = setInterval(() => {
      const f = fuse.current;
      f.gone += STEP;
      f.tick += STEP;
      const share = f.gone / f.total;
      const now = share < 0.4 ? 0 : share < 0.75 ? 1 : 2;
      setHeat(now);
      if (f.tick >= [0.9, 0.5, 0.25][now]) {
        f.tick = 0;
        play('tick');
      }
      if (f.gone < f.total) return;
      clearInterval(t);
      setStage('boom');
      play('blow');
      buzz('error');
    }, STEP * 1000);
    return () => clearInterval(t);
  }, [running]);

  const begin = () => {
    fuse.current = { total: newFuse(), gone: 0, tick: 0 };
    setHeat(0);
    setSaid(0);
    setStage('run');
  };
  const next = () => {
    setUp((n) => (n + 1) % players.length);
    setSaid(said + 1);
    play('honk');
  };
  const giveBack = () => {
    setUp((n) => (n - 1 + players.length) % players.length);
    setSaid(said - 1);
    play('wrong');
  };
  const settle = () => {
    // Whoever was up when it blew is sitting this one out, and starts the next.
    setMiles((m) => Object.fromEntries(players.map((p) => [p.id, (m[p.id] ?? 0) + (p.id === player.id ? 0 : SAFE * (double ? 2 : 1))])));
    if (i + 1 >= count) return setStage('done');
    setI(i + 1);
    setStage('ready');
  };

  if (stage === 'done') return <Results game="overheat" mode="pass" players={players} tally={partyTally(players, miles)} qids={picks.map((n) => `oh${n}`)} onAgain={() => replay('Overheat', route.params)} />;

  const horizon = height * 0.42;
  const size = 218 * unit * (height < 700 ? 0.82 : 1);
  const boom = stage === 'boom';
  return (
    <View style={{ flex: 1 }}>
      <View style={{ position: 'absolute' }}><RoadScene biome="desert" phase={phase} width={full} height={height} horizon={horizon} boost={said} /></View>
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#D8352A', opacity: stage === 'ready' ? 0 : boom ? 0.42 : heat * 0.14 }} />
      <View style={{ ...col, flex: 1, paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: Math.max(insets.bottom, 14) }}>
        <RoundTop what="Round" at={i} of={count} player={player} onClose={() => setLeaving(true)} />
        <Overhead tag="Name" text={prompts[picks[i]]} color="#2F3538" edge="#1A1F1D" />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 10 }}>
          <Shaking heat={stage === 'run' ? heat : 0}>
            <Animated.View key={`${player.id}${said}`} entering={SlideInRight.duration(240).easing(ease)} style={{ alignItems: 'center' }}>
              {(boom || (stage === 'run' && heat > 0)) && <Steam size={size} big={boom} />}
              <Vehicle ride={player.ride} paint={player.paint} top={player.top} size={size} plate={plateFor(player.name)} mood={boom ? 'sad' : 'idle'} alive />
            </Animated.View>
          </Shaking>
        </View>
        {boom ? (
          <Animated.View entering={ZoomIn.duration(260).easing(ease)} style={{ backgroundColor: ui.card, borderRadius: 22, padding: 16, gap: 12 }}>
            <Txt v="title" size={26} center>{`${player.name} overheated`}</Txt>
            <Txt v="body" soft center style={{ marginTop: -8 }}>{`${players.length > 2 ? 'Everyone else gets' : `${after.name} gets`} ${SAFE * (double ? 2 : 1)} miles${said ? `. You named ${said} between you.` : '.'}`}</Txt>
            <Button label={i + 1 >= count ? 'See the finish line' : 'Cool down, next round'} onPress={settle} />
          </Animated.View>
        ) : stage === 'ready' ? (
          <Animated.View entering={FadeInUp.duration(280).easing(ease)} style={{ backgroundColor: ui.card, borderRadius: 22, padding: 16, gap: 12 }}>
            <Txt v="title" size={25} center>{`${player.name} goes first`}</Txt>
            <Txt v="body" soft center style={{ marginTop: -8 }}>{double ? 'Last lap, double miles. Say one, tap, and it’s the next person’s turn.' : 'Say one, tap, and it’s the next person’s turn. No repeats. Don’t be up when it blows.'}</Txt>
            <Button label="Start the engine" sound="roll" onPress={begin} />
          </Animated.View>
        ) : (
          <Animated.View entering={FadeInDown.duration(240)} style={{ gap: 10 }}>
            <View style={{ backgroundColor: ui.card, borderRadius: 18, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, height: 74, gap: 12 }}>
              <HeatGauge heat={heat} size={64} />
              <Txt v="title" size={24} style={{ flex: 1, top: 2 }} numberOfLines={1}>{`${player.name}, go!`}</Txt>
            </View>
            <Button label={`Good one, over to ${after.name}`} sound={null} onPress={next} />
            <View style={{ opacity: said ? 1 : 0 }}><Button small tone="white" label="That doesn’t count" disabled={said === 0} sound={null} onPress={giveBack} /></View>
          </Animated.View>
        )}
      </View>
      {leaving && <Leave onStay={() => setLeaving(false)} onLeave={back} />}
    </View>
  );
}

const HeatGauge = ({ heat, size }: { heat: number; size: number }) => {
  const turn = useAnimatedStyle(() => ({ transform: [{ rotate: withRepeat(withSequence(withTiming(`${[-52, 4, 48][heat] - 5}deg`, { duration: 380 }), withTiming(`${[-52, 4, 48][heat] + 5}deg`, { duration: 380 })), -1, true) }] }), [heat]);
  return (
    <View accessible accessibilityLabel={['Running fine', 'Getting hot', 'About to blow'][heat]} style={{ width: size, height: size * 0.72, overflow: 'hidden' }}>
      <Svg width={size} height={size * 0.72} viewBox="0 0 100 72">
        <Path d="M10 62 A44 44 0 0 1 29 22" stroke="#7CC7EA" strokeWidth={13} fill="none" />
        <Path d="M32 20 A44 44 0 0 1 68 20" stroke={sign.yellow} strokeWidth={13} fill="none" />
        <Path d="M71 22 A44 44 0 0 1 90 62" stroke={sign.red} strokeWidth={13} fill="none" />
      </Svg>
      <Animated.View style={[{ position: 'absolute', left: size / 2 - 2, top: size * 0.16, width: 4, height: size * 0.84, alignItems: 'center' }, turn]}>
        <View style={{ width: 5, height: size * 0.42, borderRadius: 3, backgroundColor: '#8B9694' }} />
      </Animated.View>
      <View style={{ position: 'absolute', left: size / 2 - 6, bottom: size * 0.09, width: 12, height: 12, borderRadius: 6, backgroundColor: '#8B9694' }} />
    </View>
  );
};

function Shaking({ heat, children }: { heat: number; children: React.ReactNode }) {
  const still = useReducedMotion();
  const x = useSharedValue(0);
  useEffect(() => {
    x.value = heat && !still ? withRepeat(withTiming(1, { duration: heat === 2 ? 45 : 80 }), -1, true) : withTiming(0.5);
  }, [heat, still, x]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: (x.value - 0.5) * heat * 5 }, { rotate: `${(x.value - 0.5) * heat * 1.6}deg` }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

/** Steam from under the hood. */
function Steam({ size, big }: { size: number; big: boolean }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withRepeat(withTiming(1, { duration: big ? 1500 : 1100, easing: Easing.out(Easing.quad) }), -1);
  }, [big, t]);
  const rise = useAnimatedStyle(() => ({ opacity: Math.min(1, (1 - t.value) * 1.6), transform: [{ translateY: -t.value * size * (big ? 0.55 : 0.32) }, { scale: 0.6 + t.value * (big ? 1.1 : 0.6) }] }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: size * (big ? 0.02 : 0.1), zIndex: 2 }, rise]}>
      <Svg width={size * 0.8} height={size * 0.44} viewBox="0 0 100 55">
        <G fill="#FFF" opacity={big ? 0.95 : 0.8}><Circle cx={24} cy={36} r={13} /><Circle cx={44} cy={24} r={18} /><Circle cx={68} cy={28} r={15} /><Circle cx={82} cy={40} r={10} /><Circle cx={52} cy={41} r={13} /></G>
      </Svg>
    </Animated.View>
  );
}
