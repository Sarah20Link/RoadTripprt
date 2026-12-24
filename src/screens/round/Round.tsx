import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useKeepAwake } from 'expo-keep-awake';
import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, FadeInUp, FadeOut, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Convoy, RoadScene } from '../../art/RoadScene';
import { headOf, plateFor, Vehicle, type Mood } from '../../art/Vehicle';
import { gameById, type GameId } from '../../content/games';
import { cardFor, deal, dealDaily, dealTurns, spoken, type Card } from '../../engine/cards';
import { BULLSEYE, judge, milesFor, nearest, offBy } from '../../engine/scoring';
import { back, type Routes } from '../../nav';
import { buzz, play } from '../../services/feel';
import { hush, say } from '../../services/speech';
import { everyone, today, useApp, type Player } from '../../state/store';
import { sign } from '../../theme/colors';
import { scenePalette } from '../../theme/time';
import { useTheme } from '../../theme/ThemeProvider';
import { Button } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
import { Press } from '../../ui/Press';
import { Txt } from '../../ui/Txt';
import { guessTitle, middle, NumberRoad } from './Ballpark';
import { Campfire, Exits, LetterTray, Marquee, Overhead, ShapeSign, SignPost, TrueFalse, WoodSign, type Pick } from './boards';
import { Leave } from './Leave';
import { RatherBoard } from './Rather';
import { Results, type Tally } from './Results';
import { RoundTop } from './RoundTop';
import { hash } from '../../engine/rng';
import { lineFor, voices } from '../../content/voices';
import { Bubble } from '../../ui/Bubble';
import { Verdict } from './Verdict';

export const kindGame: Record<Card['kind'], GameId> = { choice: 'trivia', tf: 'truefalse', riddle: 'riddles', word: 'marquee', shape: 'shapes', sign: 'signs', number: 'ballpark', rather: 'rather' };

type Phase = 'handoff' | 'ask' | 'reveal' | 'done';
type Outcome = { ok: boolean | null; miles: number; who: string[]; streak: number };

