import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, FadeInUp, useAnimatedStyle, useSharedValue, withDelay, withTiming, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { Backdrop } from '../../art/Backdrop';
import { StickerArt } from '../../art/Sticker';
import { plateFor, Vehicle } from '../../art/Vehicle';
import { gameById, type GameId, type PlayMode } from '../../content/games';
import { townsBetween } from '../../content/route';
import { stickers, type StickerId } from '../../content/stickers';
import { lineFor, voices } from '../../content/voices';
import { go, home, type Routes } from '../../nav';
import { ads } from '../../services';
import { play } from '../../services/feel';
import { replay } from '../../services/fuel';
import { formatMiles, useApp, type Player } from '../../state/store';
import { useTheme } from '../../theme/ThemeProvider';
import { scenePalette } from '../../theme/time';
import { Arrival } from '../../ui/Arrival';
import { Bubble } from '../../ui/Bubble';
import { Button } from '../../ui/Button';
import { Odometer } from '../../ui/Odometer';
import { Txt } from '../../ui/Txt';
import { Week } from '../../ui/Week';
import { TripStanding } from '../Trip';

export type Tally = {
  miles: Record<string, number>;
  right: Record<string, number>;
  streak: Record<string, number>;
  best: number;
  answered: number;
  noHintRiddles: number;
  signs: number;
  bullseyes: number;
  visorBest?: number;
  trunkBest?: number;
};

const ease = Easing.bezier(0.22, 1, 0.36, 1);

type Props = { game: GameId; mode: PlayMode; players: Player[]; tally: Tally; qids: string[]; params?: Routes['Round']; meId?: string; onAgain?: () => void; onHome?: () => void; againLabel?: string; /** The host's pass keeps ads away for everyone. */ skipAds?: boolean; /** For games without questions to count. */ headline?: string; note?: string };

