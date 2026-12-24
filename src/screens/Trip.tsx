import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { TextInput, View } from 'react-native';
import Animated, { Easing, FadeInDown, useAnimatedStyle, useSharedValue, withDelay, withTiming, ZoomIn } from 'react-native-reanimated';
import Svg, { Path, Rect } from 'react-native-svg';
import { Backdrop } from '../art/Backdrop';
import { PostcardArt, PostcardBack, Said } from '../art/Postcard';
import { plateFor, Vehicle } from '../art/Vehicle';
import { scenes, tripDay } from '../content/trip';
import { back, go, home, type Routes } from '../nav';
import { play } from '../services/feel';
import { everyone, formatMiles, LETTER_MILES, PLATE_MILES, useApp, type Player } from '../state/store';
import { sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import type { Biome } from '../theme/time';
import { face } from '../theme/type';
import { Button, RoundButton } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Press } from '../ui/Press';
import { Screen } from '../ui/Screen';
import { Txt } from '../ui/Txt';
import { WriteDown } from '../ui/WriteDown';
import { Leave } from './round/Leave';

const ease = Easing.bezier(0.22, 1, 0.36, 1);

/** Everyone who counts on this trip: whoever is in the car, and whoever already has miles on it. */
function useRiders(): { player: Player; miles: number }[] {
  const me = useApp((s) => s.me);
  const crew = useApp((s) => s.crew);
  const riding = useApp((s) => s.riding);
  const trip = useApp((s) => s.trip);
  return everyone({ me, crew })
    .filter((p) => p.id === 'me' || riding.includes(p.id) || (trip?.miles[p.id] ?? 0) > 0)
    .map((player) => ({ player, miles: trip?.miles[player.id] ?? 0 }))
    .sort((a, b) => b.miles - a.miles);
}

export function Trip() {
  const trip = useApp((s) => s.trip);
  return trip ? <Underway /> : <Plan />;
}

function Plan() {
  const { ui, col, unit, text, split } = useTheme();
  const [to, setTo] = useState('');
  const [biome, setBiome] = useState<Biome>('desert');
  const riders = useRiders();
  const width = Math.min(col.width as number, split ? 560 : 620) - 32;
  const thumb = Math.max(96 * unit, ((col.width as number) - 32 - 24) / 4);
  const start = () => {
    useApp.getState().startTrip(to.trim(), biome);
  };
  return (
    <Screen title="Where to?" footer={<Button label="Start the trip" sound="honk" disabled={!to.trim()} onPress={start} />}>
      <View style={{ alignItems: 'center' }}>
        <PostcardArt width={width} card={{ to: to.trim() || 'Somewhere', biome, riders: riders.map(({ player: p }) => ({ name: p.name, ride: p.ride, paint: p.paint, top: p.top, miles: 0, award: '' })) }} />
      </View>
      <Txt v="body" soft center>One scoreboard for the whole drive. When you get there, everyone wins something and you keep the postcard.</Txt>
      <View style={{ gap: 8 }}>
        <Txt v="heading" size={18}>Where are you headed?</Txt>
        <TextInput
          value={to}
          onChangeText={setTo}
          maxLength={22}
          placeholder="Grandma’s house"
          placeholderTextColor={ui.faint}
          autoCapitalize="words"
          autoCorrect={false}
          accessibilityLabel="Where are you headed?"
          style={{ height: 58 * text, borderRadius: 14, backgroundColor: ui.card, borderWidth: 2, borderColor: ui.line, paddingHorizontal: 16, paddingTop: 4, fontSize: 22 * text, fontFamily: face.extra, color: ui.ink }}
        />
      </View>
      <View style={{ gap: 8 }}>
        <Txt v="heading" size={18}>What’s it like there?</Txt>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {scenes.map((s) => {
            const on = biome === s.id;
            return (
              <Press key={s.id} sound="tick" onPress={() => setBiome(s.id)} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={s.name} style={{ flex: 1, borderRadius: 16, backgroundColor: ui.card, borderWidth: 3, borderColor: on ? ui.ink : 'transparent', overflow: 'hidden', alignItems: 'center' }}>
                <View style={{ height: 62 * unit, width: '100%', overflow: 'hidden', alignItems: 'center' }}><Backdrop biome={s.id} phase="day" width={thumb} height={62 * unit} /></View>
                <Txt v="tiny" size={13} style={{ paddingVertical: 6 }} numberOfLines={1}>{s.name}</Txt>
              </Press>
            );
          })}
        </View>
      </View>
    </Screen>
  );
}

