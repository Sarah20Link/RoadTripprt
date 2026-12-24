import React, { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import Animated, { Extrapolation, interpolate, runOnJS, useAnimatedReaction, useAnimatedRef, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Air, Lights, Sky } from '../art/Air';
import { Backdrop } from '../art/Backdrop';
import { Billboard } from '../art/Billboard';
import { GameSign } from '../art/GameSign';
import { HORIZON, makeRoad, NODE_GAP, RoadMap, SWING, type Node } from '../art/RoadMap';
import { headOf, plateFor, Vehicle } from '../art/Vehicle';
import { isFestive } from '../content/chatter';
import { gameById, openGame, signposts, type GameId } from '../content/games';
import { whereOnRoute } from '../content/route';
import { tripDay } from '../content/trip';
import { go } from '../nav';
import { buzz, play } from '../services/feel';
import { useIsFocused } from '@react-navigation/native';
import { fuelLeft, showsAds, today, useApp, type Player } from '../state/store';
import { stops, useSurprise, useTour } from '../state/tour';
import { sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import type { Biome } from '../theme/time';
import { Bubble } from '../ui/Bubble';
import { FuelGauge } from '../ui/FuelGauge';
import { Hop } from '../ui/Hop';
import { Icon } from '../ui/Icon';
import { Mark } from '../ui/Mark';
import { Odometer } from '../ui/Odometer';
import { Press } from '../ui/Press';
import { SignBoard } from '../ui/SignBoard';
import { Txt } from '../ui/Txt';
import { TAB_H } from '../ui/TabBar';
import { useTalk } from '../ui/talk';
import { Visitor, visitorToday } from '../ui/Visitor';
import { streakNow } from '../ui/Week';

const nextBiome: Record<Biome, Biome[]> = {
  plains: ['plains', 'desert', 'forest', 'coast'],
  desert: ['desert', 'forest', 'coast', 'plains'],
  forest: ['forest', 'coast', 'plains', 'desert'],
  coast: ['coast', 'plains', 'desert', 'forest'],
};

/** Where the first game stands. The daily detour and the trip have their signs just before it. */
const FIRST = 606;
const EARLY = 404;
const ADGAP = 176;

type Spot = Omit<Node, 'x'> & { id: GameId; cx: number };
/** A free patch of grass where somebody small could be standing. */
type Patch = { x: number; y: number; lean: 'left' | 'right' };
type Head = { title: string; y: number; cx: number };

/** One sign after another, first on one side of the road and then on the other. */
function phoneLayout(ads: boolean) {
  const nodes: Spot[] = [];
  const heads: Head[] = [];
  const starts: number[] = [];
  const patches: Patch[] = [];
  let y = FIRST;
  let side: -1 | 1 = -1;
  let ad: { x: number; y: number } | null = null;
  signposts.forEach((g, gi) => {
    if (gi > 0) y += 34;
    starts.push(gi === 0 ? HORIZON : y - NODE_GAP / 2 - 26);
    heads.push({ title: g.title, y: y - 98, cx: side === -1 ? 308 : 82 });
    g.ids.forEach((id, i) => {
      nodes.push({ id, y, side, cx: side === -1 ? 101 : 289 });
      if (i < g.ids.length - 1) patches.push({ x: side === -1 ? 62 : 328, y: y + 122, lean: side === -1 ? 'right' : 'left' });
      side = side === -1 ? 1 : -1;
      y += NODE_GAP;
    });
    if (gi === 0 && ads) {
      ad = { x: 20, y: y - 58 };
      y += ADGAP;
    }
  });
  // The billboard is a sign too, so the road bends around it.
  const bends: Node[] = nodes.map((n) => ({ y: n.y, side: n.side, x: 195 - n.side * SWING }));
  if (ad) bends.splice(signposts[0].ids.length, 0, { y: (ad as { y: number }).y + 74, side: -1, x: 303 });
  return { nodes, heads, starts, bends, patches, ad: ad as { x: number; y: number } | null, end: y - 40, w: 390 };
}

/** Tablets have room for a sign on both sides, with the road winding between them. */
function tabletLayout(ads: boolean) {
  const w = 600;
  const nodes: Spot[] = [];
  const heads: Head[] = [];
  const starts: number[] = [];
  const bends: Node[] = [];
  const patches: Patch[] = [];
  let y = FIRST + 26;
  let row = 0;
  let ad: { x: number; y: number } | null = null;
  signposts.forEach((g, gi) => {
    if (gi > 0) y += 66;
    starts.push(gi === 0 ? HORIZON : y - NODE_GAP / 2 - 62);
    heads.push({ title: g.title, y: y - 122, cx: 110 });
    g.ids.forEach((id, i) => {
      const side = i % 2 ? 1 : -1;
      nodes.push({ id, y, side, cx: side === -1 ? 110 : w - 110 });
      const last = i === g.ids.length - 1;
      if (side === 1 || last) {
        const alone = side === -1;
        const board = alone && ads && !ad;
        if (board) ad = { x: w - 222, y: y - 78 };
        const x = w / 2 + (alone && !board ? 96 : row % 2 ? -26 : 26);
        bends.push({ y, side: -1, x });
        if (!alone) patches.push({ x: x + (x < w / 2 ? 78 : -78), y: y + 26, lean: x < w / 2 ? 'right' : 'left' });
        row++;
        y += NODE_GAP + 14;
      }
    });
  });
  return { nodes, heads, starts, bends, patches, ad: ad as { x: number; y: number } | null, end: y - 40, w };
}

/** When your car last said hello by itself. */
let greeted = 0;

export function Home() {
  const insets = useSafeAreaInsets();
  const { full, height, unit: base, tablet, phase } = useTheme();
  const me = useApp((s) => s.me);
  const crew = useApp((s) => s.crew);
  const riding = useApp((s) => s.riding);
  const miles = useApp((s) => s.miles);
  const units = useApp((s) => s.settings.units);
  const left = useApp(fuelLeft);
  const ads = useApp(showsAds);

  const biome = whereOnRoute(miles).last.biome;
  const { nodes, heads, starts, bends, patches, ad, end, w } = useMemo(() => (tablet ? tabletLayout : phoneLayout)(ads), [ads, tablet]);
  // The map is as wide as it can be, up to the size where signs would stop looking like signs.
  const unit = tablet ? Math.min(full / w, base * 1.12) : base;
  const x0 = (full - w * unit) / 2;
  const total = end + 30;
  const road = useMemo(() => makeRoad(bends, end, w), [bends, end, w]);
  const sections = useMemo(() => starts.map((from, i) => ({ from, biome: nextBiome[biome][i] })), [starts, biome]);

  const top = insets.top;
  const map = useAnimatedRef<Animated.ScrollView>();
  const scroll = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scroll.value = e.contentOffset.y;
  });
  const contentH = top + total * unit + TAB_H + insets.bottom;
  const maxScroll = Math.max(1, contentH - height);

  const samples = useMemo(() => {
    const ys: number[] = [];
    const xs: number[] = [];
    const ws: number[] = [];
    for (let y = HORIZON; y <= total; y += 14) {
      ys.push(y);
      xs.push(road.x(y));
      ws.push(road.w(y) / 88);
    }
    return { ys, xs, ws };
  }, [road, total]);

  const convoy = [me, ...crew.filter((c) => riding.includes(c.id)).slice(0, 3)];

  // Drives to a random sign and pulls in there.
  const [picking, setPicking] = useState(false);
  // Once you are on the road the button gets out of the way of the signs.
  const [short, setShort] = useState(false);
  useAnimatedReaction(() => scroll.value > 120, (now, was) => {
    if (now !== was) runOnJS(setShort)(now);
  });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const surprise = useEffectEvent(() => {
    if (picking) return;
    const can = nodes.filter((n) => (gameById(n.id).min ?? 1) <= convoy.length && gameById(n.id).kind !== 'lookout');
    const pick = can[Math.floor(Math.random() * can.length)];
    setPicking(true);
    play('roll');
    map.current?.scrollTo({ y: Math.max(0, Math.min(maxScroll, top + pick.y * unit - height * 0.5)), animated: true });
    timer.current = setTimeout(() => {
      setPicking(false);
      play('honk');
      buzz('medium');
      openGame(pick.id, go);
    }, 1050);
  });
  const asked = useSurprise((s) => s.asked);
  const heard = useRef(asked);
  useEffect(() => {
    if (heard.current === asked) return;
    heard.current = asked;
    const t = setTimeout(surprise, 320);
    return () => clearTimeout(t);
  }, [asked]);

  // The tour shows itself once, and drives down the road for the stop about the signs.
  const focused = useIsFocused();
  const toured = useApp((s) => s.toured);
  const at = useTour((s) => s.at);
  useEffect(() => {
    if (toured || !focused) return;
    const t = setTimeout(() => useTour.getState().start(), 650);
    return () => clearTimeout(t);
  }, [toured, focused]);
  const show = useEffectEvent((n: number) => map.current?.scrollTo({ y: stops[n] === 'sign' ? Math.max(0, top + nodes[1].y * unit - height * 0.36) : 0, animated: true }));
  useEffect(() => {
    if (at !== null) show(at);
  }, [at, full, height]);

  // Your car says hello when you open the app or have been away for a while, but never over the tour.
  const talk = useTalk();
  const { speak, hush } = talk;
  const greet = useEffectEvent(() => {
    if (Date.now() - greeted < 5 * 60_000) return;
    greeted = Date.now();
    speak(me);
  });
  useEffect(() => {
    if (!focused || !toured || at !== null) return;
    const t = setTimeout(greet, 1100);
    return () => {
      clearTimeout(t);
      hush();
    };
  }, [focused, toured, at, hush]);

  const festive = isFestive(new Date());
  // One of the first few patches, so people find somebody there without driving to the end of the road.
  const animal = visitorToday(Math.min(7, patches.length));
  const patch = patches[animal.spot];
  const driver = { scroll, maxScroll, total, samples, unit, top, left: x0 };

  return (
    <View style={{ flex: 1, backgroundColor: '#4DB3E6' }}>
      <Animated.ScrollView ref={map} onScroll={onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerStyle={{ height: contentH, overflow: 'hidden' }} bounces={false} overScrollMode="never">
        <View style={{ position: 'absolute', top: 0, left: 0 }}>
          <Backdrop biome={biome} phase={phase} width={full} height={top + (HORIZON + 34) * unit} sunX={86} />
          <View pointerEvents="none" style={{ position: 'absolute', top, left: 0, width: full, height: HORIZON * unit, overflow: 'hidden' }}><Sky phase={phase} width={full} unit={unit} /></View>
        </View>
        <View style={{ position: 'absolute', top: top + HORIZON * unit, left: 0 }}>
          <RoadMap width={full} unit={unit} w={w} height={total + (TAB_H + insets.bottom) / unit} phase={phase} nodes={bends} sections={sections} road={road} />
        </View>

        <Gantry top={top + 62 * unit} unit={unit} w={w} left={x0} crewCount={convoy.length} festive={festive} />

        {convoy
          .slice()
          .reverse()
          .map((p, i) => (
            <Driver key={p.id} player={p} lag={convoy.length - 1 - i} hops={talk.hops[p.id] ?? 0} onPoke={() => talk.poke(p)} {...driver} />
          ))}

        <DailySign x={x0 + (w > 390 ? 110 : 80) * unit} y={top + EARLY * unit} unit={unit} />
        <TripSign x={x0 + (w - (w > 390 ? 110 : 72)) * unit} y={top + EARLY * unit} unit={unit} />

        {heads.map((h) => (
          <View key={h.title} pointerEvents="none" style={{ position: 'absolute', top: top + h.y * unit, left: x0 + (h.cx - 90) * unit, width: 180 * unit, alignItems: 'center' }}>
            <View style={{ backgroundColor: sign.green, borderRadius: 9, padding: 3 }}>
              <View style={{ borderWidth: 1.5, borderColor: '#FFF', borderRadius: 6.5, paddingHorizontal: 10, paddingVertical: 4 }}>
                <Txt v="label" px={16 * Math.max(1, unit * 0.94)} c="#FFF" accessibilityRole="header" style={{ top: 1 }}>{h.title}</Txt>
              </View>
            </View>
            <View style={{ width: 5, height: 13, backgroundColor: '#8B9694' }} />
          </View>
        ))}

        {ad && (
          <Press sound="tap" accessibilityLabel="Sample ad. See ad-free plans" onPress={() => go('Toll')} style={{ position: 'absolute', top: top + ad.y * unit, left: x0 + ad.x * unit }}>
            <Billboard width={208 * unit} />
          </Press>
        )}

        {nodes.map((n) => {
          const g = gameById(n.id);
          const size = 104 * unit;
          return (
            <Press
              key={n.id}
              accessibilityLabel={`${g.name}. ${g.line}`}
              onPress={() => openGame(g.id, go)}
              style={{ position: 'absolute', top: top + (n.y - 84) * unit, left: x0 + (n.cx - 93) * unit, width: 186 * unit, alignItems: 'center' }}
            >
              <View style={{ position: 'absolute', bottom: -13 * unit, width: 7 * unit, height: 90 * unit, backgroundColor: '#8B9694' }}>
                <View style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 2.5 * unit, backgroundColor: '#6C7674' }} />
              </View>
              <View style={{ zIndex: 1 }}>
                <GameSign id={n.id} size={size} />
              </View>
              <View style={{ zIndex: 1, marginTop: -3 * unit, backgroundColor: '#FFF', borderRadius: 8, padding: 3 }}>
                <View style={{ borderWidth: 2, borderColor: '#1A1F1D', borderRadius: 5.5, paddingHorizontal: 9, paddingTop: 5, paddingBottom: 3 }}>
                  <Txt v="label" px={16.5 * Math.max(1, unit * 0.94)} c="#1A1F1D" center numberOfLines={1}>{g.name}</Txt>
                  <Txt v="tiny" px={12.5 * Math.max(1, unit * 0.94)} c="#4A5551" center numberOfLines={1}>{g.line}</Txt>
                </View>
              </View>
              {n === nodes[1] && <Mark id="sign" style={{ left: 4 * unit, right: 4 * unit }} />}
            </Press>
          );
        })}
        <Visitor who={animal.who} x={x0 + patch.x * unit} y={top + patch.y * unit} unit={unit} lean={patch.lean} />
        {talk.said && convoy.map((p, i) => p.id === talk.said!.who && <Says key={p.id} line={talk.said!.line} head={headOf(p.ride, p.top)} lag={i} width={full} {...driver} />)}
        <Mark id="extras" style={{ top: top + (EARLY - 88) * unit, bottom: undefined, right: undefined, left: x0 + (w > 390 ? 34 : 13) * unit, width: (w - (w > 390 ? 68 : 26)) * unit, height: 126 * unit }} />
      </Animated.ScrollView>
      <Air phase={phase} festive={festive} width={full} height={height} />

      <Press onPress={() => go('Games')} accessibilityLabel="All games" style={{ position: 'absolute', right: 14, bottom: TAB_H + insets.bottom + 14 }}>
        <View style={{ backgroundColor: '#C9CEC9', borderRadius: 17, paddingBottom: 4 }}>
          <View style={{ backgroundColor: '#FFF', borderRadius: 17, padding: 4 }}>
            <View style={{ borderWidth: 2, borderColor: 'rgba(26,31,29,0.85)', borderRadius: 13, height: 44, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Icon name="list" size={22} color="#1A1F1D" stroke={2.8} />
              {!short && <Txt v="label" size={16} c="#1A1F1D" style={{ top: 1 }}>All games</Txt>}
            </View>
          </View>
        </View>
      </Press>

      <View pointerEvents="box-none" style={{ position: 'absolute', top: top + 8, left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
        <Mark id="miles" />
        <Press onPress={() => go('Toll')} accessibilityLabel={left === Infinity ? 'Unlimited rounds' : `${left} rounds left today`} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 14, height: 44, paddingLeft: 6, paddingRight: 12, gap: 6 }}>
          <FuelGauge left={left} size={44} />
          <Txt v="label" size={15} c="#1A1F1D" style={{ top: 1 }}>{left === Infinity ? 'Unlimited' : left === 1 ? '1 round left' : `${left} rounds left`}</Txt>
        </Press>
        <Press onPress={() => go('Garage')} accessibilityLabel={`${miles} miles traveled`} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 14, height: 44, paddingHorizontal: 8, gap: 6 }}>
          <Odometer value={units === 'km' ? miles * 1.609344 : miles} size={16} />
          <Txt v="label" size={15} c="#1A1F1D" style={{ top: 1 }}>{units}</Txt>
        </Press>
      </View>
    </View>
  );
}