/** The finish line. Everyone rolls up their own lane as far as their miles took them. */
export function Results({ game, mode, players, tally, qids, params, meId = 'me', onAgain, onHome, againLabel = 'Play again', skipAds, headline: said, note }: Props) {
  const insets = useSafeAreaInsets();
  const { ui, unit, full, width, phase, col, tablet } = useTheme();
  const units = useApp((s) => s.settings.units);
  const total = useApp((s) => s.miles);
  const [fresh, setFresh] = useState<StickerId[]>([]);
  const [towns, setTowns] = useState<ReturnType<typeof townsBetween>>([]);
  const [mood] = useState(() => Math.floor(Math.random() * 100));
  const banked = useRef(false);
  const g = gameById(game);
  const ranked = [...players].sort((a, b) => tally.miles[b.id] - tally.miles[a.id]);
  const top = tally.miles[ranked[0].id] ?? 0;
  const solo = players.length === 1;
  const tie = !solo && ranked.filter((p) => tally.miles[p.id] === top).length > 1;
  // One phone means one car, so the crew's miles all go on the owner's clock.
  const mine = mode === 'room' ? (tally.miles[meId] ?? 0) : Math.max(...players.map((p) => tally.miles[p.id]));
  const rights = solo || mode === 'room' ? (tally.right[mode === 'room' ? meId : players[0].id] ?? 0) : Math.max(...players.map((p) => tally.right[p.id]));

  useEffect(() => {
    if (banked.current) return;
    banked.current = true;
    const scored = game !== 'rather';
    const got = useApp.getState().bank({
      game,
      mode,
      miles: mine,
      answered: tally.answered,
      right: rights,
      bestStreak: scored ? tally.best : 0,
      noHintRiddles: tally.noHintRiddles,
      signs: tally.signs,
      bullseyes: tally.bullseyes,
      visorBest: tally.visorBest,
      trunkBest: tally.trunkBest,
      perfect: scored && qids.length >= 5 && solo && tally.right[players[0].id] === qids.length,
      players: players.map((p) => ({ id: p.id === meId ? 'me' : p.id, name: p.name, miles: tally.miles[p.id], right: tally.right[p.id] ?? 0 })),
      qids,
    });
    const now = useApp.getState();
    setTowns(townsBetween(now.arrived, now.miles));
    now.set({ arrived: now.miles });
    play('win');
    if (got.length) setTimeout(() => { setFresh(got); play('sticker'); }, 900);
  }, [game, meId, mine, mode, players, qids, rights, solo, tally]);

  const leave = async (then: () => void) => {
    if (!skipAds) await ads.interstitial('round_end');
    then();
  };
  const again = () =>
    leave(() => {
      if (onAgain) return onAgain();
      if (params) replay('Round', params);
    });

  const headline = said ?? (solo
    ? tally.answered === 0 ? 'Round over' : tally.right[players[0].id] === qids.length ? 'Not one wrong turn' : `${tally.right[players[0].id]} of ${qids.length} right`
    : game === 'rather' ? 'Friendships intact' : top === 0 ? 'Nobody left the start' : tie ? 'Dead heat' : `${ranked[0].name} ${ranked[0].id === 'me' && ranked[0].name === 'You' ? 'win' : 'wins'}`);
  const voice = voices[ranked[0].ride] ?? voices.camper;
  const laneH = 300 * unit;

  return (
    <View style={{ flex: 1, backgroundColor: ui.bg }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        <View style={{ height: insets.top + 118 * unit + laneH, backgroundColor: scenePalette(g.biome, phase).ground, overflow: 'hidden' }}>
          <View style={{ position: 'absolute', top: 0 }}><Backdrop biome={g.biome} phase={phase} width={full} height={Math.round(insets.top + 214 * unit)} /></View>
          <Animated.View entering={FadeInUp.duration(360).easing(ease)} style={{ position: 'absolute', top: insets.top + 14, left: 0, right: 0, alignItems: 'center' }}>
            <View style={{ backgroundColor: '#FFF', borderRadius: 18, overflow: 'hidden', width: width - 32 }}>
              <Checker width={width - 32} />
              <Txt v="hero" px={34 * unit} c="#1A1F1D" center style={{ paddingVertical: 12, paddingHorizontal: 10 }}>{headline}</Txt>
              <Checker width={width - 32} />
            </View>
          </Animated.View>
          <Lanes players={players} miles={tally.miles} top={top} height={laneH} width={full} unit={unit} offset={insets.top + 118 * unit} />
        </View>

        <View style={{ ...col, paddingHorizontal: 16, paddingTop: 16, gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, marginVertical: -4 }}>
            <Vehicle ride={ranked[0].ride} paint={ranked[0].paint} top={ranked[0].top} size={74} plate=" " mood={top > 0 ? 'happy' : 'idle'} alive />
            <Bubble beside text={lineFor(top > 0 ? voice.good : voice.flat, mood)} px={17} style={{ flex: 1 }} />
          </View>
          <Animated.View entering={FadeInDown.delay(160).duration(300)} style={{ backgroundColor: ui.card, borderRadius: 20, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Odometer value={units === 'km' ? total * 1.609344 : total} size={25} />
            <View style={{ flex: 1 }}>
              <Txt v="label" size={19}>{mine > 0 ? `+${formatMiles(mine, units, true)}` : 'No miles this time'}</Txt>
              <Txt v="small" soft>{note ?? (mode === 'pass' || mode === 'reader' ? 'The top score goes on your clock' : tally.best >= 3 ? `Best run: ${tally.best} in a row` : 'On your clock')}</Txt>
            </View>
          </Animated.View>

          {towns.length > 0 && <Arrival towns={towns} />}
          {game === 'daily' && <Week />}
          <TripStanding />

          {fresh.length > 0 && (
            <Animated.View entering={ZoomIn.duration(300).easing(ease)} style={{ backgroundColor: ui.card, borderRadius: 20, padding: 14, gap: 8 }}>
              {fresh.length > 1 && <Txt v="heading" size={19}>{fresh.length} new bumper stickers</Txt>}
              {fresh.length === 1 ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <StickerArt id={fresh[0]} size={86} />
                  <View style={{ flex: 1 }}>
                    <Txt v="small" soft>New bumper sticker</Txt>
                    <Txt v="heading">{nameOf(fresh[0])}</Txt>
                    <Txt v="small" soft>{stickers.find((x) => x.id === fresh[0])!.how}</Txt>
                  </View>
                </View>
              ) : (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  {fresh.map((id) => (
                    <View key={id} style={{ width: (width - 32 - 28 - (tablet ? 30 : 12)) / (tablet ? 6 : 3), alignItems: 'center', gap: 2 }}>
                      <StickerArt id={id} size={82 * Math.min(unit, 1.2)} />
                      <Txt v="tiny" size={13} soft center>{nameOf(id)}</Txt>
                    </View>
                  ))}
                </View>
              )}
            </Animated.View>
          )}

          {!useApp.getState().account && (
            <Animated.View entering={FadeIn.delay(500)}>
              <Button small tone="blue" label="Sign up to keep your miles and stickers" onPress={() => go('SignUp')} />
            </Animated.View>
          )}
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: Math.max(insets.bottom, 14), borderTopWidth: 1, borderColor: ui.line }}>
        <View style={{ ...col, width: width - 32, flexDirection: 'row', gap: 10 }}>
          <Button tone={game === 'daily' ? 'yellow' : 'white'} label={game === 'daily' ? 'Back to the road' : 'Done'} onPress={() => leave(onHome ?? home)} style={{ flex: 1 }} />
          {game !== 'daily' && <Button label={againLabel} sound="honk" onPress={again} style={{ flex: 1 }} />}
        </View>
      </View>
    </View>
  );
}