function Underway() {
  const { ui, col } = useTheme();
  const trip = useApp((s) => s.trip)!;
  const units = useApp((s) => s.settings.units);
  const riders = useRiders();
  const [asking, setAsking] = useState(false);
  const [writing, setWriting] = useState(false);
  const quotes = trip.quotes ?? [];
  const width = (col.width as number) - 32;
  const day = tripDay(trip.startedAt);
  const top = riders[0].miles;
  const spots = Object.values(trip.spots).reduce((a, b) => a + b, 0);

  const arrive = () => {
    const card = useApp.getState().finishTrip();
    setAsking(false);
    if (card) go('Postcard', { id: card.id, fresh: true });
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen title={`Trip to ${trip.to}`} footer={<Button label="We made it" icon="flag" sound={null} onPress={() => setAsking(true)} />}>
        <Animated.View entering={FadeInDown.duration(280)} style={{ borderRadius: 20, overflow: 'hidden', backgroundColor: '#434A4E' }}>
          <View style={{ height: 118 }}>
            <Backdrop biome={trip.biome} phase={ui.dark ? 'dusk' : 'day'} width={width} height={118} />
            <View style={{ position: 'absolute', left: 14, top: 14, backgroundColor: sign.green, borderRadius: 10, padding: 3 }}>
              <View style={{ borderWidth: 2, borderColor: '#FFF', borderRadius: 7.5, paddingHorizontal: 11, paddingTop: 6, paddingBottom: 3 }}><Txt v="label" c="#FFF">{`Day ${day}`}</Txt></View>
            </View>
          </View>
          {riders.map(({ player, miles }, i) => <Row key={player.id} player={player} miles={formatMiles(miles, units)} share={top ? miles / top : 0} width={width} first={i === 0} delay={i * 110} />)}
        </Animated.View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Count n={trip.rounds} label={trip.rounds === 1 ? 'round played' : 'rounds played'} />
          <Count n={spots} label={spots === 1 ? 'thing spotted' : 'things spotted'} />
        </View>
        <View style={{ backgroundColor: ui.card, borderRadius: 18, padding: 16, gap: 12 }}>
          <Txt v="heading" size={18}>Overheard in the car</Txt>
          {quotes.length === 0 && <Txt v="body" size={16} soft style={{ marginTop: -6 }}>Somebody will say something you never want to forget. Write it down here and it goes on the back of your postcard.</Txt>}
          {quotes.map((q) => (
            <View key={q.at} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ flex: 1 }}><Said text={q.text} by={q.by} /></View>
              <Press onPress={() => useApp.getState().dropQuote(q.at)} accessibilityLabel={`Remove what ${q.by} said`} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Icon name="close" size={18} color={ui.faint} /></Press>
            </View>
          ))}
          <Button small tone="white" label="Write something down" onPress={() => setWriting(true)} />
        </View>
        <View style={{ backgroundColor: ui.card, borderRadius: 18, padding: 16, gap: 6 }}>
          <Txt v="heading" size={18}>What counts</Txt>
          <Txt v="body" size={16} soft>{`Every mile you win in any game. A new plate is worth ${PLATE_MILES} miles and a letter in A to Z is worth ${LETTER_MILES}, for whoever saw it first.`}</Txt>
        </View>
        <Button tone="white" label="Play something" icon="play" onPress={home} />
      </Screen>
      {writing && <WriteDown onClose={() => setWriting(false)} />}
      {asking && <Leave title={`Are you at ${trip.to}?`} body="This ends the trip, hands out the awards and prints your postcard." leave="We’re here" onStay={() => setAsking(false)} onLeave={arrive} />}
    </View>
  );
}

const Count = ({ n, label }: { n: number; label: string }) => {
  const { ui } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: ui.card, borderRadius: 18, paddingVertical: 14, alignItems: 'center' }}>
      <Txt v="title" size={30}>{n}</Txt>
      <Txt v="small" soft>{label}</Txt>
    </View>
  );
};

