import React, { useMemo } from 'react';
import { View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Backdrop } from '../art/Backdrop';
import { Billboard } from '../art/Billboard';
import { GameSign } from '../art/GameSign';
import { HORIZON, makeRoad, NODE_GAP, RoadMap, SWING, type Node } from '../art/RoadMap';
import { plateFor, Vehicle } from '../art/Vehicle';
import { gameById, type GameId } from '../content/games';
import { whereOnRoute } from '../content/route';
import { go } from '../nav';
import { fuelLeft, showsAds, useApp, type Player } from '../state/store';
import { sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import type { Biome } from '../theme/time';
import { FuelGauge } from '../ui/FuelGauge';
import { Icon } from '../ui/Icon';
import { Odometer } from '../ui/Odometer';
import { Press } from '../ui/Press';
import { Txt } from '../ui/Txt';
import { TAB_H } from '../ui/TabBar';

const groups: { title: string; ids: GameId[] }[] = [
  { title: 'Out loud', ids: ['trivia', 'truefalse', 'riddles', 'rather'] },
  { title: 'Out the window', ids: ['plates', 'bingo', 'alphabet'] },
  { title: 'Puzzles', ids: ['marquee', 'shapes'] },
];
const nextBiome: Record<Biome, Biome[]> = {
  plains: ['plains', 'desert', 'forest'],
  desert: ['desert', 'forest', 'coast'],
  forest: ['forest', 'coast', 'desert'],
  coast: ['coast', 'plains', 'desert'],
};

const FIRST = 560;
const ADGAP = 176;

type Spot = Omit<Node, 'x'> & { id: GameId; cx: number };
type Head = { title: string; y: number; cx: number };

/** One sign after another, first on one side of the road and then on the other. */
function phoneLayout(ads: boolean) {
  const nodes: Spot[] = [];
  const heads: Head[] = [];
  const starts: number[] = [];
  let y = FIRST;
  let side: -1 | 1 = -1;
  let ad: { x: number; y: number } | null = null;
  groups.forEach((g, gi) => {
    if (gi > 0) y += 34;
    starts.push(gi === 0 ? HORIZON : y - NODE_GAP / 2 - 26);
    heads.push({ title: g.title, y: y - 98, cx: side === -1 ? 308 : 82 });
    g.ids.forEach((id) => {
      nodes.push({ id, y, side, cx: side === -1 ? 101 : 289 });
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
  if (ad) bends.splice(4, 0, { y: (ad as { y: number }).y + 74, side: -1, x: 303 });
  return { nodes, heads, starts, bends, ad: ad as { x: number; y: number } | null, end: y - 40, w: 390 };
}

/** Tablets have room for a sign on both sides, with the road winding between them. */
function tabletLayout(ads: boolean) {
  const w = 600;
  const nodes: Spot[] = [];
  const heads: Head[] = [];
  const starts: number[] = [];
  const bends: Node[] = [];
  let y = FIRST + 26;
  let row = 0;
  let ad: { x: number; y: number } | null = null;
  groups.forEach((g, gi) => {
    if (gi > 0) y += 66;
    starts.push(gi === 0 ? HORIZON : y - NODE_GAP / 2 - 62);
    heads.push({ title: g.title, y: y - 122, cx: 110 });
    g.ids.forEach((id, i) => {
      const side = i % 2 ? 1 : -1;
      nodes.push({ id, y, side, cx: side === -1 ? 110 : w - 110 });
      const last = i === g.ids.length - 1;
      if (side === 1 || last) {
        const alone = side === -1;
        if (alone && ads) ad = { x: w - 222, y: y - 78 };
        bends.push({ y, side: -1, x: w / 2 + (alone && !ads ? 96 : row % 2 ? -26 : 26) });
        row++;
        y += NODE_GAP + 14;
      }
    });
  });
  return { nodes, heads, starts, bends, ad: ad as { x: number; y: number } | null, end: y - 40, w };
}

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
  const { nodes, heads, starts, bends, ad, end, w } = useMemo(() => (tablet ? tabletLayout : phoneLayout)(ads), [ads, tablet]);
  // The map is as wide as it can be, up to the size where signs would stop looking like signs.
  const unit = tablet ? Math.min(full / w, base * 1.12) : base;
  const x0 = (full - w * unit) / 2;
  const total = end + 30;
  const road = useMemo(() => makeRoad(bends, end, w), [bends, end, w]);
  const sections = useMemo(() => starts.map((from, i) => ({ from, biome: nextBiome[biome][i] })), [starts, biome]);

  const top = insets.top;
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

  return (
    <View style={{ flex: 1, backgroundColor: '#4DB3E6' }}>
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerStyle={{ height: contentH }} bounces={false} overScrollMode="never">
        <View style={{ position: 'absolute', top: 0, left: 0 }}>
          <Backdrop biome={biome} phase={phase} width={full} height={top + (HORIZON + 34) * unit} sunX={86} />
        </View>
        <View style={{ position: 'absolute', top: top + HORIZON * unit, left: 0 }}>
          <RoadMap width={full} unit={unit} w={w} height={total + (TAB_H + insets.bottom) / unit} phase={phase} nodes={bends} sections={sections} road={road} />
        </View>

        <Gantry top={top + 62 * unit} unit={unit} w={w} left={x0} crewCount={convoy.length} />

        {convoy
          .slice()
          .reverse()
          .map((p, i) => (
            <Driver key={p.id} player={p} lag={convoy.length - 1 - i} scroll={scroll} maxScroll={maxScroll} total={total} samples={samples} unit={unit} top={top} left={x0} />
          ))}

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
              onPress={() => go(g.kind === 'lookout' ? ({ plates: 'Plates', bingo: 'Bingo', alphabet: 'Alphabet' } as const)[g.id as 'plates'] : 'Setup', { game: g.id })}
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
                </View>
              </View>
            </Press>
          );
        })}
      </Animated.ScrollView>

      <View pointerEvents="box-none" style={{ position: 'absolute', top: top + 8, left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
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

/** The overhead sign the whole road passes under. */
function Gantry({ top, unit, w, left, crewCount }: { top: number; unit: number; w: number; left: number; crewCount: number }) {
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
          <Txt v="title" px={(wide ? 37 : 29) * unit} c="#FFF" style={{ letterSpacing: -0.5 }}>{wide ? 'Road trip quiz' : 'Road trip\nquiz'}</Txt>
          <View style={{ position: 'absolute', right: u(12), top: u(10) }}>
            <GameArrow size={u(40)} />
          </View>
          <View style={{ marginTop: 'auto', alignSelf: 'stretch', backgroundColor: sign.yellow, borderRadius: 8, height: u(36), flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Icon name="play" size={16 * unit} color="#1A1F1D" />
            <Txt v="label" px={17 * unit} c="#1A1F1D" style={{ top: 1 }}>{crewCount > 1 ? `Play with ${crewCount}` : 'Start a round'}</Txt>
          </View>
        </SignPanel>
      </Press>
      <Press accessibilityLabel="Join a game with a code" onPress={() => go('Join')} style={{ position: 'absolute', right: u(24), top: u(6), width: u(side), height: u(134) }}>
        <SignPanel color={sign.blue} edge={sign.blueDeep} center>
          <Icon name="phones" size={38 * unit} color="#FFF" stroke={2} />
          <Txt v="label" px={17 * unit} c="#FFF" center style={{ marginTop: u(6) }}>Join a{'\n'}game</Txt>
        </SignPanel>
      </Press>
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

const GameArrow = ({ size }: { size: number }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '90deg' }] }}>
    <Icon name="next" size={size * 0.72} color={sign.green} stroke={4} />
  </View>
);

type DriverProps = {
  player: Player;
  lag: number;
  scroll: SharedValue<number>;
  maxScroll: number;
  total: number;
  samples: { ys: number[]; xs: number[]; ws: number[] };
  unit: number;
  top: number;
  left: number;
};

/** Your car drives down the road as you scroll, with the crew behind it. */
function Driver({ player, lag, scroll, maxScroll, total, samples, unit, top, left }: DriverProps) {
  const size = 94 * unit;
  const start = 424;
  const style = useAnimatedStyle(() => {
    const t = Math.min(1, Math.max(0, scroll.value / maxScroll));
    const lead = start + (total - 24 - start) * t;
    // Cars further back are nearer the horizon, so the gaps shrink with distance.
    const gap = interpolate(lead, [start, start + 220], [1, 1.75], Extrapolation.CLAMP);
    const back = [0, 58, 92, 114][lag] * gap;
    const y = lead - back;
    const x = interpolate(y, samples.ys, samples.xs, Extrapolation.CLAMP);
    const w = interpolate(y, samples.ys, samples.ws, Extrapolation.CLAMP);
    const ahead = interpolate(y + 16, samples.ys, samples.xs, Extrapolation.CLAMP);
    const scale = Math.min(1, w * 1.24);
    return {
      transform: [
        { translateX: x * unit - size / 2 },
        { translateY: top + y * unit - size + (size * (1 - scale)) / 2 },
        { scale },
        { rotate: `${Math.max(-7, Math.min(7, (ahead - x) * -0.9))}deg` },
      ],
    };
  });
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left, top: 0, width: size, height: size }, style]}>
      <Vehicle ride={player.ride} paint={player.paint} size={size} plate={plateFor(player.name)} alive />
    </Animated.View>
  );
}
