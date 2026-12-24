import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useKeepAwake } from 'expo-keep-awake';
import React, { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, SlideInLeft, SlideInRight, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Convoy, RoadScene } from '../art/RoadScene';
import { DriveIn } from '../art/DriveIn';
import { plateFor, Vehicle, type Mood } from '../art/Vehicle';
import { gameById, type GameId } from '../content/games';
import { cardFor } from '../engine/cards';
import { judge, nearest } from '../engine/scoring';
import { LIMIT, MAX_PLAYERS, RoomGuest, RoomHost } from '../engine/room';
import { back, home, type Routes } from '../nav';
import { monitor, rooms, type RoomPlayer, type RoomState } from '../services';
import { buzz, play } from '../services/feel';
import { startRound } from '../services/fuel';
import { newCode } from '../services/rooms';
import { formatMiles, showsAds, useApp } from '../state/store';
import { sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { face } from '../theme/type';
import { Button, RoundButton } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Txt } from '../ui/Txt';
import { middle, NumberRoad } from './round/Ballpark';
import { Exits, Overhead, ShapeSign, SignPost, TrueFalse, WoodSign } from './round/boards';
import { Leave } from './round/Leave';
import { RatherBoard } from './round/Rather';
import { Results, type Tally } from './round/Results';
import { kindGame } from './round/Round';
import { lineFor, voices } from '../content/voices';
import { Verdict } from './round/Verdict';

/** One seat per app launch. The saved player is always called "me", which would clash across phones. */
const seatId = `p${Math.random().toString(36).slice(2, 10)}`;

function useRoom(p: Routes['Room']) {
  const [state, setState] = useState<RoomState | null>(null);
  const [code] = useState(() => p.code ?? newCode());
  const [reach, setReach] = useState<'live' | 'local' | null>(null);
  const [up, setUp] = useState(true);
  const [ended, setEnded] = useState(false);
  const host = useRef<RoomHost | null>(null);
  const guest = useRef<RoomGuest | null>(null);

  useEffect(() => {
    let gone = false;
    const s = useApp.getState();
    const me = { ...s.me, name: s.me.name || 'Guest', id: seatId };
    rooms
      .open(code)
      .then((link) => {
        if (gone) return link.close();
        setReach(link.reach);
        if (p.role === 'host') host.current = new RoomHost({ link, me, game: p.game ?? 'mix', count: p.count ?? 10, topics: p.topics ?? [], adFree: !showsAds(s), seen: s.seen, onState: setState });
        else guest.current = new RoomGuest({ link, me, onState: setState, onLink: setUp, onEnd: () => setEnded(true) });
      })
      .catch((e) => {
        monitor.error(e, 'room.open');
        setEnded(true);
      });
    return () => {
      gone = true;
      host.current?.close();
      guest.current?.close();
      host.current = null;
      guest.current = null;
    };
  }, [code, p]);

  return { state, code, reach, up, ended, host, guest };
}

