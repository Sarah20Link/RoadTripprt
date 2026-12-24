import React, { useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { Souvenir } from '../art/Souvenir';
import { StickerArt } from '../art/Sticker';
import { headOf, plateFor, Vehicle } from '../art/Vehicle';
import { gameById } from '../content/games';
import { regions } from '../content/regions.data';
import { route, ROUTE_TOTAL, souvenirsAt, townOf, whereOnRoute, type Stop } from '../content/route';
import { stickers, type StickerId } from '../content/stickers';
import type { Postcard } from '../content/trip';
import { PostcardArt } from '../art/Postcard';
import { go } from '../nav';
import { formatMiles, fuelLeft, useApp, type HistoryItem } from '../state/store';
import { paintById, sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { Bubble } from '../ui/Bubble';
import { Button, RoundButton } from '../ui/Button';
import { FuelGauge } from '../ui/FuelGauge';
import { HeroPage } from '../ui/HeroPage';
import { Hop } from '../ui/Hop';
import { Icon } from '../ui/Icon';
import { Odometer } from '../ui/Odometer';
import { Press } from '../ui/Press';
import { TAB_H } from '../ui/TabBar';
import { useTalk } from '../ui/talk';
import { Txt } from '../ui/Txt';
import { ShopWall, shopSize } from './EditRide';

/** Your profile: the car, how far it has gone and everything stuck to the back of it. */
export function Garage() {
  const insets = useSafeAreaInsets();
  const { ui, unit, page: width, device } = useTheme();
  const me = useApp((s) => s.me);
  const miles = useApp((s) => s.miles);
  const stats = useApp((s) => s.stats);
  const got = useApp((s) => s.stickers);
  const plates = useApp((s) => s.plates);
  const history = useApp((s) => s.history);
  const account = useApp((s) => s.account);
  const plan = useApp((s) => s.plan);
  const left = useApp(fuelLeft);
  const units = useApp((s) => s.settings.units);
  const postcards = useApp((s) => s.postcards);
  const daily = useApp((s) => s.daily);
  const [open, setOpen] = useState<StickerId | null>(null);
  const [town, setTown] = useState<Stop | null>(null);
  const talk = useTalk();
  const heroH = insets.top + 300 * unit;
  const won = Object.keys(got).length;

  return (
    <View style={{ flex: 1, backgroundColor: ui.bg }}>
      <HeroPage
        heroH={heroH}
        below={TAB_H + insets.bottom}
        hero={(w, h) => {
          const shop = shopSize(w, h, unit);
          return (
            <>
              <ShopWall width={w} height={h} unit={shop.unit} floor={shop.floor} dark={ui.dark} />
              <Press sound={null} scaleTo={0.98} onPress={() => talk.poke(me)} accessibilityLabel={`${me.name || 'Your car'}. Say hello`} style={{ position: 'absolute', top: h - shop.car - 210 * shop.unit, alignSelf: 'center' }}>
                <Hop times={talk.hops.me ?? 0} height={18 * shop.unit}><Vehicle ride={me.ride} paint={me.paint} top={me.top} size={210 * shop.unit} plate={plateFor(me.name)} alive /></Hop>
              </Press>
              <View style={{ position: 'absolute', top: insets.top + 12, left: 18, right: 16, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Txt v="hero" px={34 * unit} c="#FFF" style={{ flex: 1, top: 2 }} numberOfLines={1} accessibilityRole="header">{me.name || 'Your garage'}</Txt>
            <RoundButton icon="edit" label="Change your ride" onPress={() => go('EditRide', { id: 'me' })} />
            <RoundButton icon="gear" label="Settings" onPress={() => go('Settings')} />
              </View>
              {talk.said && <View pointerEvents="none" style={{ position: 'absolute', top: 0, height: h, left: 0, right: 0, justifyContent: 'flex-end', paddingBottom: shop.car + Math.min(0.89, headOf(me.ride, me.top)) * 210 * shop.unit, alignItems: 'center' }}><Bubble text={talk.said.line} px={16.5 * Math.max(1, shop.unit * 0.94)} style={{ maxWidth: 290 * shop.unit }} /></View>}
            </>
          );
        }}
      >

        <View style={{ paddingHorizontal: 16, paddingTop: 16, gap: 26 }}>
          <Route66 miles={miles} units={units} width={width - 32} />

          <View style={{ gap: 12 }}>
            <Title text="Souvenirs" note={`${souvenirsAt(miles).length} of ${route.length}`} />
            <Shelves miles={miles} units={units} width={width - 32} onOpen={setTown} />
          </View>

          {!account && (
            <View style={{ backgroundColor: sign.blueDeep, borderRadius: 18, paddingBottom: 5 }}>
              <View style={{ backgroundColor: sign.blue, borderRadius: 18, padding: 5 }}>
                <View style={{ borderRadius: 13, borderWidth: 2, borderColor: '#FFF', padding: 14, gap: 12 }}>
                  <Txt v="heading" size={19} c="#FFF">Your miles only live on this {device}. Sign up to keep them.</Txt>
                  <Button small tone="white" label="Get your license" onPress={() => go('SignUp')} style={{ alignSelf: 'flex-start', minWidth: 170 }} />
                </View>
              </View>
            </View>
          )}

          <View style={{ gap: 12 }}>
            <Title text="Bumper stickers" note={`${won} of ${stickers.length}`} />
            <Tailgate got={got} width={width - 32} paint={me.paint} onOpen={setOpen} />
          </View>

          {postcards.length > 0 && (
            <View style={{ gap: 12 }}>
              <Title text="Postcards" note={String(postcards.length)} />
              <Shoebox cards={postcards} width={width - 32} />
            </View>
          )}

          <View style={{ gap: 12 }}>
            <Title text="So far" />
            <View style={{ backgroundColor: ui.card, borderRadius: 20, paddingHorizontal: 16 }}>
              <Line label="Rounds played" value={stats.rounds.toLocaleString('en-US')} />
              <Line label="Answers right" value={stats.answered ? `${stats.right} of ${stats.answered}` : 'None yet'} />
              <Line label="Best run in a row" value={String(stats.bestStreak)} />
              {daily.best > 0 && <Line label="Best daily streak" value={`${daily.best} ${daily.best === 1 ? 'day' : 'days'}`} onPress={() => go('Setup', { game: 'daily' })} />}
              {stats.visorBest > 0 && <Line label="Best Sun visor turn" value={`${stats.visorBest} ${stats.visorBest === 1 ? 'word' : 'words'}`} />}
              {stats.trunkBest > 0 && <Line label="Fullest trunk" value={`${stats.trunkBest} ${stats.trunkBest === 1 ? 'thing' : 'things'}`} />}
              <Line label="Plates spotted" value={`${Object.keys(plates).length} of ${regions.length}`} onPress={() => go('Plates')} last />
            </View>
          </View>

          <Press onPress={() => go('Toll')} accessibilityLabel="See passes" style={{ backgroundColor: ui.card, borderRadius: 20, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ backgroundColor: '#FFF', borderRadius: 14, padding: 7, paddingBottom: 3 }}><FuelGauge left={left} size={66} /></View>
            <View style={{ flex: 1 }}>
              <Txt v="heading" size={19}>{plan === 'unlimited' ? 'Unlimited pass' : plan === 'noads' ? 'No ads pass' : 'Free tank'}</Txt>
              <Txt v="small" soft>{plan === 'unlimited' ? 'As many rounds as you like, no ads' : `${left} ${left === 1 ? 'round' : 'rounds'} left today${plan === 'noads' ? ', no ads' : ''}`}</Txt>
            </View>
            <Icon name="next" size={22} color={ui.faint} />
          </Press>

          {history.length > 0 && (
            <View style={{ gap: 12 }}>
              <Title text="Trip log" />
              <View style={{ backgroundColor: ui.card, borderRadius: 20, paddingHorizontal: 16 }}>
                {history.slice(0, 6).map((h, i) => <Trip key={h.at} item={h} units={units} last={i === Math.min(history.length, 6) - 1} />)}
              </View>
            </View>
          )}
        </View>
      </HeroPage>
      {open && <StickerSheet id={open} when={got[open]} onClose={() => setOpen(null)} />}
      {town && <SouvenirSheet stop={town} miles={miles} units={units} onClose={() => setTown(null)} />}
    </View>
  );
}

/** Every trip you finished, newest on top. */
function Shoebox({ cards, width }: { cards: Postcard[]; width: number }) {
  const { tablet } = useTheme();
  const w = (width - (tablet ? 24 : 12)) / (tablet ? 3 : 2);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
      {cards.map((c, i) => (
        <Press key={c.id} onPress={() => go('Postcard', { id: c.id })} accessibilityLabel={`Trip to ${c.to}`} style={{ transform: [{ rotate: `${tilt[i % tilt.length] * 0.22}deg` }] }}>
          <PostcardArt card={c} width={w} small />
        </Press>
      ))}
    </View>
  );
}

const Title = ({ text, note }: { text: string; note?: string }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
    <Txt v="title" size={24} accessibilityRole="header">{text}</Txt>
    {note && <Txt v="label" size={16} soft>{note}</Txt>}
  </View>
);

const Line = ({ label, value, last, onPress }: { label: string; value: string; last?: boolean; onPress?: () => void }) => {
  const { ui } = useTheme();
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 54, borderBottomWidth: last ? 0 : 1, borderColor: ui.line, gap: 8 }}>
      <Txt v="body" style={{ flex: 1 }}>{label}</Txt>
      <Txt v="label" size={18}>{value}</Txt>
      {onPress && <Icon name="next" size={18} color={ui.faint} />}
    </View>
  );
  return onPress ? <Press onPress={onPress} accessibilityLabel={`${label}: ${value}`} scaleTo={0.99}>{body}</Press> : body;
};

