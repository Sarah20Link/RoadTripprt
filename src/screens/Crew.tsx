import React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { plateFor, Vehicle } from '../art/Vehicle';
import { tripDay } from '../content/trip';
import { go } from '../nav';
import { useApp, type Player } from '../state/store';
import { sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { Icon } from '../ui/Icon';
import { Press } from '../ui/Press';
import { SignBoard } from '../ui/SignBoard';
import { TAB_H } from '../ui/TabBar';
import { Txt } from '../ui/Txt';

/** The crew is a parking lot: one bay per friend, one empty bay to add the next. */
export function Crew() {
  const insets = useSafeAreaInsets();
  const { full: width, height, unit, phase, tablet } = useTheme();
  const me = useApp((s) => s.me);
  const crew = useApp((s) => s.crew);
  const riding = useApp((s) => s.riding);
  const driverId = useApp((s) => s.driverId);
  const trip = useApp((s) => s.trip);
  const toggle = useApp((s) => s.toggleRiding);
  const night = phase === 'night' || phase === 'dusk';
  const tar = night ? '#262D31' : '#4C5458';
  const paint = night ? '#C6CDCB' : '#F7F5EC';
  const people: (Player | null)[] = [me, ...crew, null];
  const across = tablet ? Math.min(5, Math.max(3, Math.round(width / (215 * unit)))) : 2;
  const col = width / across;
  const bayH = 212 * unit;
  const rows = Math.max(Math.ceil(people.length / across), tablet ? Math.ceil((height - 180) / bayH) : 3);

  return (
    <View style={{ flex: 1, backgroundColor: tar }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: TAB_H + insets.bottom + 24 }}>
        <View style={{ paddingTop: insets.top + 18, paddingHorizontal: 18, paddingBottom: 18, gap: 4 }}>
          <Txt v="hero" px={38 * unit} c={paint} accessibilityRole="header">Your crew</Txt>
          <Txt v="body" c={night ? '#A9B4B1' : '#DCE0DC'}>Tick who’s in the car today. Tap a ride to change it.</Txt>
          <Press onPress={() => go('Trip')} accessibilityLabel={trip ? `Trip to ${trip.to}, day ${tripDay(trip.startedAt)}. See the scoreboard` : 'Start a trip'} style={{ marginTop: 12, maxWidth: 560 }}>
            <SignBoard color={sign.brown} edge={sign.brownDeep} inner={{ padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Icon name="flag" size={34} color="#FFEFD2" />
              <View style={{ flex: 1 }}>
                <Txt v="heading" size={20} c="#FFF" numberOfLines={1}>{trip ? `Trip to ${trip.to}` : 'Going somewhere?'}</Txt>
                <Txt v="small" c="#EBD9BF">{trip ? `Day ${tripDay(trip.startedAt)}. See who’s in front` : 'Start a trip and keep one score all the way there'}</Txt>
              </View>
              <Icon name="next" size={22} color="#FFEFD2" />
            </SignBoard>
          </Press>
        </View>
        <View style={{ height: rows * bayH + 10 }}>
          <Svg width={width} height={rows * bayH + 10} style={{ position: 'absolute' }}>
            <Path
              d={`${Array.from({ length: across - 1 }, (_, i) => `M${col * (i + 1)} 0 V${rows * bayH}`).join(' ')} ${Array.from({ length: rows + 1 }, (_, r) => `M10 ${r * bayH + 3} H${width - 10}`).join(' ')}`}
              stroke={paint}
              strokeWidth={6}
              opacity={0.92}
            />
            <Path d={`M${col * 0.3} ${bayH * 1.4} q20 -12 44 0 t38 6 q-20 16 -50 8 t-32 -14 Z`} fill="#000" opacity={0.12} />
          </Svg>
          {people.map((p, i) => {
            const pos = { position: 'absolute' as const, left: (i % across) * col, top: Math.floor(i / across) * bayH, width: col, height: bayH };
            if (!p)
              return (
                <Press key="new" onPress={() => go('EditRide', { id: 'new' })} accessibilityLabel="Add a friend" style={{ ...pos, alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                  <View style={{ width: 74, height: 74, borderRadius: 37, borderWidth: 6, borderColor: sign.yellow, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="plus" size={42} color={sign.yellow} stroke={3.6} />
                  </View>
                  <Txt v="heading" size={19} c={sign.yellow}>Add a friend</Txt>
                </Press>
              );
            const on = p.id === 'me' || riding.includes(p.id);
            return (
              <View key={p.id} style={pos}>
                <Press onPress={() => go('EditRide', { id: p.id })} accessibilityLabel={`${p.name}. Change ride`} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 14 }}>
                  <View style={{ opacity: on ? 1 : 0.55 }}>
                    <Vehicle ride={p.ride} paint={p.paint} top={p.top} size={132 * unit} plate={plateFor(p.name)} mood={on ? 'idle' : 'sleepy'} alive={on} />
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: col - 24 }}>
                    {driverId === p.id && <Icon name="wheel" size={20} color={paint} />}
                    <Txt v="heading" size={22} c={paint} numberOfLines={1} style={{ opacity: on ? 1 : 0.7 }}>{p.name}</Txt>
                  </View>
                </Press>
                {p.id !== 'me' && (
                  <Press onPress={() => toggle(p.id)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={`${p.name} is in the car`} hitSlop={6} style={{ position: 'absolute', top: 14, right: 14, width: 40, height: 40, borderRadius: 10, borderWidth: 3, borderColor: on ? sign.greenLit : paint, backgroundColor: on ? sign.greenLit : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                    {on && <Icon name="check" size={26} color="#FFF" stroke={4} />}
                  </Press>
                )}
                {p.id === 'me' && (
                  <View style={{ position: 'absolute', top: 16, left: 16 }}>
                    <Txt v="label" size={16} c={sign.yellow}>You</Txt>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