export function Room({ route }: NativeStackScreenProps<Routes, 'Room'>) {
  useKeepAwake();
  const p = route.params;
  const { state, code, reach, up, ended, host, guest } = useRoom(p);
  const [leaving, setLeaving] = useState(false);
  /** The round this phone has already left the finish line of. */
  const [rested, setRested] = useState<number | null>(null);
  const isHost = p.role === 'host';
  const phase = state?.phase ?? 'lobby';

  const begin = () => {
    if (!startRound()) return;
    play('honk');
    host.current?.start(useApp.getState().seen);
  };

  if (ended)
    return (
      <Lobby code={code} title="The game is over" line="The player who opened this game has left.">
        <Button label="Back to the road" onPress={home} />
      </Lobby>
    );

  let body: React.ReactNode;
  if (!state || phase === 'lobby' || (phase === 'done' && rested === state.seed)) {
    const hostName = state?.players.find((x) => x.id === state.hostId)?.name;
    const count = state?.players.length ?? 0;
    body = (
      <Lobby
        code={code}
        title={gameById((state?.game ?? p.game ?? 'mix') as GameId).name}
        line={isHost ? 'Join a game, then type this code' : !state ? 'Looking for this game' : hostName ? `Waiting for ${hostName} to start` : undefined}
        players={state?.players}
        onLeave={() => (count > 1 ? setLeaving(true) : back())}
      >
        {isHost ? (
          <>
            {reach === 'local' && <Txt v="small" c="#D5D3C8" center>Real phones can join once the shared game server is on. Demo players show how it feels.</Txt>}
            <Button tone="white" icon="plus" label="Add a demo player" disabled={!state || (state.players.filter((x) => x.bot).length >= 4 || count >= MAX_PLAYERS)} sound="roll" onPress={() => host.current?.addDemo()} />
            <Button label={count < 2 ? 'Waiting for someone to join' : `Start with ${count} players`} disabled={count < 2} sound={null} onPress={begin} />
          </>
        ) : (
          <>
            {!state && <Txt v="small" c="#D5D3C8" center>If nothing happens, check the code with whoever opened the game.</Txt>}
            <Button tone="white" label="Leave" onPress={back} />
          </>
        )}
      </Lobby>
    );
  } else if (phase === 'done') {
    const tally: Tally = {
      miles: Object.fromEntries(state.players.map((x) => [x.id, x.miles])),
      right: Object.fromEntries(state.players.map((x) => [x.id, x.right])),
      streak: Object.fromEntries(state.players.map((x) => [x.id, x.streak])),
      best: state.players.find((x) => x.id === seatId)?.best ?? 0,
      answered: state.qids.length,
      noHintRiddles: 0,
      signs: 0,
      bullseyes: 0,
    };
    body = (
      <Results
        key={state.seed}
        game={state.game as GameId}
        mode="room"
        players={state.players.slice(0, 6)}
        tally={tally}
        qids={state.qids}
        meId={seatId}
        skipAds={state.adFree}
        againLabel={isHost ? 'Go again' : 'Stay'}
        onAgain={() => (isHost ? begin() : setRested(state.seed))}
        onHome={home}
      />
    );
  } else {
    body = <Ask key={`${state.seed}-${state.i}`} state={state} isHost={isHost} onAnswer={(n, ms) => (isHost ? host.current?.answer(seatId, n, ms) : guest.current?.answer(n))} onNext={() => host.current?.next()} onLeave={() => setLeaving(true)} />;
  }

  return (
    <View style={{ flex: 1 }}>
      {body}
      {!up && !isHost && state && phase !== 'done' && (
        <Animated.View entering={FadeInDown} pointerEvents="none" style={{ position: 'absolute', bottom: 24, left: 24, right: 24, backgroundColor: sign.redDeep, borderRadius: 14, padding: 14 }}>
          <Txt v="strong" c="#FFF" center>No signal from the host. Hold on, it will catch up.</Txt>
        </Animated.View>
      )}
      {leaving && <Leave title={isHost ? 'End the game?' : 'Leave this game?'} body={isHost ? 'You opened this game, so it ends for everyone.' : 'The others can keep playing without you.'} leave={isHost ? 'End it' : 'Leave'} onStay={() => setLeaving(false)} onLeave={back} />}
    </View>
  );
}