/** One lane of the scoreboard. The leader is at the front. */
function Row({ player, miles, share, width, first, delay }: { player: Player; miles: string; share: number; width: number; first: boolean; delay: number }) {
  const h = 74;
  const size = 66;
  const { text } = useTheme();
  const x = useSharedValue(0);
  const label = 84 * text;
  useEffect(() => {
    x.value = withDelay(200 + delay, withTiming(share, { duration: 1000, easing: ease }));
  }, [delay, share, x]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * (width - label - size - 14) }] }));
  return (
    <View accessible accessibilityLabel={`${player.name}, ${miles}`} style={{ height: h }}>
      <Svg width={width} height={h} style={{ position: 'absolute' }}>
        <Path d={first ? `M0 3 H${width}` : `M8 0 H${width - 8}`} stroke={first ? '#F7F5EC' : '#FFC91F'} strokeWidth={first ? 3 : 2.6} strokeDasharray={first ? undefined : '18 14'} />
        {[0, 1].flatMap((c) => Array.from({ length: 10 }, (_, r) => <Rect key={`${c}${r}`} x={width - label + c * 7.4} y={r * 7.4} width={7.4} height={7.4} fill={(r + c) % 2 ? '#1A1F1D' : '#FFF'} />))}
      </Svg>
      <Animated.View style={[{ position: 'absolute', left: 4, bottom: 4, flexDirection: 'row', alignItems: 'center' }, move]}>
        <Vehicle ride={player.ride} paint={player.paint} top={player.top} size={size} plate={plateFor(player.name)} mood={first && share > 0 ? 'happy' : 'idle'} alive />
      </Animated.View>
      <View style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: label - 16, alignItems: 'center', justifyContent: 'center' }}>
        <Txt v="label" size={16} c="#FFF" numberOfLines={1}>{miles}</Txt>
        <Txt v="tiny" c="#D5D9D6" numberOfLines={1}>{player.name}</Txt>
      </View>
    </View>
  );
}

/** One line on the finish line, so a round always feels like part of the drive. */
export function TripStanding() {
  const { ui } = useTheme();
  const trip = useApp((s) => s.trip);
  const units = useApp((s) => s.settings.units);
  const riders = useRiders();
  if (!trip) return null;
  return (
    <Press onPress={() => go('Trip')} accessibilityLabel={`Trip to ${trip.to}. See the scoreboard`} style={{ backgroundColor: ui.card, borderRadius: 20, padding: 14, gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Txt v="heading" size={18} style={{ flex: 1 }} numberOfLines={1}>{`Trip to ${trip.to}`}</Txt>
        <Icon name="next" size={20} color={ui.faint} />
      </View>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {riders.slice(0, 4).map(({ player: p, miles }, i) => (
          <View key={p.id} style={{ flex: 1, maxWidth: 160, alignItems: 'center', backgroundColor: ui.bg, borderRadius: 12, paddingTop: 4, paddingBottom: 6 }}>
            <Vehicle ride={p.ride} paint={p.paint} top={p.top} size={44} plate=" " shadow={false} />
            <Txt v="tiny" size={13} numberOfLines={1}>{`${i + 1}. ${p.name}`}</Txt>
            <Txt v="label" size={15.5}>{formatMiles(miles, units)}</Txt>
          </View>
        ))}
      </View>
    </Press>
  );
}

/** The end of a trip, or one from the shoebox. */
export function PostcardScreen({ route }: NativeStackScreenProps<Routes, 'Postcard'>) {
  const { id, fresh } = route.params;
  const { col, split } = useTheme();
  const units = useApp((s) => s.settings.units);
  const card = useApp((s) => s.postcards.find((p) => p.id === id));
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    if (fresh) play('win');
  }, [fresh]);
  if (!card) return null;
  const width = Math.min(col.width as number, split ? 620 : 700) - 32;
  return (
    <View style={{ flex: 1 }}>
      <Screen
        title={fresh ? 'You made it' : card.to}
        right={fresh ? undefined : <RoundButton icon="trash" label="Throw this postcard away" onPress={() => setAsking(true)} />}
        footer={fresh ? <Button label="Back to the road" sound="honk" onPress={home} /> : undefined}
      >
        <Animated.View entering={fresh ? ZoomIn.duration(420).easing(ease) : undefined} style={{ alignItems: 'center' }}><PostcardArt card={card} width={width} /></Animated.View>
        <Animated.View entering={fresh ? FadeInDown.delay(420).duration(320) : undefined} style={{ alignItems: 'center' }}><PostcardBack card={card} width={width} miles={(n) => formatMiles(n, units)} /></Animated.View>
        {fresh && <Txt v="small" soft center>Your postcard is saved in the garage.</Txt>}
      </Screen>
      {asking && <Leave title="Throw it away?" body="This postcard and its awards will be gone." leave="Throw away" onStay={() => setAsking(false)} onLeave={() => { back(); useApp.getState().dropPostcard(id); }} />}
    </View>
  );
}