const nameOf = (id: StickerId) => stickers.find((x) => x.id === id)!.name;

const Checker = ({ width }: { width: number }) => {
  const s = 10;
  const n = Math.ceil(width / s);
  return (
    <Svg width={width} height={s * 2}>
      <Path d={Array.from({ length: n }, (_, i) => `M${i * s} ${i % 2 ? s : 0}h${s}v${s}h-${s}Z`).join('')} fill="#1A1F1D" />
    </Svg>
  );
};

function Lanes({ players, miles, top, height, width, unit, offset }: { players: Player[]; miles: Record<string, number>; top: number; height: number; width: number; unit: number; offset: number }) {
  const n = players.length;
  const road = Math.min(width, Math.max(170 * unit, n * 96 * unit));
  const lane = road / n;
  const checks = Math.round(road / 12);
  const size = Math.min(104 * unit, lane * 1.06);
  return (
    <View style={{ position: 'absolute', top: offset, left: 0, right: 0, height }}>
      <Svg width={width} height={height} style={{ position: 'absolute' }}>
        <Rect x={(width - road) / 2} y={0} width={road} height={height} fill="#434A4E" />
        <Rect x={(width - road) / 2 + 5} y={0} width={3} height={height} fill="#F7F5EC" />
        <Rect x={(width + road) / 2 - 8} y={0} width={3} height={height} fill="#F7F5EC" />
        {Array.from({ length: n - 1 }, (_, i) => (
          <Path key={i} d={`M${(width - road) / 2 + lane * (i + 1)} 0 V${height}`} stroke="#FFC91F" strokeWidth={3.5} strokeDasharray="20 16" />
        ))}
        {Array.from({ length: checks }, (_, i) => <Rect key={i} x={(width - road) / 2 + (i * road) / checks} y={58 * unit + (i % 2) * 12} width={road / checks} height={12} fill="#FFF" opacity={0.92} />)}
      </Svg>
      {players.map((p, i) => (
        <Racer key={p.id} player={p} miles={miles[p.id]} share={top ? miles[p.id] / top : 0} x={(width - road) / 2 + lane * i} lane={lane} size={size} height={height} solo={n === 1} />
      ))}
    </View>
  );
}

function Racer({ player, miles, share, x, lane, size, height, solo }: { player: Player; miles: number; share: number; x: number; lane: number; size: number; height: number; solo: boolean }) {
  const units = useApp((s) => s.settings.units);
  const go = useSharedValue(0);
  useEffect(() => {
    go.value = withDelay(250, withTiming(share, { duration: 1300, easing: ease }));
  }, [go, share]);
  const room = height - size - 66;
  const move = useAnimatedStyle(() => ({ transform: [{ translateY: -go.value * room }] }));
  return (
    <Animated.View style={[{ position: 'absolute', left: x, width: lane, bottom: 6, alignItems: 'center' }, move]}>
      <View style={{ backgroundColor: '#FFF', borderRadius: 9, paddingHorizontal: 9, paddingTop: 4, paddingBottom: 1, marginBottom: 0, alignItems: 'center' }}>
        <Txt v="label" size={16} c="#1A1F1D">{formatMiles(miles, units)}</Txt>
      </View>
      <Vehicle ride={player.ride} paint={player.paint} top={player.top} plate={plateFor(player.name)} size={size} mood={solo ? (miles > 0 ? 'happy' : 'sad') : share === 1 ? 'happy' : 'idle'} />
      {!solo && lane > 74 && <Txt v="tiny" size={14} c="#FFF" numberOfLines={1} style={{ marginTop: -2 }}>{player.name}</Txt>}
    </Animated.View>
  );
}
