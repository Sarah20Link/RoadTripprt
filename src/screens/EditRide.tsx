import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { TextInput, View } from 'react-native';
import Animated, { Easing, SlideInLeft } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Ellipse, G, Path, Rect } from 'react-native-svg';
import { isTopper, Topper, toppers, type TopperId } from '../art/Topper';
import { headOf, plateFor, rides, Vehicle, type RideId } from '../art/Vehicle';
import { back, type Routes } from '../nav';
import { useApp } from '../state/store';
import { honkAndTalk, quiet } from '../services/feel';
import { voices } from '../content/voices';
import { paints, type PaintId } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { face } from '../theme/type';
import { Bubble } from '../ui/Bubble';
import { Button, RoundButton } from '../ui/Button';
import { HeroPage } from '../ui/HeroPage';
import { Icon } from '../ui/Icon';
import { Press } from '../ui/Press';
import { Txt } from '../ui/Txt';
import { Leave } from './round/Leave';

const pickOne = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

export function EditRide({ route }: NativeStackScreenProps<Routes, 'EditRide'>) {
  const { id } = route.params;
  const s = useApp.getState();
  const old = id === 'me' ? s.me : s.crew.find((c) => c.id === id);
  const isNew = !old;
  const taken = new Set([s.me, ...s.crew].map((p) => p.ride));
  const [name, setName] = useState(old?.name ?? '');
  const [ride, setRide] = useState<RideId>(old?.ride ?? pickOne(rides.filter((r) => !taken.has(r.id)).length ? rides.filter((r) => !taken.has(r.id)) : rides).id);
  const [paint, setPaint] = useState<PaintId>(old?.paint ?? pickOne(paints).id);
  const [top, setTop] = useState<TopperId | undefined>(isTopper(old?.top) ? old.top : undefined);
  const [kid, setKid] = useState(!!old?.kid);
  const [removing, setRemoving] = useState(false);

  const save = () => {
    const clean = name.trim().slice(0, 14);
    if (!clean) return;
    if (id === 'me') s.setMe({ name: clean, ride, paint, top, kid });
    else if (old) s.updateCrew(id, { name: clean, ride, paint, top, kid });
    else s.addCrew({ name: clean, ride, paint, top, kid });
    back();
  };

  return (
    <View style={{ flex: 1 }}>
      <PaintShop
        name={name}
        ride={ride}
        paint={paint}
        top={top}
        onTop={setTop}
        kid={kid}
        onKid={setKid}
        onName={setName}
        onRide={setRide}
        onPaint={setPaint}
        title={id === 'me' ? 'Your ride' : isNew ? 'New friend' : 'Change ride'}
        turnLabel={id === 'me' ? 'Questions on your turn' : 'Questions on their turn'}
        nameLabel={isNew && id !== 'me' ? 'What’s their name?' : 'Name'}
        footer={<Button label={isNew ? 'Add to crew' : 'Save'} disabled={!name.trim()} onPress={save} sound={ride} />}
        onBack={back}
        right={!isNew && id !== 'me' ? <RoundButton icon="trash" label={`Remove ${name}`} onPress={() => setRemoving(true)} /> : undefined}
      />
      {removing && <Leave title={`Remove ${old?.name}?`} body="Their plates and letters stay on your trip, without a name." leave="Remove" onStay={() => setRemoving(false)} onLeave={() => { s.removeCrew(id); back(); }} />}
    </View>
  );
}

type ShopProps = {
  name: string;
  ride: RideId;
  paint: PaintId;
  onName: (s: string) => void;
  onRide: (r: RideId) => void;
  onPaint: (p: PaintId) => void;
  top?: TopperId;
  /** Leave out to hide the roof shelf, for people who have not earned anything yet. */
  onTop?: (t: TopperId | undefined) => void;
  kid?: boolean;
  onKid?: (on: boolean) => void;
  title: string;
  nameLabel: string;
  turnLabel?: string;
  footer: React.ReactNode;
  onBack?: () => void;
  right?: React.ReactNode;
};

