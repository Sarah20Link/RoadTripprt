import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, FadeInDown, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { Backdrop } from '../art/Backdrop';
import { plateFor, Vehicle } from '../art/Vehicle';
import { back, type Routes } from '../nav';
import { ads, purchases, type Offer } from '../services';
import { play } from '../services/feel';
import { fuelLeft, TANK, useApp } from '../state/store';
import { sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { scenePalette } from '../theme/time';
import { Button, RoundButton } from '../ui/Button';
import { FuelGauge } from '../ui/FuelGauge';
import { HeroPage } from '../ui/HeroPage';
import { Icon } from '../ui/Icon';
import { Press } from '../ui/Press';
import { Txt } from '../ui/Txt';
import { Segment } from './Settings';

type Paid = Offer['plan'];
const pitch: Record<Paid, { name: string; lines: string[] }> = {
  unlimited: { name: 'Unlimited', lines: ['As many rounds as you like', 'No ads', 'Covers everyone in your car and your shared games'] },
  noads: { name: 'No ads', lines: ['No ads, ever', `Still ${TANK} rounds a day`] },
};

/** The paywall is a toll plaza: two lanes, one barrier, prices on the board. */
export function Toll({ route }: NativeStackScreenProps<Routes, 'Toll'>) {
  const insets = useSafeAreaInsets();
  const { ui, unit, phase, split, device } = useTheme();
  const plan = useApp((s) => s.plan);
  const me = useApp((s) => s.me);
  const left = useApp(fuelLeft);
  const empty = !!route.params?.outOfFuel && left <= 0;
  const [offers, setOffers] = useState<Offer[]>([]);
  const [pick, setPick] = useState<Paid>('unlimited');
  const [period, setPeriod] = useState<Offer['period']>('year');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  useEffect(() => {
    void purchases.offers().then(setOffers);
  }, []);

  const offer = (p: Paid) => offers.find((o) => o.plan === p && o.period === period);
  const chosen = offer(pick);
  const owned = plan === 'unlimited' || (plan === 'noads' && pick === 'noads');

  const buy = async () => {
    if (!chosen || busy) return;
    setBusy(true);
    await purchases.buy(chosen);
    setBusy(false);
    play('win');
  };
  const watch = async () => {
    if (await ads.rewarded('extra_round')) {
      useApp.getState().addFuel();
      play('honk');
      back();
    }
  };

  const heroH = insets.top + 264 * unit;
  return (
    <HeroPage
      heroH={heroH}
      hero={(w, h) => {
        const k = split ? w / 390 : unit;
        const below = split ? h * 0.2 : 0;
        return (
          <>
            <Backdrop biome="plains" phase={phase} width={w} height={h - below - 40 * k} />
            <Plaza width={w} height={h - below} k={k} pick={pick} open={owned} onPick={setPick} />
            {split && <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: below + 1, backgroundColor: scenePalette('plains', phase).road }} />}
            <View style={{ position: 'absolute', bottom: below * 0.6 + 2, left: w / 2 + ((pick === 'noads' ? 102 : 288) - 195 - (split ? 65 : 50)) * k }}>
              <Vehicle ride={me.ride} paint={me.paint} top={me.top} size={(split ? 130 : 100) * k} plate={plateFor(me.name)} mood={owned ? 'happy' : empty ? 'sad' : 'idle'} alive />
            </View>
          </>
        );
      }}
      over={<View style={{ position: 'absolute', top: insets.top + 8, left: 16 }}><RoundButton icon="close" label="Close" onPress={back} /></View>}
    >

        <View style={{ padding: 16, gap: 16 }}>
          {empty && (
            <Animated.View entering={FadeInDown.duration(300)} style={{ backgroundColor: ui.card, borderRadius: 20, padding: 14, gap: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <View style={{ backgroundColor: '#FFF', borderRadius: 14, padding: 7, paddingBottom: 3 }}><FuelGauge left={0} size={72} /></View>
                <View style={{ flex: 1 }}>
                  <Txt v="heading" size={21}>Your tank is empty</Txt>
                  <Txt v="small" soft>It fills up again at midnight. The daily detour and everything out the window never use fuel.</Txt>
                </View>
              </View>
              <Button small tone="green" icon="play" label="Watch an ad for one more round" onPress={watch} />
            </Animated.View>
          )}

          <Txt v="title" size={27} accessibilityRole="header">{plan === 'unlimited' ? 'You have the open road' : empty ? 'Or drive straight through' : 'Pick your lane'}</Txt>

          {plan !== 'unlimited' && (
            <>
              <Segment value={period} options={[['month', 'Monthly'], ['year', 'Yearly, half price']]} onPick={setPeriod} />
              {(['unlimited', 'noads'] as const).map((p) => {
                const on = pick === p;
                const o = offer(p);
                return (
                  <Press key={p} onPress={() => setPick(p)} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${pitch[p].name}, ${o?.price ?? ''} a ${period}`} scaleTo={0.985} style={{ backgroundColor: ui.card, borderRadius: 20, padding: 16, borderWidth: 3, borderColor: on ? (ui.dark ? '#3FC48D' : sign.green) : 'transparent', gap: 9 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
                      <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 3, borderColor: on ? sign.greenLit : ui.faint, backgroundColor: on ? sign.greenLit : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{on && <Icon name="check" size={17} color="#FFF" stroke={4} />}</View>
                      <Txt v="heading" size={22} style={{ flex: 1, top: 2 }}>{plan === p ? `${pitch[p].name}, yours` : pitch[p].name}</Txt>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Txt v="heading" size={22}>{o?.price ?? ' '}</Txt>
                        <Txt v="small" soft>{period === 'year' ? `${o?.perMonth ?? ''} a month` : 'a month'}</Txt>
                      </View>
                    </View>
                    <View style={{ gap: 4, paddingLeft: 38 }}>
                      {pitch[p].lines.map((l) => <Txt key={l} v="body" size={16} soft>{l}</Txt>)}
                    </View>
                  </Press>
                );
              })}
              <Button label={owned ? 'You already have this' : busy ? 'One moment' : `Get ${pitch[pick].name.toLowerCase()} for ${chosen?.price ?? ''}`} note={owned ? undefined : `Renews every ${period}. Cancel any time`} disabled={owned || busy || !chosen} onPress={buy} />
            </>
          )}
          {plan === 'unlimited' && (
            <>
              <Txt v="body" soft>Unlimited rounds and no ads, for you and everyone who plays with you.</Txt>
              <Button label="Back to the road" sound="honk" onPress={back} />
            </>
          )}
          <Press onPress={async () => { const p = await purchases.restore(); setNote(p === 'free' ? `Nothing to restore on this ${device}` : 'Your pass is on'); }} style={{ height: 36, alignItems: 'center', justifyContent: 'center' }}>
            <Txt v="label" size={16} soft>{note || 'Restore purchases'}</Txt>
          </Press>
          <Txt v="small" soft center>Preview: these prices are placeholders and nothing is charged.</Txt>
        </View>
    </HeroPage>
  );
}

/** Two lanes under one canopy. The barrier in your lane lifts when you have the pass. */
function Plaza({ width, height, k, pick, open, onPick }: { width: number; height: number; k: number; pick: Paid; open: boolean; onPick: (p: Paid) => void }) {
  const { phase } = useTheme();
  const p = scenePalette('plains', phase);
  const road = height - 84 * k;
  // The plaza is drawn 390 wide in the middle. The canopy and the road run on to both edges.
  const x0 = (width - 390 * k) / 2;
  const lanes: { id: Paid; x: number; color: string; edge: string; label: string }[] = [
    { id: 'noads', x: 102 * k, color: sign.blue, edge: sign.blueDeep, label: 'No ads' },
    { id: 'unlimited', x: 288 * k, color: sign.green, edge: sign.greenDeep, label: 'Unlimited' },
  ];
  const top = height - 206 * k;
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
      <Svg width={width} height={height} viewBox={`${-x0} 0 ${width} ${height}`} style={{ position: 'absolute' }}>
        <Path d={`M${-x0} ${road} H${width} V${height} H${-x0} Z`} fill={p.road} />
        <Path d={`M${-x0} ${road} H${width} V${road + 5} H${-x0} Z`} fill="#000" opacity={0.18} />
        {(x0 > 60 * k ? [-161, 8, 177, 346, 515] : [8, 177, 346]).map((x) => (
          <React.Fragment key={x}>
            <Rect x={x * k} y={top + 40 * k} width={36 * k} height={road - top - 30 * k} fill="#F7F3E6" />
            <Rect x={(x + 26) * k} y={top + 40 * k} width={10 * k} height={road - top - 30 * k} fill="#D8D1BC" />
            <Rect x={(x + 5) * k} y={top + 58 * k} width={20 * k} height={26 * k} rx={3} fill={phase === 'night' || phase === 'dusk' ? '#FFE07F' : '#9BD6EE'} />
            <Path d={`M${(x - 6) * k} ${road + 44 * k} h${48 * k} v${-16 * k} q0 ${-8 * k} ${-8 * k} ${-8 * k} h${-32 * k} q${-8 * k} 0 ${-8 * k} ${8 * k} Z`} fill="#FFC91F" />
            <Path d={`M${(x + 2) * k} ${road + 44 * k} l${10 * k} ${-24 * k} h${8 * k} l${-10 * k} ${24 * k} Z M${(x + 20) * k} ${road + 44 * k} l${10 * k} ${-24 * k} h${6 * k} l${-8 * k} ${24 * k} Z`} fill="#1A1F1D" />
          </React.Fragment>
        ))}
        <Rect x={-x0} y={top + 30 * k} width={width} height={12 * k} fill="#000" opacity={0.2} />
        <Rect x={-x0 - 4} y={top - 14 * k} width={width + 8} height={50 * k} fill="#D8352A" />
        <Rect x={-x0 - 4} y={top - 14 * k} width={width + 8} height={7 * k} fill="#FF7A5E" />
        <Rect x={-x0 - 4} y={top + 30 * k} width={width + 8} height={6 * k} fill="#9C1F17" />
      </Svg>
      {lanes.map((l) => <Arm key={l.id} x={x0 + l.x - 72 * k} y={road + 8 * k} length={138 * k} up={open && pick === l.id} />)}
      {lanes.map((l) => (
        <React.Fragment key={l.id}>
          <Press onPress={() => onPick(l.id)} accessibilityLabel={`${l.label} lane`} style={{ position: 'absolute', left: x0 + l.x - 64 * k, top: top - 6 * k, width: 128 * k, height: 48 * k, borderRadius: 10, backgroundColor: l.edge, paddingBottom: 4 }}>
            <View style={{ flex: 1, backgroundColor: l.color, borderRadius: 10, borderWidth: 2.5, borderColor: '#FFF', alignItems: 'center', justifyContent: 'center' }}>
              <Txt v="heading" px={19 * k} c="#FFF" style={{ top: 1 }}>{l.label}</Txt>
            </View>
          </Press>
          <View style={{ position: 'absolute', left: x0 + l.x - 10 * k, top: top + 50 * k, width: 20 * k, height: 20 * k, borderRadius: 10 * k, backgroundColor: pick === l.id ? '#3BE08A' : '#D8352A', borderWidth: 3, borderColor: '#2A3230' }} />
        </React.Fragment>
      ))}
    </View>
  );
}

function Arm({ x, y, length, up }: { x: number; y: number; length: number; up: boolean }) {
  const lift = useAnimatedStyle(() => ({ transform: [{ rotate: withTiming(up ? '-78deg' : '0deg', { duration: 700, easing: Easing.bezier(0.22, 1, 0.36, 1) }) }] }), [up]);
  const s = length / 8;
  return (
    <Animated.View style={[{ position: 'absolute', left: x, top: y - 6, width: length, height: 11, borderRadius: 5, overflow: 'hidden', flexDirection: 'row', transformOrigin: 'left' }, lift]}>
      {Array.from({ length: 8 }, (_, i) => <View key={i} style={{ width: s, height: 11, backgroundColor: i % 2 ? '#FFF' : '#D8352A' }} />)}
    </Animated.View>
  );
}