export function Round({ route }: NativeStackScreenProps<Routes, 'Round'>) {
  useKeepAwake();
  const { game, mode, count, topics, players: ids, driverId } = route.params;
  const insets = useSafeAreaInsets();
  const { full, height, unit, ui, phase: light, col } = useTheme();
  const store = useApp.getState();
  const [players] = useState<Player[]>(() => {
    const all = everyone(store);
    const list = ids.map((id) => all.find((p) => p.id === id)).filter((p): p is Player => !!p);
    return list.length ? list : [store.me];
  });
  // In Ballpark the whole car guesses the same number, one after the other.
  const together = game === 'ballpark' && mode === 'pass';
  const turns = mode === 'pass' && game !== 'rather' && !together;
  const [seed] = useState(() => Math.floor(Math.random() * 2 ** 31));
  const [qids] = useState(() => {
    if (game === 'daily') return dealDaily(today());
    const opts = { topics, seen: store.seen, seed, mode };
    return turns ? dealTurns(game, count, players.map((p) => !!p.kid), opts) : deal(game, count, { ...opts, kid: !topics.length && players.every((p) => p.kid) });
  });

  const [i, setI] = useState(0);
  const player = turns ? players[i % players.length] : players[0];
  const driving = !!driverId && player.id === driverId;
  const [phase, setPhase] = useState<Phase>(turns && players.length > 1 ? 'handoff' : 'ask');
  const [picked, setPicked] = useState<Pick>(null);
  const [hints, setHints] = useState(0);
  const [placed, setPlaced] = useState<number[]>([]);
  const [votes, setVotes] = useState<Record<string, 0 | 1>>({});
  const [winners, setWinners] = useState<string[]>([]);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [at, setAt] = useState<number | null>(null);
  const [guesses, setGuesses] = useState<Record<string, number>>({});
  const [leaving, setLeaving] = useState(false);
  const [boost, setBoost] = useState(0);
  const steer = useSharedValue(0);
  const [tally, setTally] = useState<Tally>(() => ({
    miles: Object.fromEntries(players.map((p) => [p.id, 0])),
    right: Object.fromEntries(players.map((p) => [p.id, 0])),
    streak: Object.fromEntries(players.map((p) => [p.id, 0])),
    best: 0,
    answered: 0,
    noHintRiddles: 0,
    signs: 0,
    bullseyes: 0,
  }));

  const card = useMemo(() => cardFor(qids[Math.min(i, qids.length - 1)], seed), [qids, i, seed]);
  const look = gameById(game === 'mix' || game === 'daily' ? kindGame[card.kind] : game);
  const reader = mode === 'reader';
  /** Everybody's last question pays double, so the round stays open to the end. */
  const lastLap = game !== 'rather' && qids.length > 1 && i >= qids.length - (turns ? players.length : 1);
  const readAloud = useApp((s) => s.settings.readAloud);

  useEffect(() => {
    if (readAloud && phase === 'ask') say(spoken(card));
    return hush;
  }, [card, phase, readAloud]);

  /** Bank one question for whoever earned it, then show the verdict. */
  const settle = (ok: boolean, who: Player[], usedHints = hints) => {
    let shown = 0;
    let streakShown = 0;
    setTally((t) => {
      const next = { ...t, miles: { ...t.miles }, right: { ...t.right }, streak: { ...t.streak } };
      const asked = reader ? players : [player];
      asked.forEach((p) => {
        const won = ok && who.some((w) => w.id === p.id);
        next.streak[p.id] = won ? t.streak[p.id] + 1 : 0;
        const m = milesFor(card, { right: won, hints: usedHints, streak: next.streak[p.id], double: lastLap });
        next.miles[p.id] += m;
        if (won) next.right[p.id] += 1;
        next.best = Math.max(next.best, next.streak[p.id]);
      });
      next.answered += 1;
      if (card.kind === 'riddle' && ok && usedHints === 0) next.noHintRiddles += 1;
      if (card.kind === 'sign' && ok) next.signs += 1;
      return next;
    });
    if (ok && who.length) {
      streakShown = (tally.streak[who[0].id] ?? 0) + 1;
      shown = milesFor(card, { right: true, hints: usedHints, streak: streakShown, double: lastLap });
    }
    setOutcome({ ok, miles: shown, who: ok ? who.map((w) => w.id) : [], streak: streakShown });
    setPhase('reveal');
    if (ok) setBoost((n) => n + 1);
    hush();
    play(ok ? 'right' : 'wrong', streakShown);
    buzz(ok ? 'success' : 'error');
  };

  const choose = (n: number) => {
    if (phase !== 'ask' || !('correct' in card)) return;
    setPicked(n);
    settle(n === card.correct, [player]);
  };

  /** Parks one car. When the last one is in, the flag goes up and everybody is paid for how close they got. */
  const park = () => {
    if (card.kind !== 'number' || phase !== 'ask') return;
    const all = { ...guesses, [guesser.id]: at ?? middle(card) };
    setGuesses(all);
    setAt(null);
    play('honk');
    const asked = together ? players : [player];
    if (asked.some((p) => !(p.id in all))) return;
    const close = nearest(card, all);
    const next = { ...tally, miles: { ...tally.miles }, right: { ...tally.right }, streak: { ...tally.streak }, answered: tally.answered + 1 };
    const paid = asked.map((p) => {
      const ok = !!judge(card, all[p.id]);
      next.streak[p.id] = ok ? tally.streak[p.id] + 1 : 0;
      const miles = milesFor(card, { right: ok, streak: next.streak[p.id], pick: all[p.id], closest: close.includes(p.id), double: lastLap });
      next.miles[p.id] += miles;
      if (ok) next.right[p.id] += 1;
      if (offBy(card, all[p.id]) <= BULLSEYE) next.bullseyes += 1;
      next.best = Math.max(next.best, next.streak[p.id]);
      return { id: p.id, ok, miles };
    });
    const front = asked.length > 1 ? paid.filter((p) => close.includes(p.id)) : paid;
    const good = front.some((p) => p.ok);
    setTally(next);
    setOutcome({ ok: asked.length > 1 ? null : good, miles: Math.max(...front.map((p) => p.miles)), who: front.filter((p) => p.ok || asked.length > 1).map((p) => p.id), streak: next.streak[front[0].id] });
    setPhase('reveal');
    if (good) setBoost((n) => n + 1);
    hush();
    setTimeout(() => play(good ? 'right' : 'wrong', next.streak[front[0].id]), 700);
    buzz(good ? 'success' : 'error');
  };

  const place = (tile: number) => {
    if (card.kind !== 'word') return;
    const next = [...placed, tile];
    setPlaced(next);
    if (next.length === card.answer.length) {
      const word = next.map((t) => card.letters[t]).join('');
      if (word === card.answer) settle(true, [player]);
      else {
        play('wrong');
        buzz('error');
        // Keep the letters that came from hints and put the rest back in the tray.
        setTimeout(() => setPlaced((p) => p.slice(0, hints)), 420);
      }
    }
  };
  const wordHint = () => {
    if (card.kind !== 'word') return;
    const want = card.answer[hints];
    const kept = placed.slice(0, hints);
    const tile = card.letters.findIndex((l, n) => l === want && !kept.includes(n));
    const next = [...kept, tile];
    setHints(hints + 1);
    setPlaced(next);
    if (next.length === card.answer.length) settle(false, []);
  };

  const voter = players.find((p) => !(p.id in votes));
  const vote = (side: 0 | 1) => {
    if (!voter) return;
    play('tick');
    const next = { ...votes, [voter.id]: side };
    setVotes(next);
    if (Object.keys(next).length === players.length) {
      setTally((t) => ({ ...t, answered: t.answered + 1, miles: Object.fromEntries(players.map((p) => [p.id, t.miles[p.id] + milesFor(card, { right: true, streak: 0 })])) }));
      setTimeout(() => {
        setPhase('reveal');
        play('right');
      }, 380);
    }
  };

  const advance = () => {
    setPicked(null);
    setHints(0);
    setPlaced([]);
    setVotes({});
    setWinners([]);
    setOutcome(null);
    setAt(null);
    setGuesses({});
    if (i + 1 >= qids.length) return setPhase('done');
    setI(i + 1);
    setPhase(turns && players.length > 1 ? 'handoff' : 'ask');
  };

  if (phase === 'done') return <Results game={game} mode={mode} players={players} tally={tally} qids={qids} params={route.params} />;

  const voice = voices[player.ride] ?? voices.camper;
  const nextLabel = i + 1 >= qids.length ? 'See the finish line' : turns && players.length > 1 ? `Next up, ${players[(i + 1) % players.length].name}` : 'Next question';
  const revealed = phase === 'reveal';
  const nightish = card.kind === 'riddle' ? (light === 'day' || light === 'dawn' ? 'dusk' : light) : card.kind === 'word' && light === 'day' ? 'dusk' : light;
  const guesser = (together ? players.find((p) => !(p.id in guesses)) : undefined) ?? player;
  const onRoad = phase === 'handoff' || card.kind === 'choice' || card.kind === 'shape' || card.kind === 'sign' || card.kind === 'tf';
  const horizon = height * (onRoad ? 0.42 : card.kind === 'riddle' ? 0.6 : 0.54);
  const moods: Record<string, Mood> = {};
  if (outcome) (reader ? players : [player]).forEach((p) => (moods[p.id] = outcome.who.includes(p.id) ? 'happy' : 'sad'));

  return (
    <View style={{ flex: 1, backgroundColor: scenePalette(look.biome, nightish).skyLow }}>
      <Animated.View key={`${look.biome}${nightish}${onRoad}`} entering={FadeIn.duration(360)} exiting={FadeOut.duration(360)} style={{ position: 'absolute', top: 0, left: 0 }}>
        <RoadScene biome={look.biome} phase={nightish} width={full} height={height} horizon={horizon} road={onRoad} boost={boost} />
      </Animated.View>
      {onRoad && (
        <Convoy players={reader ? players : [player]} moods={moods} width={full} height={height} horizon={horizon} unit={unit} pose={phase === 'handoff' ? 'front' : revealed || reader ? 'ahead' : 'road'} steer={card.kind === 'tf' ? steer : undefined} />
      )}
      <View style={{ ...col, flex: 1, paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: Math.max(insets.bottom, 14) }}>
        {phase === 'handoff' && (
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: (height - horizon) * 0.38 + (headOf(player.ride, player.top) * 250 - 10) * unit, alignItems: 'center' }}>
            <Bubble text={lineFor(voice.ready, seed + i + hash(player.id))} px={18 * unit} style={{ maxWidth: 300 * unit }} />
          </View>
        )}
        <RoundTop at={i} of={qids.length} player={player} onClose={() => setLeaving(true)} onSpeak={phase === 'handoff' ? undefined : () => say(spoken(card))} />

        {phase === 'handoff' ? (
          <Handoff player={player} driving={driving} miles={tally.miles[player.id]} lastLap={lastLap} onReady={() => setPhase('ask')} />
        ) : (
          <>
            {turns && players.length > 1 && !revealed && (
              <Animated.View entering={FadeIn} style={{ flexDirection: 'row', alignSelf: 'center', alignItems: 'center', gap: 6, backgroundColor: '#FFF', borderRadius: 12, paddingLeft: 6, paddingRight: 14, height: 38, marginTop: 8 }}>
                <Vehicle ride={player.ride} paint={player.paint} top={player.top} size={36} plate=" " shadow={false} />
                <Txt v="label" size={15.5} c="#1A1F1D" style={{ top: 1 }}>{driving ? `Read it to ${player.name}, tap their answer` : `${player.name}’s turn`}</Txt>
              </Animated.View>
            )}

            {lastLap && !revealed && !(turns && players.length > 1) && <LastLap />}

            {(card.kind === 'choice' || card.kind === 'shape' || card.kind === 'sign') && (
              <View style={{ flex: 1 }}>
                <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'space-between', gap: 16, paddingBottom: 8 }} showsVerticalScrollIndicator={false}>
                  {card.kind === 'choice' ? <Overhead text={card.q} color={sign.blue} edge={sign.blueDeep} /> : card.kind === 'sign' ? <SignPost id={card.sign} unit={unit * (revealed ? 0.8 : 1) * (height < 700 ? 0.78 : 1)} /> : <ShapeSign code={card.code} unit={unit * (revealed ? 0.72 : 1)} />}
                  <Exits options={card.options} correct={card.correct} picked={picked} revealed={revealed} onPick={reader ? undefined : choose} />
                </ScrollView>
                {revealed && !reader && outcome && <Verdict ok={outcome.ok} title={lineFor(outcome.ok ? voice.right : voice.wrong, seed + i)} miles={outcome.miles} streak={outcome.streak} fact={'fact' in card ? card.fact : undefined} next={nextLabel} onNext={advance} />}
              </View>
            )}

            {card.kind === 'number' && (
              <ScrollView scrollEnabled={revealed} showsVerticalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'space-between', gap: 14 }}>
                <Overhead text={card.q} color={sign.greenLit} edge={sign.green} />
                <View style={{ gap: 14 }}>
                  <NumberRoad card={card} players={together ? players : [player]} driver={guesser} at={at ?? middle(card)} onMove={phase === 'ask' ? setAt : undefined} guesses={guesses} revealed={revealed} />
                  {!revealed ? (
                    <Button label={together ? (driverId === guesser.id ? `Lock in what ${guesser.name} says` : `Lock in ${guesser.name}’s guess`) : 'Lock it in'} sound={null} onPress={park} />
                  ) : (
                    outcome && <Verdict ok={outcome.ok} title={together && players.length > 1 ? outcome.who.length === players.length ? 'Dead heat' : `${names(players.filter((p) => outcome.who.includes(p.id)))} got closest` : guessTitle(offBy(card, guesses[player.id] ?? 0))} miles={outcome.miles} streak={outcome.streak} fact={card.fact} next={nextLabel} onNext={advance} />
                  )}
                </View>
              </ScrollView>
            )}

            {card.kind === 'tf' && (
              <View style={{ flex: 1 }}>
                <TrueFalse steer={steer} card={card} revealed={revealed} picked={picked} onPick={reader ? undefined : choose} />
                {revealed && !reader && outcome && <Verdict ok={outcome.ok} title={outcome.ok ? `Right, it is ${card.correct === 0 ? 'true' : 'false'}` : `Actually, it is ${card.correct === 0 ? 'true' : 'false'}`} miles={outcome.miles} streak={outcome.streak} fact={card.fact} next={nextLabel} onNext={advance} />}
              </View>
            )}

            {card.kind === 'riddle' && (
              <View style={{ flex: 1, justifyContent: 'space-between', paddingTop: 14 }}>
                <WoodSign title={card.id}>
                  <Txt v="question" px={(card.q.length > 90 ? 22 : 25.5) * unit} c="#FFEFD2" center accessibilityRole="header">{card.q}</Txt>
                  {hints > 0 && (
                    <View style={{ marginTop: 16, gap: 6 }}>
                      {card.hints.slice(0, hints).map((h) => (
                        <Animated.View key={h} entering={FadeInDown.duration(240)} style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }}>
                          <Icon name="hint" size={20} color={sign.yellow} />
                          <Txt v="strong" size={16} c={sign.yellow} style={{ flexShrink: 1 }}>{h}</Txt>
                        </Animated.View>
                      ))}
                    </View>
                  )}
                </WoodSign>
                <View style={{ alignItems: 'center', justifyContent: 'flex-end', flex: 1, paddingBottom: 18, opacity: revealed && height < 730 ? 0 : 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
                    {(players.length > 1 ? players.slice(0, 2) : [player]).map((p) => <Vehicle key={p.id} ride={p.ride} paint={p.paint} top={p.top} size={(players.length > 2 ? 76 : 104) * unit} plate={plateFor(p.name)} mood={moods[p.id] ?? 'idle'} alive />)}
                    <View style={{ zIndex: 2, marginHorizontal: -4 }}><Campfire size={(players.length > 2 ? 92 : 122) * unit} /></View>
                    {players.slice(2, 4).map((p) => <Vehicle key={p.id} ride={p.ride} paint={p.paint} top={p.top} size={(players.length > 2 ? 76 : 104) * unit} plate={plateFor(p.name)} mood={moods[p.id] ?? 'idle'} alive />)}
                  </View>
                </View>
                {!revealed ? (
                  <View style={{ gap: 10 }}>
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                      <Button tone="white" icon="hint" label={hints >= 2 ? 'No hints left' : 'Hint'} note={hints >= 2 ? undefined : 'Costs 5 miles'} disabled={hints >= 2} onPress={() => setHints(hints + 1)} style={{ flex: 1.1 }} />
                      <Button label="Show answer" note="Guess out loud first" onPress={() => { setPhase('reveal'); play('sticker'); }} style={{ flex: 1.35 }} />
                    </View>
                  </View>
                ) : outcome ? (
                  <Verdict ok={outcome.ok} title={card.answer} answer={card.answer} miles={outcome.miles} streak={outcome.streak} next={nextLabel} onNext={advance} />
                ) : (
                  <Animated.View entering={FadeInDown.duration(300)} style={{ backgroundColor: ui.card, borderRadius: 22, padding: 16, gap: 12 }}>
                    <Txt v="small" soft center>The answer is</Txt>
                    <Txt v="title" size={30} center style={{ marginTop: -8 }}>{card.answer}</Txt>
                    {reader ? (
                      <WhoGotIt players={players} winners={winners} onToggle={(id) => setWinners((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]))} onDone={() => settle(winners.length > 0, players.filter((p) => winners.includes(p.id)))} />
                    ) : (
                      <View style={{ flexDirection: 'row', gap: 10 }}>
                        <Button tone="red" label="Missed it" sound={null} onPress={() => settle(false, [])} style={{ flex: 1 }} />
                        <Button tone="green" label={turns && players.length > 1 ? `${player.name} got it` : 'Got it'} sound={null} onPress={() => settle(true, [player])} style={{ flex: 1 }} />
                      </View>
                    )}
                  </Animated.View>
                )}
              </View>
            )}

            {card.kind === 'word' && (
              <View style={{ flex: 1, justifyContent: 'space-between', paddingTop: 16 }}>
                <Marquee car={<Vehicle ride={player.ride} paint={player.paint} top={player.top} size={104 * unit} plate={plateFor(player.name)} mood={moods[player.id] ?? 'idle'} alive />} card={card} solved={revealed} given={revealed ? 0 : hints} placed={revealed ? spell(card) : placed} onPlace={place} onLift={(s) => setPlaced((p) => p.filter((_, n) => n !== s))} />
                {!revealed ? (
                  <View style={{ gap: 16 }}>
                    <LetterTray letters={card.letters} used={placed} onPick={place} />
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                      <Button tone="white" icon="hint" label="Next letter" note="Costs 5 miles" onPress={wordHint} style={{ flex: 1.3 }} />
                      <Button tone="ink" label="Skip" note="No miles" onPress={() => settle(false, [])} style={{ flex: 1 }} />
                    </View>
                  </View>
                ) : (
                  outcome && <Verdict ok={outcome.ok} title={outcome.ok ? 'Sign fixed' : 'Next time'} answer={card.answer.charAt(0) + card.answer.slice(1).toLowerCase()} miles={outcome.miles} streak={outcome.streak} next={nextLabel} onNext={advance} />
                )}
              </View>
            )}

            {card.kind === 'rather' && (
              <View style={{ flex: 1, paddingTop: 12, gap: 14 }}>
                <RatherBoard id={card.id} a={card.a} b={card.b} votes={votes} players={players} done={revealed} onPick={revealed || !voter ? undefined : vote} />
                {revealed ? (
                  <Verdict ok={null} title={ratherLine(votes, players)} miles={5} next={nextLabel} onNext={advance} fact={ratherPrompt(votes, players)} />
                ) : (
                  <View style={{ height: 72, backgroundColor: ui.card, borderRadius: 18, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 10 }}>
                    {voter && <Vehicle ride={voter.ride} paint={voter.paint} top={voter.top} plate={plateFor(voter.name)} size={58} />}
                    <Txt v="heading" size={20} style={{ flex: 1 }}>{voter ? `${voter.name}, which road?` : 'Everyone is in'}</Txt>
                  </View>
                )}
              </View>
            )}

            {reader && card.kind !== 'riddle' && (
              <View style={{ paddingTop: 8 }}>
                {!revealed ? (
                  <Button label="Show the answer" note="Let everyone shout first" onPress={() => { setPicked(null); setPhase('reveal'); play('sticker'); }} />
                ) : outcome ? (
                  <Verdict ok={outcome.ok} title={outcome.who.length === 0 ? 'Nobody got it' : outcome.who.length === players.length ? 'Everyone got it' : `${names(players.filter((p) => outcome.who.includes(p.id)))} got it`} miles={outcome.miles} fact={'fact' in card ? card.fact : undefined} next={nextLabel} onNext={advance} />
                ) : (
                  <Animated.View entering={FadeInDown.duration(280)} style={{ backgroundColor: ui.card, borderRadius: 22, padding: 16, gap: 12 }}>
                    {card.kind === 'tf' && <Txt v="title" center>{card.correct === 0 ? 'True' : 'False'}</Txt>}
                    <WhoGotIt players={players} winners={winners} onToggle={(id) => setWinners((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]))} onDone={() => settle(winners.length > 0, players.filter((p) => winners.includes(p.id)))} />
                  </Animated.View>
                )}
              </View>
            )}
          </>
        )}
      </View>
      {leaving && <Leave onStay={() => setLeaving(false)} onLeave={() => { hush(); back(); }} />}
    </View>
  );
}