const Trip = ({ item, units, last }: { item: HistoryItem; units: 'mi' | 'km'; last: boolean }) => {
  const { ui } = useTheme();
  const g = gameById(item.game);
  const others = item.players.length > 1 ? [...item.players].sort((a, b) => b.miles - a.miles).map((p) => p.name).join(', ') : 'Just you';
  const d = new Date(item.at);
  const isToday = d.toDateString() === new Date().toDateString();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 62, borderBottomWidth: last ? 0 : 1, borderColor: ui.line, gap: 12 }}>
      <View style={{ width: 12, height: 34, borderRadius: 4, backgroundColor: g.color }} />
      <View style={{ flex: 1 }}>
        <Txt v="label" size={16.5}>{g.name}</Txt>
        <Txt v="small" soft numberOfLines={1}>{isToday ? 'Today' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}. {others}</Txt>
      </View>
      <Txt v="label" size={17}>+{formatMiles(item.miles, units)}</Txt>
    </View>
  );
};

/** Where the odometer puts you on Route 66. */
function Route66({ miles, units, width }: { miles: number; units: 'mi' | 'km'; width: number }) {
  const { ui, unit } = useTheme();
  const me = useApp((s) => s.me);
  const w = whereOnRoute(miles);
  const h = 92 * unit;
  const pad = 26;
  // A gentle switchback, so eight states fit across one card.
  const at = (t: number) => ({ x: pad + t * (width - pad * 2), y: h * 0.64 + Math.sin(t * Math.PI * 3.1) * h * 0.13 });
  const line = (to: number) => {
    const n = Math.max(2, Math.ceil(to * 60));
    return Array.from({ length: n }, (_, i) => at((i / (n - 1)) * to)).map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  };
  const car = at(w.progress);
  return (
    <View style={{ backgroundColor: ui.card, borderRadius: 20, paddingBottom: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, paddingBottom: 0 }}>
        <Odometer value={units === 'km' ? miles * 1.609344 : miles} size={31 * unit} />
        <Txt v="label" size={17} soft>{units === 'km' ? 'kilometers' : 'miles'}{'\n'}so far</Txt>
      </View>
      <View style={{ height: h }}>
        <Svg width={width} height={h}>
          <Path d={line(1)} stroke={ui.dark ? '#3C4B4C' : '#D2D0C2'} strokeWidth={13} strokeLinecap="round" fill="none" />
          <Path d={line(Math.max(0.004, w.progress))} stroke="#434A4E" strokeWidth={13} strokeLinecap="round" fill="none" />
          <Path d={line(Math.max(0.004, w.progress))} stroke={sign.yellow} strokeWidth={2} strokeDasharray="7 6" fill="none" />
          {route.map((s) => {
            const p = at(s.at / ROUTE_TOTAL);
            const past = s.at <= w.at;
            return <Circle key={s.name} cx={p.x} cy={p.y} r={5} fill={past ? '#FFF' : ui.card} stroke={past ? '#1A1F1D' : ui.faint} strokeWidth={2.4} />;
          })}
        </Svg>
        <View style={{ position: 'absolute', left: car.x - 24 * unit, top: car.y - 41 * unit }}>
          <Vehicle ride={me.ride} paint={me.paint} top={me.top} size={48 * unit} plate=" " />
        </View>
      </View>
      <View style={{ paddingHorizontal: 16, gap: 1 }}>
        <Txt v="heading" size={19}>{w.toNext < 1 ? w.next.name : `${formatMiles(w.toNext, units)} to ${w.next.name}`}</Txt>
        <Txt v="small" soft>Every mile you win drives you down old Route 66, Chicago to Santa Monica.{w.lap > 0 ? ` You have made it ${w.lap === 1 ? 'once' : `${w.lap} times`} already.` : ''}</Txt>
      </View>
    </View>
  );
}