/** The paint shop: roller door behind, car on the turntable, name straight onto the plate. */
export function PaintShop({ name, ride, paint, top, onTop, kid, onKid, onName, onRide, onPaint, title, nameLabel, turnLabel, footer, onBack, right }: ShopProps) {
  const insets = useSafeAreaInsets();
  const { ui, unit, page, tablet, text } = useTheme();
  const heroH = insets.top + 296 * unit;
  useEffect(() => quiet, []);
  const cell = (page - 32 - 24) / 4;
  return (
    <HeroPage
      heroH={heroH}
      footer={footer}
      hero={(w, h) => {
        const shop = shopSize(w, h, unit);
        return (
          <>
            <ShopWall width={w} height={h} unit={shop.unit} floor={shop.floor} dark={ui.dark} />
            <Animated.View key={ride} entering={SlideInLeft.duration(420).easing(Easing.bezier(0.22, 1, 0.36, 1))} style={{ position: 'absolute', bottom: shop.car, alignSelf: 'center' }}>
              <Vehicle ride={ride} paint={paint} top={top} size={210 * shop.unit} plate={plateFor(name)} alive />
            </Animated.View>
            {/* Not over whatever is on the roof, because that is what you are here to look at. */}
            {!top && <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: shop.car + Math.min(0.89, headOf(ride)) * 210 * shop.unit, alignItems: 'center' }}><Bubble text={voices[ride].pick} px={16 * Math.max(1, shop.unit * 0.94)} style={{ maxWidth: 300 * shop.unit }} /></View>}
          </>
        );
      }}
      over={
        <View style={{ position: 'absolute', top: insets.top + 8, left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          {onBack && <RoundButton icon="back" label="Back" onPress={onBack} />}
          <Txt v="title" size={26} c="#FFF" style={{ flex: 1, top: 2 }} accessibilityRole="header">{title}</Txt>
          {right}
        </View>
      }
    >
        <View style={{ padding: 16, gap: 20 }}>
          <View style={{ gap: 8 }}>
            <Txt v="heading" size={18}>{nameLabel}</Txt>
            <TextInput
              value={name}
              onChangeText={onName}
              maxLength={14}
              placeholder="First name"
              placeholderTextColor={ui.faint}
              autoCapitalize="words"
              autoCorrect={false}
              accessibilityLabel={nameLabel}
              style={{ height: 58 * text, borderRadius: 14, backgroundColor: ui.card, borderWidth: 2, borderColor: ui.line, paddingHorizontal: 16, paddingTop: 4, fontSize: 22 * text, fontFamily: face.extra, color: ui.ink }}
            />
          </View>
          <View style={{ gap: 8 }}>
            <Txt v="heading" size={18}>Paint</Txt>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              {paints.map((p) => (
                <Press key={p.id} sound="tick" onPress={() => onPaint(p.id)} accessibilityRole="radio" accessibilityState={{ checked: paint === p.id }} accessibilityLabel={p.name} hitSlop={3} style={{ width: tablet ? (page - 32 - 77) / 8 : 39 * unit, height: 44 * Math.min(unit, 1.25), borderRadius: 11, backgroundColor: p.dark, paddingBottom: 5 }}>
                  <View style={{ flex: 1, borderRadius: 11, backgroundColor: p.base, alignItems: 'center', justifyContent: 'center' }}>
                    {paint === p.id && <Icon name="check" size={24} color={p.id === 'cream' || p.id === 'yellow' ? '#1A1F1D' : '#FFF'} stroke={4} />}
                  </View>
                </Press>
              ))}
            </View>
          </View>
          <View style={{ gap: 8 }}>
            <Txt v="heading" size={18}>Ride</Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {rides.map((r) => (
                <Press key={r.id} sound={null} onPress={() => { onRide(r.id); honkAndTalk(r.id, voices[r.id].pick); }} accessibilityRole="radio" accessibilityState={{ checked: ride === r.id }} accessibilityLabel={r.name} style={{ width: cell, alignItems: 'center', borderRadius: 16, paddingTop: 5, paddingBottom: 7, backgroundColor: ui.card, borderWidth: 3, borderColor: ride === r.id ? ui.ink : 'transparent' }}>
                  <Vehicle ride={r.id} paint={paint} size={64 * unit} plate=" " shadow={false} />
                  <Txt v="tiny" size={12.5} soft numberOfLines={1}>{r.name}</Txt>
                </Press>
              ))}
            </View>
          </View>
          {onTop && <Roof ride={ride} paint={paint} top={top} cell={cell} onTop={onTop} />}
          {onKid && (
            <View style={{ gap: 8 }}>
              <Txt v="heading" size={18}>{turnLabel}</Txt>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {[{ on: false, title: 'Everyone’s', line: 'The usual mix' }, { on: true, title: 'Little kids', line: 'Easier, about 4 to 8' }].map((o) => (
                  <Press key={o.title} sound="tick" onPress={() => onKid(o.on)} accessibilityRole="radio" accessibilityState={{ checked: !!kid === o.on }} accessibilityLabel={`${o.title}. ${o.line}`} style={{ flex: 1, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: ui.card, borderWidth: 3, borderColor: !!kid === o.on ? ui.ink : 'transparent' }}>
                    <Txt v="label" size={17}>{o.title}</Txt>
                    <Txt v="small" soft>{o.line}</Txt>
                  </Press>
                ))}
              </View>
            </View>
          )}
        </View>
    </HeroPage>
  );
}