function Lobby({ code, title, line, players = [], children, onLeave = home }: { code: string; title: string; line?: string; players?: RoomPlayer[]; children: React.ReactNode; onLeave?: () => void }) {
  const insets = useSafeAreaInsets();
  const { width, height, unit, col } = useTheme();
  const top = insets.top + 66;
  const screenH = 200 * unit;
  const lot = top + screenH + 60 * unit;
  const n = players.length;
  const cols = n <= 4 ? Math.max(n, 2) : n <= 6 ? 3 : 4;
  const cell = (width - 24) / cols;
  const size = Math.min(cell * 0.92, (n <= 2 ? 128 : n <= 4 && cols === 4 ? 92 : 104) * unit);
  return (
    <View style={{ flex: 1 }}>
      <DriveIn height={height} top={top} screenH={screenH}>
        <Txt v="label" px={17 * unit} c="#4E5753">{title}</Txt>
        <View accessible accessibilityLabel={`Code ${code.split('').join(' ')}`} style={{ flexDirection: 'row', gap: 14 * unit, marginVertical: 2 }}>
          {code.split('').map((c, i) => <Txt key={i} px={76 * unit} c="#1A1F1D" style={{ fontFamily: face.black, lineHeight: 84 * unit, top: 6 }}>{c}</Txt>)}
        </View>
        {line && <Txt v="strong" px={16.5 * unit} c="#1A1F1D" center>{line}</Txt>}
      </DriveIn>
      <View style={{ ...col, paddingTop: insets.top + 8, paddingHorizontal: 16 }}><RoundButton icon="close" label="Leave" onPress={onLeave} /></View>
      <ScrollView style={{ marginTop: lot - insets.top - 52 }} contentContainerStyle={{ ...col, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-start', paddingHorizontal: 12, flexGrow: 1, alignContent: 'center' }}>
        {players.map((p, i) => (
          <Animated.View key={p.id} entering={(i % 2 ? SlideInRight : SlideInLeft).duration(460)} style={{ width: cell, alignItems: 'center', paddingBottom: 8 }}>
            <Vehicle ride={p.ride} paint={p.paint} top={p.top} size={size} plate={plateFor(p.name)} alive />
            <Txt v="label" size={16} c="#FFF" numberOfLines={1}>{p.name}</Txt>
            {(p.id === seatId || p.bot) && <Txt v="tiny" size={13} c="#B9BCC4" style={{ marginTop: -3 }}>{p.bot ? 'Demo' : 'You'}</Txt>}
          </Animated.View>
        ))}
      </ScrollView>
      <View style={{ ...col, paddingHorizontal: 16, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 14), gap: 10 }}>{children}</View>
    </View>
  );
}

/** The speed limit sign counts the seconds you have left. */
function LimitSign({ state }: { state: RoomState }) {
  const [end] = useState(() => Date.now() + state.left);
  const [left, setLeft] = useState(Math.ceil(state.left / 1000));
  const live = state.phase === 'ask';
  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => {
      const n = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft((old) => {
        if (n !== old && n <= 5 && n > 0) play('tick');
        return n;
      });
    }, 200);
    return () => clearInterval(t);
  }, [end, live]);
  const hot = left <= 5;
  return (
    <View accessible accessibilityLabel={`${left} seconds left`} style={{ width: 46, height: 52, borderRadius: 7, backgroundColor: '#FFF', padding: 2.5 }}>
      <View style={{ flex: 1, borderRadius: 5, borderWidth: 2, borderColor: hot ? sign.red : '#1A1F1D', alignItems: 'center', justifyContent: 'center' }}>
        <Txt v="tiny" size={9.5} c={hot ? sign.red : '#1A1F1D'} style={{ lineHeight: 10, top: 1 }}>Limit</Txt>
        <Txt size={23} c={hot ? sign.red : '#1A1F1D'} style={{ fontFamily: face.black, lineHeight: 25, top: 2, fontVariant: ['tabular-nums'] }}>{live ? left : '--'}</Txt>
      </View>
    </View>
  );
}