const tilt = [-7, 4, -3, 8, 5, -6, 7, -4, -8, 3, 6, -5, 4, -7, 5, -3];

/** The tailgate of your own car, slowly filling up. */
function Tailgate({ got, width, paint, onOpen }: { got: Partial<Record<StickerId, number>>; width: number; paint: Parameters<typeof paintById>[0]; onOpen: (id: StickerId) => void }) {
  const p = paintById(paint);
  const { tablet } = useTheme();
  const cell = (width - 28) / (tablet ? 8 : 4);
  return (
    <View>
      <View style={{ backgroundColor: p.dark, borderRadius: 26, paddingBottom: 6 }}>
        <View style={{ backgroundColor: p.base, borderRadius: 26, padding: 14, paddingBottom: 18 }}>
          <View style={{ position: 'absolute', top: 7, left: 40, right: 40, height: 5, borderRadius: 3, backgroundColor: p.light, opacity: 0.8 }} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingTop: 6 }}>
            {stickers.map((s, i) => {
              const on = !!got[s.id];
              return (
                <Press key={s.id} onPress={() => onOpen(s.id)} accessibilityLabel={`${s.name}. ${on ? 'Earned' : s.how}`} style={{ width: cell, height: cell * 1.02, alignItems: 'center', justifyContent: 'center' }}>
                  <View style={{ transform: [{ rotate: on ? `${tilt[i % tilt.length]}deg` : '0deg' }] }}>
                    {on ? <StickerArt id={s.id} size={cell * 0.94} /> : <StickerArt id={s.id} size={cell * 0.8} locked />}
                  </View>
                </Press>
              );
            })}
          </View>
        </View>
      </View>
      {/* bumper and tail lights */}
      <View style={{ marginTop: -10, marginHorizontal: -4, height: 30, borderRadius: 12, backgroundColor: '#8B9694', paddingBottom: 6 }}>
        <View style={{ flex: 1, borderRadius: 12, backgroundColor: '#D9DFDE' }}>
          <View style={{ position: 'absolute', top: 5, left: 14, right: 14, height: 4, borderRadius: 2, backgroundColor: '#FFF' }} />
        </View>
      </View>
      {[{ left: 8 }, { right: 8 }].map((side, i) => (
        <View key={i} style={{ position: 'absolute', bottom: 25, ...side, width: 34, height: 13, borderRadius: 5, backgroundColor: '#C9281D', borderWidth: 2, borderColor: '#7F1710' }} />
      ))}
    </View>
  );
}

