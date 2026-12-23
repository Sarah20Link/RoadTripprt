import React, { useMemo, useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { MAP_H, MAP_W, regions, type Region } from '../content/regions.data';
import { back } from '../nav';
import { play } from '../services/feel';
import { byId, everyone, useApp } from '../state/store';
import { paintById, sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { face } from '../theme/type';
import { RoundButton } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Press } from '../ui/Press';
import { Txt } from '../ui/Txt';
import { Vehicle } from '../art/Vehicle';

const tones = [
  ['#1B5EB4', '#DCEBFA'], ['#A8322A', '#FBE6DF'], ['#1F7A4D', '#E0F2E4'], ['#6A3F9C', '#EDE4F7'], ['#B5610B', '#FFF0D8'], ['#146E72', '#DDF2F2'],
];

/** A shared map of the trip: every plate someone spots colors in its state or province. */
export function Plates() {
  const insets = useSafeAreaInsets();
  const { ui, full, height, width: column, unit, split, tablet } = useTheme();
  const plates = useApp((s) => s.plates);
  const me = useApp((s) => s.me);
  const crew = useApp((s) => s.crew);
  const riding = useApp((s) => s.riding);
  const spotters = everyone({ me, crew }).filter((p) => p.id === 'me' || riding.includes(p.id));
  const [who, setWho] = useState('me');
  const [find, setFind] = useState('');
  const sea = ui.dark ? '#12333B' : '#BFE4EC';
  const land = ui.dark ? '#2F4E50' : '#FFFFFF';
  const us = regions.filter((r) => r.country === 'US');
  const ca = regions.filter((r) => r.country === 'CA');
  const got = (list: Region[]) => list.filter((r) => plates[r.code]).length;
  const q = find.trim().toLowerCase();
  const list = useMemo(() => regions.filter((r) => !q || r.name.toLowerCase().includes(q) || r.code.toLowerCase().startsWith(q)), [q]);

  const tap = (code: string) => {
    const on = !!plates[code];
    useApp.getState().markPlate(code, on ? null : who);
    play(on ? 'tap' : 'sticker');
  };
  const color = (code: string) => {
    const p = plates[code];
    return p ? paintById(byId({ me, crew }, p.by)?.paint ?? 'teal').base : land;
  };

  // Upright, the list scrolls away under the map. On a sideways tablet they sit next to each other.
  const pane = split ? Math.round(full * 0.56) : full;
  const listW = split ? full - pane : column;
  const mapW = Math.min(pane, tablet ? ((height - insets.top - (split ? 170 : height * 0.46)) * MAP_W) / MAP_H : pane);
  const across = Math.max(3, Math.floor((listW - 24) / 128));

  const map = (
    <View style={{ backgroundColor: sea, paddingTop: insets.top + (split ? 72 : 60), ...(split ? { flex: 1 } : {}) }}>
      <View style={{ width: Math.min(pane, column), alignSelf: 'center', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingHorizontal: 18 }}>
        <Txt v="hero" px={34 * unit} accessibilityRole="header">Plate hunt</Txt>
        <View style={{ alignItems: 'flex-end' }}>
          <Txt v="title" size={30}>{Object.keys(plates).length}<Txt v="heading" size={18} soft> of {regions.length}</Txt></Txt>
        </View>
      </View>
      {!Object.keys(plates).length && <Txt v="small" soft style={{ width: Math.min(pane, column), alignSelf: 'center', paddingHorizontal: 18 }}>Spot a license plate outside, then tap where it’s from.</Txt>}
      <Animated.View entering={FadeInUp.duration(320)} style={{ alignItems: 'center', ...(split ? { flex: 1, justifyContent: 'center' } : {}) }}>
        <Svg width={mapW} height={(mapW * MAP_H) / MAP_W} viewBox={`0 0 ${MAP_W} ${MAP_H}`}>
          {regions.map((r) => <Path key={`s${r.code}`} d={r.d} fill={ui.dark ? '#0A2229' : '#8FC3CE'} transform="translate(0 2.500)" />)}
          {regions.map((r) => (
            <Path key={r.code} d={r.d} fill={color(r.code)} stroke={ui.dark ? '#12333B' : '#9DC9D2'} strokeWidth={0.8} strokeLinejoin="round" onPress={() => tap(r.code)} />
          ))}
          <Defs><LinearGradient id="north" x1="0" y1="0" x2="0" y2="1"><Stop offset="0.12" stopColor={sea} /><Stop offset="1" stopColor={sea} stopOpacity={0} /></LinearGradient></Defs>
          <Rect x={0} y={0} width={MAP_W} height={42} fill="url(#north)" pointerEvents="none" />
        </Svg>
      </Animated.View>
    </View>
  );
  const tools = (
    <View style={{ width: listW, alignSelf: 'center', backgroundColor: ui.bg, paddingHorizontal: 16, paddingTop: split ? insets.top + 14 : 12, paddingBottom: 10, gap: 10 }}>
      {spotters.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {spotters.map((p) => {
            const n = Object.values(plates).filter((x) => x.by === p.id).length;
            const on = who === p.id;
            return (
              <Press key={p.id} onPress={() => setWho(p.id)} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${p.name} spotted ${n}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, height: 48, borderRadius: 14, paddingLeft: 5, paddingRight: 13, backgroundColor: ui.card, borderWidth: 3, borderColor: on ? paintById(p.paint).base : 'transparent' }}>
                <Vehicle ride={p.ride} paint={p.paint} top={p.top} size={38} plate=" " shadow={false} />
                <Txt v="label" size={15.5}>{p.name}</Txt>
                <Txt v="label" size={15.5} soft>{n}</Txt>
              </Press>
            );
          })}
        </ScrollView>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', height: 48, borderRadius: 14, backgroundColor: ui.card, paddingLeft: 14, gap: 8 }}>
        <Icon name="search" size={21} color={ui.faint} />
        <TextInput value={find} onChangeText={setFind} placeholder="Find a plate" placeholderTextColor={ui.faint} accessibilityLabel="Find a plate" autoCorrect={false} style={{ flex: 1, height: 48, fontSize: 17, fontFamily: face.semi, color: ui.ink, paddingTop: 3 }} />
        {!!find && <Press onPress={() => setFind('')} accessibilityLabel="Clear search" style={{ width: 44, height: 48, alignItems: 'center', justifyContent: 'center' }}><Icon name="close" size={19} color={ui.faint} /></Press>}
      </View>
    </View>
  );
  const plateList = (
    <View style={{ width: listW, alignSelf: 'center', paddingHorizontal: 16, gap: 18 }}>
      {([['United States', us], ['Canada', ca]] as const).map(([title, all]) => {
        const shown = all.filter((r) => list.includes(r));
        if (!shown.length) return null;
        return (
          <View key={title} style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Txt v="heading" size={19}>{title}</Txt>
              <Txt v="label" size={16} soft>{got(all)} of {all.length}</Txt>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {shown.map((r, i) => <Plate key={r.code} region={r} on={!!plates[r.code]} by={plates[r.code] ? byId({ me, crew }, plates[r.code].by)?.name : undefined} tone={tones[(r.code.charCodeAt(0) + r.code.charCodeAt(1) * 3 + i) % tones.length]} width={(listW - 32 - 8 * (across - 1)) / across} onPress={() => tap(r.code)} />)}
            </View>
          </View>
        );
      })}
      {!list.length && <Txt v="body" soft center style={{ paddingVertical: 30 }}>No plate matches “{find.trim()}”</Txt>}
    </View>
  );
  const home = <View style={{ position: 'absolute', top: insets.top + 8, left: 16 }}><RoundButton icon="back" label="Back" onPress={back} /></View>;

  if (split)
    return (
      <View style={{ flex: 1, flexDirection: 'row', backgroundColor: ui.bg }}>
        <View style={{ width: pane }}>{map}</View>
        <View style={{ flex: 1 }}>
          {tools}
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: 8, paddingBottom: insets.bottom + 24 }}>{plateList}</ScrollView>
        </View>
        {home}
      </View>
    );
  return (
    <View style={{ flex: 1, backgroundColor: ui.bg }}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" stickyHeaderIndices={[1]} contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        {map}
        <View style={{ backgroundColor: ui.bg }}>{tools}</View>
        {plateList}
      </ScrollView>
      {home}
    </View>
  );
}