const names = (list: Player[]) => (list.length < 3 ? list.map((p) => p.name).join(' and ') : `${list.slice(0, -1).map((p) => p.name).join(', ')} and ${list[list.length - 1].name}`);

const LastLap = () => (
  <Animated.View entering={FadeInUp.duration(300)} style={{ alignSelf: 'center', backgroundColor: sign.yellow, borderRadius: 12, paddingHorizontal: 14, height: 36, justifyContent: 'center', marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
    <Icon name="flag" size={19} />
    <Txt v="label" size={15.5} c="#1A1F1D" style={{ top: 1 }}>Last lap, double miles</Txt>
  </Animated.View>
);

const spell = (card: Extract<Card, { kind: 'word' }>) => {
  const used: number[] = [];
  card.answer.split('').forEach((l) => used.push(card.letters.findIndex((x, n) => x === l && !used.includes(n))));
  return used;
};

function ratherLine(votes: Record<string, 0 | 1>, players: Player[]) {
  const a = players.filter((p) => votes[p.id] === 0);
  const b = players.filter((p) => votes[p.id] === 1);
  if (!a.length || !b.length) return 'The whole car agrees';
  if (a.length === b.length) return 'The car is split';
  const few = a.length < b.length ? a : b;
  return few.length === 1 ? `${few[0].name} stands alone` : `${players.length - few.length} against ${few.length}`;
}
function ratherPrompt(votes: Record<string, 0 | 1>, players: Player[]) {
  const a = players.filter((p) => votes[p.id] === 0);
  const b = players.filter((p) => votes[p.id] === 1);
  if (!a.length || !b.length) return 'Someone has to argue the other side. Youngest player goes first.';
  const few = a.length <= b.length ? a : b;
  return `${few[0].name}, you have 20 seconds to change everyone’s mind.`;
}

function WhoGotIt({ players, winners, onToggle, onDone }: { players: Player[]; winners: string[]; onToggle: (id: string) => void; onDone: () => void }) {
  const { ui, width } = useTheme();
  const cell = Math.min(78, (width - 64 - 24) / 4);
  return (
    <View style={{ gap: 12 }}>
      <Txt v="label" center>Who got it?</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
        {players.map((p) => {
          const on = winners.includes(p.id);
          return (
            <Press key={p.id} sound="tick" onPress={() => onToggle(p.id)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={p.name} style={{ width: cell, alignItems: 'center', borderRadius: 14, paddingTop: 4, paddingBottom: 6, backgroundColor: on ? (ui.dark ? '#1C5A43' : '#CFF1DD') : ui.bg, borderWidth: 2.5, borderColor: on ? sign.greenLit : 'transparent' }}>
              <Vehicle ride={p.ride} paint={p.paint} top={p.top} size={54} plate={plateFor(p.name)} mood={on ? 'happy' : 'idle'} />
              <Txt v="tiny" size={13.5} numberOfLines={1}>{p.name}</Txt>
            </Press>
          );
        })}
      </View>
      <Button tone="green" label={winners.length ? 'Give them the miles' : 'Nobody got it'} sound={null} onPress={onDone} />
    </View>
  );
}

export function Handoff({ player, driving, miles, lastLap, line, ready, onReady }: { player: Player; driving: boolean; miles: number; lastLap?: boolean; /** Replaces the usual second line. */ line?: string; ready?: string; onReady: () => void }) {
  const { unit, device } = useTheme();
  const ease = Easing.bezier(0.22, 1, 0.36, 1);
  return (
    <View style={{ flex: 1, justifyContent: 'space-between', paddingTop: 26 }}>
      <Animated.View key={`t${player.id}${miles}`} entering={FadeInUp.duration(300).easing(ease)} style={{ backgroundColor: '#FFF', borderRadius: 22, padding: 20, gap: 4 }}>
        <Txt v="hero" px={36 * unit} c="#1A1F1D" center>{driving ? `${player.name} is driving` : `Pass it to ${player.name}`}</Txt>
        <Txt v="body" c="#4E5753" center>{line ?? (driving ? `Keep the ${device}. Read the question out loud and tap the answer for them.` : miles > 0 ? `${miles} miles so far` : 'First question coming up')}</Txt>
        {lastLap && <Txt v="label" c={sign.redDeep} center>Last lap. This one pays double.</Txt>}
      </Animated.View>
      <Button label={ready ?? (driving ? 'Ready to read' : `I’m ${player.name}`)} sound={player.ride} onPress={onReady} />
    </View>
  );
}