/** A closer look at one thing: a sticker, or something from the shelf. */
function Sheet({ art, title, body, note, onClose }: { art: React.ReactNode; title: string; body: string; note: string; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const { ui, full } = useTheme();
  return (
    <Animated.View entering={FadeIn.duration(160)} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(14,20,18,0.66)', justifyContent: 'flex-end' }}>
      <Press sound={null} scaleTo={1} onPress={onClose} accessibilityLabel="Close" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
      <Animated.View entering={SlideInDown.duration(300).easing(Easing.bezier(0.22, 1, 0.36, 1))} accessibilityViewIsModal style={{ width: Math.min(full, 520), alignSelf: 'center', backgroundColor: ui.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 22, paddingBottom: TAB_H + insets.bottom + 22, alignItems: 'center', gap: 6 }}>
        {art}
        <Txt v="title" center style={{ marginTop: 10 }}>{title}</Txt>
        <Txt v="body" soft center>{body}</Txt>
        <Txt v="small" soft center>{note}</Txt>
        <Button label="Close" tone="white" onPress={onClose} style={{ alignSelf: 'stretch', marginTop: 14 }} />
      </Animated.View>
    </Animated.View>
  );
}

function StickerSheet({ id, when, onClose }: { id: StickerId; when?: number; onClose: () => void }) {
  const { unit } = useTheme();
  const s = stickers.find((x) => x.id === id)!;
  return <Sheet art={<StickerArt id={id} size={170 * unit} locked={!when} />} title={s.name} body={s.how} note={when ? `Earned ${new Date(when).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}` : 'Not earned yet'} onClose={onClose} />;
}

function SouvenirSheet({ stop, miles, units, onClose }: { stop: Stop; miles: number; units: 'mi' | 'km'; onClose: () => void }) {
  const { unit } = useTheme();
  const got = stop.at <= miles;
  return got ? (
    <Sheet art={<Souvenir id={stop.id} size={150 * unit} />} title={stop.gift} body={stop.story} note={stop.name} onClose={onClose} />
  ) : (
    <Sheet art={<Waiting size={120 * unit} />} title={stop.name} body="There’s something waiting for you here, and a story to go with it." note={`${formatMiles(stop.at - miles, units)} to go`} onClose={onClose} />
  );
}

const Waiting = ({ size }: { size: number }) => {
  const { ui } = useTheme();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 2.5, borderStyle: 'dashed', borderColor: ui.faint, alignItems: 'center', justifyContent: 'center' }}>
      <Txt v="title" px={size * 0.42} soft style={{ top: size * 0.03 }}>?</Txt>
    </View>
  );
};