/** What goes on the roof. Everything is earned with bumper stickers. */
function Roof({ ride, paint, top, cell, onTop }: { ride: RideId; paint: PaintId; top?: TopperId; cell: number; onTop: (t: TopperId | undefined) => void }) {
  const { ui, unit } = useTheme();
  const won = useApp((s) => Object.keys(s.stickers).length);
  const next = toppers.find((t) => t.need > won);
  return (
    <View style={{ gap: 8 }}>
      <Txt v="heading" size={18}>On the roof</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {[undefined, ...toppers].map((t) => {
          const on = top === t?.id;
          const locked = !!t && t.need > won;
          return (
            <Press key={t?.id ?? 'none'} sound="tick" disabled={locked} onPress={() => onTop(t?.id)} accessibilityRole="radio" accessibilityState={{ checked: on, disabled: locked }} accessibilityLabel={t ? (locked ? `${t.name}. Needs ${t.need} stickers` : t.name) : 'Nothing'} style={{ width: cell, alignItems: 'center', borderRadius: 16, paddingTop: 7, paddingBottom: 7, backgroundColor: ui.card, borderWidth: 3, borderColor: on ? ui.ink : 'transparent', gap: 3 }}>
              {t ? (
                <Svg width={62 * unit} height={42 * unit} viewBox="-31 -32 62 42" opacity={locked ? 0.28 : 1}><G transform="translate(0 6)"><Topper id={t.id} x={0} y={0} /></G></Svg>
              ) : (
                <View style={{ height: 42 * unit, justifyContent: 'center' }}><Vehicle ride={ride} paint={paint} size={44 * unit} plate=" " shadow={false} /></View>
              )}
              {locked ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}><Icon name="lock" size={13} color={ui.faint} stroke={3} /><Txt v="tiny" size={12.5} soft>{t.need}</Txt></View>
              ) : (
                <Txt v="tiny" size={12.5} soft numberOfLines={1}>{t?.name ?? 'Nothing'}</Txt>
              )}
            </Press>
          );
        })}
      </View>
      {next && <Txt v="small" soft>{`${next.need - won} more bumper ${next.need - won === 1 ? 'sticker' : 'stickers'} until the ${next.name.toLowerCase()}.`}</Txt>}
    </View>
  );
}

/** Where the turntable stands. A tall shop, on a sideways tablet, has it higher up and bigger. */
export const shopSize = (w: number, h: number, unit: number) => {
  const tall = h > w;
  const u = tall ? Math.min(w / 385, 1.7) : unit;
  const floor = tall ? h * 0.24 : 0;
  return { unit: u, floor, car: floor + 14 * u };
};