const Plate = React.memo(function Plate({ region, on, by, tone: [ink, wash], width, onPress }: { region: Region; on: boolean; by?: string; tone: string[]; width: number; onPress: () => void }) {
  const { ui, tablet } = useTheme();
  const u = tablet ? width / 114 : 1;
  const long = region.name.length > 16;
  return (
    <Press sound={null} onPress={onPress} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={region.name} style={{ width, height: width * 0.56, borderRadius: 9, backgroundColor: on ? wash : ui.card, borderWidth: 2.5, borderColor: on ? ink : ui.line, alignItems: 'center', justifyContent: 'center' }}>
      <Txt v="tiny" px={(long ? 9 : 11) * u} c={on ? ink : ui.soft} numberOfLines={1} style={{ position: 'absolute', top: 5 }}>{region.name}</Txt>
      <Txt v="title" px={28 * u} c={on ? ink : ui.faint} style={{ letterSpacing: 2, top: 6 }}>{region.code}</Txt>
      {on && by && <Txt v="tiny" px={10.5 * u} c={ink} numberOfLines={1} style={{ position: 'absolute', bottom: 1.5 }}>{by}</Txt>}
      {on && (
        <View style={{ position: 'absolute', right: -5, top: -7, width: 24, height: 24, borderRadius: 12, backgroundColor: sign.greenLit, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="check" size={16} color="#FFF" stroke={4} />
        </View>
      )}
    </Press>
  );
});