/** One thing from every town your miles have taken you to, on shelves in the garage. */
function Shelves({ miles, units, width, onOpen }: { miles: number; units: 'mi' | 'km'; width: number; onOpen: (s: Stop) => void }) {
  const { ui, tablet } = useTheme();
  const each = tablet ? 8 : 4;
  const cell = (width - 20) / each;
  const size = Math.min(72, cell * 0.8);
  // Empty shelves show only the next row, so a new garage looks like a start and not like a list of chores.
  const got = souvenirsAt(miles).length;
  const show = Math.min(route.length, Math.ceil((got + 1) / each) * each);
  return (
    <View style={{ backgroundColor: ui.card, borderRadius: 20, padding: 10, paddingBottom: 14, gap: 12 }}>
      {Array.from({ length: show / each }, (_, r) => (
        <View key={r}>
          <View style={{ flexDirection: 'row' }}>
            {route.slice(r * each, (r + 1) * each).map((s) => {
              const on = s.at <= miles;
              return (
                <Press key={s.id} onPress={() => onOpen(s)} accessibilityLabel={on ? `${s.gift}, from ${s.name}` : `${s.name}, at ${formatMiles(s.at, units)}`} style={{ width: cell, height: size + 10, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: on ? 0 : 7 }}>
                  {on ? <Souvenir id={s.id} size={size} /> : <Waiting size={size * 0.7} />}
                </Press>
              );
            })}
          </View>
          <View style={{ height: 9, borderRadius: 3, backgroundColor: '#B98149', borderBottomWidth: 3, borderColor: '#8A5C30' }} />
          <View style={{ flexDirection: 'row', paddingTop: 5 }}>
            {route.slice(r * each, (r + 1) * each).map((s) => <Txt key={s.id} v="tiny" px={Math.max(11.5, Math.min(13.5, cell / 7))} soft center numberOfLines={1} style={{ width: cell }}>{s.at <= miles ? townOf(s) : formatMiles(s.at, units)}</Txt>)}
          </View>
        </View>
      ))}
    </View>
  );
}