const Post = ({ unit, h }: { unit: number; h: number }) => (
  <View style={{ position: 'absolute', bottom: -12 * unit, width: 6 * unit, height: h * unit, backgroundColor: '#8B9694' }}>
    <View style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 2 * unit, backgroundColor: '#6C7674' }} />
  </View>
);

/** Today's five questions. A tick once they are done. */
function DailySign({ x, y, unit }: { x: number; y: number; unit: number }) {
  const daily = useApp((s) => s.daily);
  const done = daily.last === today();
  const n = streakNow(daily);
  return (
    <Press onPress={() => go('Setup', { game: 'daily' })} accessibilityLabel={`Daily detour. ${done ? 'Done for today' : 'Five questions, free'}${n > 1 ? `. ${n} days in a row` : ''}`} style={{ position: 'absolute', left: x - 70 * unit, top: y - 84 * unit, width: 140 * unit, alignItems: 'center' }}>
      <Post unit={unit} h={70} />
      <GameSign id="daily" size={86 * unit} />
      <View style={{ marginTop: -3 * unit, backgroundColor: done ? sign.green : '#FFF', borderRadius: 8, borderWidth: 2, borderColor: done ? '#FFF' : '#1A1F1D', paddingHorizontal: 8, paddingTop: 5, paddingBottom: 3, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
        {done && <Icon name="check" size={15 * unit} color="#FFF" stroke={4.5} />}
        <Txt v="label" px={15 * unit} c={done ? '#FFF' : '#1A1F1D'} numberOfLines={1}>{done ? (n > 1 ? `${n} days` : 'Done') : n > 0 ? `Day ${n + 1}` : 'Daily detour'}</Txt>
      </View>
    </Press>
  );
}

/** Where everybody is going, on a brown sign like the ones for parks. */
function TripSign({ x, y, unit }: { x: number; y: number; unit: number }) {
  const trip = useApp((s) => s.trip);
  return (
    <Press onPress={() => go('Trip')} accessibilityLabel={trip ? `Trip to ${trip.to}, day ${tripDay(trip.startedAt)}` : 'Start a trip'} style={{ position: 'absolute', left: x - 62 * unit, top: y - 64 * unit, width: 124 * unit, alignItems: 'center' }}>
      <Post unit={unit} h={60} />
      <SignBoard color={sign.brown} edge={sign.brownDeep} radius={13} style={{ alignSelf: 'stretch' }} inner={{ padding: 7 * unit, alignItems: 'center', gap: 2 * unit, borderWidth: 2 }}>
        <Icon name="flag" size={27 * unit} color="#FFEFD2" />
        <Txt v="label" px={15 * unit} c="#FFF" center numberOfLines={2}>{trip ? trip.to : 'Start a trip'}</Txt>
        {trip && <Txt v="tiny" px={12.5 * unit} c="#EBD9BF">{`Day ${tripDay(trip.startedAt)}`}</Txt>}
      </SignBoard>
    </Press>
  );
}

/** The overhead sign the whole road passes under. */
function Gantry({ top, unit, w, left, crewCount, festive }: { top: number; unit: number; w: number; left: number; crewCount: number; festive: boolean }) {
  const u = (n: number) => n * unit;
  const wide = w > 390;
  const side = wide ? 150 : 112;
  return (
    <View style={{ position: 'absolute', top, left, width: u(w), height: u(244) }} pointerEvents="box-none">
      {[13, w - 19].map((x) => (
        <View key={x} style={{ position: 'absolute', left: u(x), top: u(12), width: u(6), height: u(228), backgroundColor: '#8B9694' }}>
          <View style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: u(2), backgroundColor: '#6C7674' }} />
        </View>
      ))}
      {[18, 32].map((y) => (
        <View key={y} style={{ position: 'absolute', left: u(8), right: u(8), top: u(y), height: u(5), backgroundColor: '#A7B1AF', borderRadius: 3 }} />
      ))}
      <Press sound="honk" accessibilityLabel="Road trip quiz. A bit of everything" onPress={() => go('Setup', { game: 'mix' })} style={{ position: 'absolute', left: u(24), top: u(6), width: u(w - 56 - side), height: u(134) }}>
        <SignPanel color={sign.green} edge={sign.greenDeep}>
          <Txt v="title" px={(wide ? 37 : 26) * unit} c="#FFF" numberOfLines={1} style={{ letterSpacing: -0.5 }}>Road trip quiz</Txt>
          <Txt v="label" px={(wide ? 18 : 15.5) * unit} c="#FFF" numberOfLines={1}>{gameById('mix').line}</Txt>
          <View style={{ marginTop: 'auto', alignSelf: 'stretch', backgroundColor: sign.yellow, borderRadius: 8, height: u(36), flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Icon name="play" size={16 * unit} color="#1A1F1D" />
            <Txt v="label" px={17 * unit} c="#1A1F1D" style={{ top: 1 }}>{crewCount > 1 ? `Play with ${crewCount}` : 'Start a round'}</Txt>
          </View>
        </SignPanel>
        <Mark id="quiz" />
      </Press>
      <Press accessibilityLabel="Join a game with a code" onPress={() => go('Join')} style={{ position: 'absolute', right: u(24), top: u(6), width: u(side), height: u(134) }}>
        <SignPanel color={sign.blue} edge={sign.blueDeep} center>
          <Icon name="phones" size={38 * unit} color="#FFF" stroke={2} />
          <Txt v="label" px={17 * unit} c="#FFF" center style={{ marginTop: u(6) }}>Join a{'\n'}game</Txt>
        </SignPanel>
      </Press>
      {festive && <View pointerEvents="none" style={{ position: 'absolute', left: u(16), top: u(140) }}><Lights width={u(w - 32)} unit={unit} /></View>}
    </View>
  );
}

const SignPanel = ({ color, edge, children, center }: { color: string; edge: string; children: React.ReactNode; center?: boolean }) => (
  <View style={{ flex: 1, backgroundColor: edge, borderRadius: 13, paddingBottom: 4 }}>
    <View style={{ flex: 1, backgroundColor: color, borderRadius: 13, padding: 4 }}>
      <View style={{ flex: 1, borderRadius: 9.5, borderWidth: 2.5, borderColor: '#FFF', padding: 9, ...(center ? { alignItems: 'center', justifyContent: 'center' } : {}) }}>{children}</View>
    </View>
  </View>
);

type Path = {
  scroll: SharedValue<number>;
  maxScroll: number;
  total: number;
  samples: { ys: number[]; xs: number[]; ws: number[] };
  unit: number;
  top: number;
  left: number;
};
const CAR = 94;

/** Where a car is on the road for how far you have scrolled, in map units. */
function spotFor(at: number, lag: number, { maxScroll, total, samples }: Pick<Path, 'maxScroll' | 'total' | 'samples'>) {
  'worklet';
  const start = 424;
  const t = Math.min(1, Math.max(0, at / maxScroll));
  const lead = start + (total - 24 - start) * t;
  // Cars further back are nearer the horizon, so the gaps shrink with distance.
  const gap = interpolate(lead, [start, start + 220], [1, 1.75], Extrapolation.CLAMP);
  const y = lead - [0, 58, 92, 114][lag] * gap;
  const x = interpolate(y, samples.ys, samples.xs, Extrapolation.CLAMP);
  const w = interpolate(y, samples.ys, samples.ws, Extrapolation.CLAMP);
  const ahead = interpolate(y + 16, samples.ys, samples.xs, Extrapolation.CLAMP);
  return { x, y, scale: Math.min(1, w * 1.24), turn: Math.max(-7, Math.min(7, (ahead - x) * -0.9)) };
}

/** Your car drives down the road as you scroll, with the crew behind it. Tap one and it has something to say. */
function Driver({ player, lag, hops, onPoke, scroll, maxScroll, total, samples, unit, top, left }: Path & { player: Player; lag: number; hops: number; onPoke: () => void }) {
  const size = CAR * unit;
  const style = useAnimatedStyle(() => {
    const p = spotFor(scroll.value, lag, { maxScroll, total, samples });
    return { transform: [{ translateX: p.x * unit - size / 2 }, { translateY: top + p.y * unit - size + (size * (1 - p.scale)) / 2 }, { scale: p.scale }, { rotate: `${p.turn}deg` }] };
  });
  return (
    <Animated.View pointerEvents="box-none" style={[{ position: 'absolute', left, top: 0, width: size, height: size }, style]}>
      <Press sound={null} scaleTo={0.95} onPress={onPoke} accessibilityLabel={`${player.name || 'Your car'}. Say hello`}>
        <Hop times={hops} height={16 * unit}><Vehicle ride={player.ride} paint={player.paint} top={player.top} size={size} plate={plateFor(player.name)} alive /></Hop>
      </Press>
    </Animated.View>
  );
}

/** What a car is saying. It rides along above the car, on top of the signs. */
function Says({ line, head, lag, width, scroll, maxScroll, total, samples, unit, top, left }: Path & { line: string; head: number; lag: number; width: number }) {
  const wide = 214 * unit;
  const style = useAnimatedStyle(() => {
    const p = spotFor(scroll.value, lag, { maxScroll, total, samples });
    const x = left + p.x * unit - wide / 2;
    return { transform: [{ translateX: Math.max(6, Math.min(width - wide - 6, x)) }, { translateY: top + (p.y - CAR * p.scale * head) * unit }] };
  });
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: wide, height: 0, zIndex: 6 }, style]}>
      <Bubble text={line} px={15.5 * Math.max(1, unit * 0.94)} style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }} />
    </Animated.View>
  );
}