export function ShopWall({ width, height, unit: k, floor: below = 0, dark }: { width: number; height: number; unit: number; floor?: number; dark: boolean }) {
  const wall = dark ? '#1F4A4A' : '#1E8583';
  const shade = dark ? '#18393A' : '#176D6B';
  const floor = dark ? '#3A4144' : '#8D979A';
  const f = height - below - 74 * k;
  const mid = width / 2;
  // Everything is placed from the middle, so a wider shop just has more wall on both sides.
  const x = (n: number) => mid + (n - 195) * k;
  const doorH = Math.max(178, Math.min(250, (f / k) * 0.62));
  const slats = Math.floor(doorH / 25);
  const spare = mid / k - 195;
  // Lamps hang from a rail that runs under the title.
  const lamps = f / k > 330;
  const rail = Math.min(f - (doorH + 92) * k, 96);
  return (
    <Svg width={width} height={height}>
      <Rect width={width} height={height} fill={wall} />
      <Path d={`M0 ${f - 92 * k} H${width}`} stroke="#FFF" strokeWidth={5} opacity={0.75} />
      <Rect x={x(62)} y={f - doorH * k} width={266 * k} height={doorH * k} fill={shade} />
      <Path d={Array.from({ length: slats }, (_, i) => `M${x(68)} ${f - (doorH - 6 - i * 25) * k} H${x(322)}`).join('')} stroke={wall} strokeWidth={3} />
      {/* tools on the wall */}
      <Path d={`M${x(26)} ${f - 160 * k} v${46 * k}`} stroke="#E9EEF0" strokeWidth={7} strokeLinecap="round" />
      <Path d={`M${x(19)} ${f - 170 * k} q0 ${12 * k} ${7 * k} ${12 * k} q${7 * k} 0 ${7 * k} ${-12 * k}`} stroke="#E9EEF0" strokeWidth={6} fill="none" strokeLinecap="round" />
      <Path d={`M${x(360)} ${f - 168 * k} v${22 * k}`} stroke="#E9EEF0" strokeWidth={4} />
      <Rect x={x(353)} y={f - 148 * k} width={14 * k} height={34 * k} rx={5} fill="#D8352A" />
      {lamps && <Rect y={rail - 8} width={width} height={8} fill={dark ? '#102A2A' : '#125553'} />}
      {lamps && [110, 280].map((at) => (
        <React.Fragment key={at}>
          <Path d={`M${x(at) - 18 * k} ${f - (doorH + 44) * k} L${x(at) - 62 * k} ${f} H${x(at) + 62 * k} L${x(at) + 18 * k} ${f - (doorH + 44) * k} Z`} fill="#FFE9A8" opacity={dark ? 0.09 : 0.13} />
          <Path d={`M${x(at)} ${rail} V${f - (doorH + 62) * k}`} stroke="#12302F" strokeWidth={4} />
          <Path d={`M${x(at) - 24 * k} ${f - (doorH + 42) * k} q0 ${-24 * k} ${24 * k} ${-24 * k} t${24 * k} ${24 * k} Z`} fill="#FFC91F" />
          <Path d={`M${x(at) - 24 * k} ${f - (doorH + 42) * k} h${48 * k} v${4 * k} h${-48 * k} Z`} fill="#D99A00" />
        </React.Fragment>
      ))}
      <Rect y={f} width={width} height={height - f} fill={floor} />
      <Rect y={f} width={width} height={6} fill="#000" opacity={0.16} />
      {spare > 60 && (
        <>
          {/* paint on a shelf, tires on the floor */}
          <Rect x={x(-70)} y={f - 112 * k} width={72 * k} height={6 * k} rx={2} fill="#C98B4E" />
          {['#E8432E', '#FFC91F', '#2E6FDB'].map((c, i) => (
            <React.Fragment key={c}>
              <Rect x={x(-66 + i * 22)} y={f - 136 * k} width={19 * k} height={24 * k} rx={2.500} fill="#E9EEF0" />
              <Rect x={x(-66 + i * 22)} y={f - 130 * k} width={19 * k} height={12 * k} fill={c} />
            </React.Fragment>
          ))}
          {[0, 1, 2].map((i) => (
            <React.Fragment key={i}>
              <Rect x={x(392 + (i % 2) * 4)} y={f + (6 - i * 19) * k} width={62 * k} height={19 * k} rx={8 * k} fill="#23292C" />
              <Rect x={x(404 + (i % 2) * 4)} y={f + (13.500 - i * 19) * k} width={38 * k} height={3.500 * k} rx={1.500 * k} fill="#4A5357" />
            </React.Fragment>
          ))}
        </>
      )}
      <Ellipse cx={mid} cy={f + 44 * k} rx={150 * k} ry={24 * k} fill="#000" opacity={0.14} />
      <Ellipse cx={mid} cy={f + 39 * k} rx={150 * k} ry={24 * k} fill={dark ? '#4C5558' : '#B4BDBF'} />
      <Ellipse cx={mid} cy={f + 39 * k} rx={136 * k} ry={20 * k} fill="none" stroke="#FFC91F" strokeWidth={3} strokeDasharray="14 9" />
    </Svg>
  );
}