function Ask({ state, isHost, onAnswer, onNext, onLeave }: { state: RoomState; isHost: boolean; onAnswer: (n: number, ms: number) => void; onNext: () => void; onLeave: () => void }) {
  const insets = useSafeAreaInsets();
  const { ui, full, height, unit, phase: light, col } = useTheme();
  const units = useApp((s) => s.settings.units);
  const card = useMemo(() => cardFor(state.qids[state.i], state.seed), [state.qids, state.i, state.seed]);
  const look = gameById(state.game === 'mix' ? kindGame[card.kind] : (state.game as GameId));
  const [picked, setPicked] = useState<number | null>(null);
  const [asked] = useState(() => Date.now() - Math.max(0, LIMIT - state.left));
  const steer = useSharedValue(0);
  const me = state.players.find((p) => p.id === seatId);
  const revealed = state.phase === 'reveal';
  const mine = state.picks[seatId] ?? picked;
  const ok = revealed ? judge(card, mine) : null;
  const [at, setAt] = useState<number | null>(null);
  const closest = revealed && card.kind === 'number' ? nearest(card, state.picks) : [];
  const waiting = state.players.filter((p) => !p.answered && !p.gone);
  const horizon = height * 0.42;
  const last = state.i + 1 >= state.qids.length;
  const hostName = state.players.find((p) => p.id === state.hostId)?.name ?? 'the host';
  const [before] = useState(() => me?.miles ?? 0);

  const cheer = useEffectEvent(() => play(ok === false ? 'wrong' : 'right', me?.streak));
  useEffect(() => {
    if (!revealed) return;
    cheer();
    buzz(ok === false ? 'error' : 'success');
  }, [revealed, ok]);

  const pick = (n: number) => {
    if (picked !== null || revealed || !me) return;
    setPicked(n);
    play('tick');
    onAnswer(n, Date.now() - asked);
  };
  const live = picked === null && !revealed;
  const mood: Mood = ok === null ? 'idle' : ok ? 'happy' : 'sad';
  const ranked = [...state.players].sort((a, b) => b.miles - a.miles);
  const voice = voices[me?.ride ?? 'camper'] ?? voices.camper;
  const title = card.kind === 'rather' ? ratherSplit(state) : closest.length ? `${closest.includes(seatId) ? 'You' : (state.players.find((p) => p.id === closest[0])?.name ?? 'Someone')} got closest` : mine === null ? 'Out of time' : lineFor(ok ? voice.right : voice.wrong, state.seed + state.i);

  return (
    <View style={{ flex: 1 }}>
      <View style={{ position: 'absolute' }}>
        <RoadScene biome={look.biome} phase={light} width={full} height={height} horizon={horizon} boost={ok ? 1 : 0} />
      </View>
      {me && card.kind !== 'rather' && card.kind !== 'number' && <Convoy players={[me]} moods={{ [me.id]: mood }} width={full} height={height} horizon={horizon} unit={unit} pose="ahead" steer={card.kind === 'tf' ? steer : undefined} />}
      <View style={{ ...col, flex: 1, paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: Math.max(insets.bottom, 14) }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 52 }}>
          <RoundButton icon="close" label="Leave this game" onPress={onLeave} />
          <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'center' }}>
            {state.players.slice(0, 8).map((p) => (
              <View key={p.id} accessible accessibilityLabel={`${p.name} ${p.answered ? 'has answered' : 'is thinking'}`} style={{ marginHorizontal: state.players.length > 5 ? -4 : 1.5, opacity: p.gone ? 0.25 : p.answered || revealed ? 1 : 0.55 }}>
                <Vehicle ride={p.ride} paint={p.paint} top={p.top} size={44} plate=" " shadow={false} mood={revealed && card.kind !== 'rather' ? (judge(card, state.picks[p.id]) ? 'happy' : 'sad') : 'idle'} />
                {p.answered && !revealed && (
                  <Animated.View entering={FadeIn} style={{ position: 'absolute', right: -1, top: 2, width: 18, height: 18, borderRadius: 9, backgroundColor: sign.greenLit, borderWidth: 1.5, borderColor: '#FFF', alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={11} color="#FFF" stroke={4.5} /></Animated.View>
                )}
              </View>
            ))}
          </View>
          <LimitSign state={state} />
        </View>

        {last && !revealed && card.kind !== 'rather' && state.qids.length > 1 && <Txt v="label" size={15.5} c="#1A1F1D" center style={{ alignSelf: 'center', backgroundColor: sign.yellow, borderRadius: 11, overflow: 'hidden', paddingHorizontal: 14, paddingTop: 8, paddingBottom: 5, marginTop: 6 }}>Last lap, double miles</Txt>}
        <View style={{ flex: 1 }}>
          {card.kind === 'tf' ? (
            <TrueFalse card={card} revealed={revealed} picked={picked} onPick={live ? pick : undefined} locked={!live} steer={steer} />
          ) : card.kind === 'rather' ? (
            <View style={{ flex: 1, paddingTop: 10, paddingBottom: 12 }}>
              <RatherBoard id={card.id} a={card.a} b={card.b} players={state.players} votes={(revealed ? state.picks : picked === null || !me ? {} : { [me.id]: picked }) as Record<string, 0 | 1>} done={revealed} onPick={live ? pick : undefined} />
            </View>
          ) : card.kind === 'number' ? (
            <View style={{ flex: 1, justifyContent: 'space-between', gap: 12, paddingBottom: 12 }}>
              <Overhead text={card.q} color={sign.greenLit} edge={sign.green} />
              {me && (
                <View style={{ gap: 12 }}>
                  <NumberRoad card={card} players={state.players} driver={me} at={picked ?? at ?? middle(card)} onMove={live ? setAt : undefined} guesses={state.picks} revealed={revealed} />
                  {live && <Button label="Lock it in" sound="honk" onPress={() => pick(at ?? middle(card))} />}
                </View>
              )}
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, justifyContent: 'space-between', gap: 16, paddingBottom: 8 }}>
              {card.kind === 'shape' ? (
                <ShapeSign code={card.code} unit={unit * (revealed ? 0.6 : 0.92)} />
              ) : card.kind === 'sign' ? (
                <SignPost id={card.sign} unit={unit * (revealed ? 0.6 : 0.88) * (height < 700 ? 0.8 : 1)} />
              ) : card.kind === 'riddle' ? (
                <View style={{ paddingTop: 12 }}><WoodSign title={card.id}><Txt v="question" px={(card.q.length > 90 ? 20 : 23.5) * unit} c="#FFEFD2" center accessibilityRole="header">{card.q}</Txt></WoodSign></View>
              ) : card.kind === 'choice' ? (
                <Overhead text={card.q} color={sign.blue} edge={sign.blueDeep} />
              ) : null}
              {'options' in card && <Exits options={card.options} correct={card.correct} picked={mine} revealed={revealed} locked={!live} onPick={live ? pick : undefined} />}
            </ScrollView>
          )}
        </View>

        {!revealed && !live && (
          <Animated.View entering={FadeInDown.duration(220)} style={{ backgroundColor: ui.card, borderRadius: 16, padding: 13 }}>
            <Txt v="strong" size={16.5} center>{waiting.length === 0 ? 'Everyone is in' : waiting.length === 1 ? `Waiting for ${waiting[0].name}` : `Waiting for ${waiting.length} more`}</Txt>
          </Animated.View>
        )}
        {revealed && me && (
          <Verdict ok={ok} title={title} miles={me.miles - before} streak={me.streak} next={isHost ? (last ? 'See the finish line' : 'Next question') : `Waiting for ${hostName}`} onNext={isHost ? onNext : undefined}>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {ranked.slice(0, 4).map((p, i) => (
                <View key={p.id} style={{ flex: 1, alignItems: 'center', borderRadius: 12, paddingVertical: 7, backgroundColor: p.id === seatId ? (ui.dark ? '#1C5A43' : '#CFF1DD') : ui.bg }}>
                  <Txt v="tiny" size={13} numberOfLines={1}>{i + 1}. {p.name}</Txt>
                  <Txt v="label" size={16}>{formatMiles(p.miles, units)}</Txt>
                </View>
              ))}
            </View>
          </Verdict>
        )}
      </View>
    </View>
  );
}

function ratherSplit(s: RoomState) {
  const votes = Object.values(s.picks);
  const a = votes.filter((v) => v === 0).length;
  const b = votes.length - a;
  if (!votes.length) return 'Nobody could choose';
  if (!a || !b) return 'Everyone agrees';
  return a === b ? 'The car is split' : `${Math.max(a, b)} against ${Math.min(a, b)}`;
}
