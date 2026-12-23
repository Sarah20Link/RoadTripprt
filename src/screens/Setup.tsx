import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Backdrop } from '../art/Backdrop';
import { GameSign } from '../art/GameSign';
import { plateFor, Vehicle } from '../art/Vehicle';
import { gameById, type PlayMode } from '../content/games';
import { topics as allTopics } from '../content/trivia';
import { back, go, type Routes } from '../nav';
import { startRound } from '../services/fuel';
import { everyone, fuelLeft, useApp } from '../state/store';
import { sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { scenePalette } from '../theme/time';
import { HeroPage } from '../ui/HeroPage';
import { Button, RoundButton } from '../ui/Button';
import { Icon, type IconName } from '../ui/Icon';
import { Press } from '../ui/Press';
import { Txt } from '../ui/Txt';

type How = 'solo' | 'one' | 'room';
const ease = Easing.bezier(0.22, 1, 0.36, 1);

export function Setup({ route }: NativeStackScreenProps<Routes, 'Setup'>) {
  const g = gameById(route.params.game);
  const insets = useSafeAreaInsets();
  const { ui, unit, page: width, phase, split, tablet, text, device } = useTheme();
  const me = useApp((s) => s.me);
  const crew = useApp((s) => s.crew);
  const riding = useApp((s) => s.riding);
  const driverId = useApp((s) => s.driverId);
  const toggleRiding = useApp((s) => s.toggleRiding);
  const setApp = useApp((s) => s.set);
  const left = useApp(fuelLeft);

  const people = everyone({ me, crew }).filter((p) => p.id === 'me' || riding.includes(p.id));
  const canSolo = g.modes.includes('solo');
  const canRoom = g.modes.includes('room');
  const [how, setHow] = useState<How>(route.params.how ?? (people.length > 1 ? 'one' : canSolo ? 'solo' : 'one'));
  const [style, setStyle] = useState<Extract<PlayMode, 'pass' | 'reader'>>('pass');
  const [topics, setTopics] = useState<string[]>([]);
  const hasTopics = g.id === 'trivia' || g.id === 'mix';
  const canRead = g.modes.includes('reader');
  const perPlayer = how === 'one' && style === 'pass' && g.id !== 'rather';
  const lengths = perPlayer ? [3, 5, 8] : [5, 10, 15];
  const [len, setLen] = useState(1);
  const alone = how === 'one' && people.length < 2;

  const start = () => {
    const count = lengths[len];
    if (how === 'room') return go('Room', { role: 'host', game: g.id, count, topics });
    if (!startRound()) return;
    const mode: PlayMode = how === 'solo' ? 'solo' : g.id === 'rather' ? 'pass' : canRead ? style : 'pass';
    go('Round', { game: g.id, mode, count, topics, players: how === 'solo' ? ['me'] : people.map((p) => p.id), driverId: how === 'one' ? driverId : null });
  };

  const options: { id: How; label: string; icon: IconName; show: boolean }[] = [
    { id: 'solo', label: 'Just me', icon: 'person', show: canSolo },
    { id: 'one', label: `One ${device}`, icon: 'phone', show: true },
    { id: 'room', label: 'Our phones', icon: 'phones', show: canRoom },
  ];
  const howLine: Record<How, string> = {
    solo: 'You against the road.',
    one: g.id === 'rather' ? 'Everyone calls out, one person taps.' : `The whole car plays on this ${device}.`,
    room: 'Everyone answers on their own screen at the same time.',
  };

  const heroH = insets.top + 236 * unit;
  return (
    <HeroPage
      heroH={heroH}
      hero={(w, h) => {
        // Sideways, the sign stands in the middle of a tall picture instead of peeking over the page.
        const k = split ? Math.min(w / 300, 1.8) : unit;
        const foot = split ? h * 0.2 : 0;
        return (
        <>
          <Backdrop biome={g.biome} phase={phase} width={w} height={split ? h - foot : h} />
          {split && <View style={{ height: foot + 1, marginTop: -1, backgroundColor: scenePalette(g.biome, phase).ground }} />}
          <Animated.View entering={FadeInUp.duration(360).easing(ease)} style={{ position: 'absolute', bottom: split ? foot * 0.7 : tablet ? -24 : -10, alignSelf: 'center', alignItems: 'center' }}>
            <View style={{ position: 'absolute', bottom: 0, width: 11, height: 120 * k, backgroundColor: '#8B9694' }}>
              <View style={{ position: 'absolute', right: 0, width: 4, top: 0, bottom: 0, backgroundColor: '#6C7674' }} />
            </View>
            <View style={{ marginBottom: (split ? 84 : 36) * k, zIndex: 1 }}><GameSign id={g.id} size={176 * k} /></View>
          </Animated.View>
        </>
        );
      }}
      over={<View style={{ position: 'absolute', top: insets.top + 8, left: 16 }}><RoundButton icon="back" label="Back" onPress={back} /></View>}
      footer={
        <Button
          sound="honk"
          label={alone ? 'Add a friend first' : how === 'room' ? 'Open a game' : 'Start the engine'}
          note={how === 'room' ? 'You get a code to share' : left === Infinity ? 'Unlimited rounds' : left === 0 ? 'Your tank is empty' : `Uses 1 of ${left} ${left === 1 ? 'round' : 'rounds'} left today`}
          onPress={alone ? () => go('EditRide', { id: 'new' }) : start}
        />
      }
    >

        <View style={{ backgroundColor: ui.bg, borderTopLeftRadius: 26, borderTopRightRadius: 26, marginTop: tablet ? 0 : -22, paddingTop: tablet ? 10 : 22, paddingHorizontal: 16, gap: 22 }}>
          <View style={{ gap: 4 }}>
            <Txt v="hero" px={34 * unit} accessibilityRole="header">{g.name}</Txt>
            <Txt v="body" soft>{g.how}</Txt>
          </View>

          <View style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {options.filter((o) => o.show).map((o) => {
                const on = how === o.id;
                return (
                  <Press key={o.id} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={o.label} onPress={() => setHow(o.id)} style={{ flex: 1, borderRadius: 16, backgroundColor: on ? sign.green : ui.card, padding: 4 }}>
                    <View style={{ borderRadius: 12.5, borderWidth: 2, borderColor: on ? '#FFF' : 'transparent', alignItems: 'center', justifyContent: 'center', height: 78 * text, gap: 5 }}>
                      <Icon name={o.icon} size={28} color={on ? '#FFF' : ui.ink} />
                      <Txt v="label" size={15.5} c={on ? '#FFF' : ui.ink}>{o.label}</Txt>
                    </View>
                  </Press>
                );
              })}
            </View>
            <Txt v="small" soft center>{howLine[how]}</Txt>
          </View>

          {how === 'one' && (
            <Animated.View entering={FadeInDown.duration(260)} style={{ gap: 22 }}>
              <View style={{ gap: 10 }}>
                <Row title="Who’s in the car?" action="Add a friend" onAction={() => go('EditRide', { id: 'new' })} />
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {[me, ...crew].map((p) => {
                    const on = p.id === 'me' || riding.includes(p.id);
                    return (
                      <Press key={p.id} disabled={p.id === 'me'} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={p.name} onPress={() => toggleRiding(p.id)} style={{ width: (width - 32 - 24) / 4, borderRadius: 16, backgroundColor: ui.card, alignItems: 'center', paddingTop: 6, paddingBottom: 8, opacity: on ? 1 : 0.42 }}>
                        <Vehicle ride={p.ride} paint={p.paint} plate={plateFor(p.name)} size={62 * Math.min(unit, 1.25)} mood={on ? 'idle' : 'sleepy'} />
                        <Txt v="tiny" size={13.5} numberOfLines={1}>{p.name}</Txt>
                      </Press>
                    );
                  })}
                  {crew.length === 0 && (
                    <Press onPress={() => go('EditRide', { id: 'new' })} accessibilityLabel="Add a friend" style={{ flex: 1, minWidth: 180, borderRadius: 16, borderWidth: 2.5, borderStyle: 'dashed', borderColor: ui.faint, alignItems: 'center', justifyContent: 'center', gap: 4, minHeight: 92 * unit }}>
                      <Icon name="plus" size={26} color={ui.soft} />
                      <Txt v="label" size={15.5} soft>Add who you’re riding with</Txt>
                    </Press>
                  )}
                </View>
              </View>

              {people.length > 1 && (
                <View style={{ gap: 10 }}>
                  <Row title="Who’s driving?" />
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    <Chip on={!driverId || !people.some((p) => p.id === driverId)} label="We’re parked" onPress={() => setApp({ driverId: null })} />
                    {people.map((p) => <Chip key={p.id} on={driverId === p.id} icon="wheel" label={p.name} onPress={() => setApp({ driverId: p.id })} />)}
                  </View>
                  {driverId && people.some((p) => p.id === driverId) && <Txt v="small" soft>The {device} never goes to the driver. A passenger reads the question out and taps the answer.</Txt>}
                </View>
              )}

              {canRead && people.length > 1 && (
                <View style={{ gap: 10 }}>
                  <Row title="How do you want to play?" />
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <Choice on={style === 'pass'} title="Take turns" line={`Pass the ${device}. Everyone gets their own questions.`} onPress={() => setStyle('pass')} />
                    <Choice on={style === 'reader'} title="Quizmaster" line="One person reads, everyone shouts, reader taps who got it." onPress={() => setStyle('reader')} />
                  </View>
                </View>
              )}
            </Animated.View>
          )}

          {hasTopics && (
            <View style={{ gap: 10 }}>
              <Row title="Topics" />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                <Chip on={topics.length === 0} label="Everything" onPress={() => setTopics([])} />
                {allTopics.map((t) => <Chip key={t.id} on={topics.includes(t.id)} label={t.name} onPress={() => setTopics((x) => (x.includes(t.id) ? x.filter((y) => y !== t.id) : [...x, t.id]))} />)}
              </View>
            </View>
          )}

          <View style={{ gap: 10 }}>
            <Row title={perPlayer ? 'Questions each' : 'Questions'} />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {lengths.map((n, i) => (
                <Press key={i} accessibilityRole="radio" accessibilityState={{ checked: len === i }} accessibilityLabel={`${n} questions`} onPress={() => setLen(i)} style={{ flex: 1, height: 58, borderRadius: 14, backgroundColor: len === i ? ui.ink : ui.card, alignItems: 'center', justifyContent: 'center' }}>
                  <Txt v="title" size={24} c={len === i ? ui.bg : ui.ink} style={{ top: 2 }}>{n}</Txt>
                </Press>
              ))}
            </View>
          </View>
        </View>
    </HeroPage>
  );
}

const Row = ({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) => {
  const { phase } = useTheme();
  const link = phase === 'night' || phase === 'dusk' ? '#6FD3A6' : sign.green;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Txt v="heading" size={19}>{title}</Txt>
      {action && (
        <Press onPress={onAction} hitSlop={10}><Txt v="label" size={15.5} c={link}>{action}</Txt></Press>
      )}
    </View>
  );
};

export const Chip = ({ on, label, onPress, icon }: { on: boolean; label: string; onPress: () => void; icon?: IconName }) => {
  const { ui } = useTheme();
  return (
    <Press onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={label} style={{ height: 44, borderRadius: 12, paddingHorizontal: 14, backgroundColor: on ? ui.ink : ui.card, flexDirection: 'row', alignItems: 'center', gap: 7 }}>
      {icon && <Icon name={icon} size={19} color={on ? ui.bg : ui.soft} />}
      <Txt v="label" size={15.5} c={on ? ui.bg : ui.ink} style={{ top: 1 }}>{label}</Txt>
    </Press>
  );
};

const Choice = ({ on, title, line, onPress }: { on: boolean; title: string; line: string; onPress: () => void }) => {
  const { ui } = useTheme();
  return (
    <Press onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${title}. ${line}`} style={{ flex: 1, borderRadius: 16, padding: 14, gap: 4, backgroundColor: ui.card, borderWidth: 3, borderColor: on ? sign.greenLit : 'transparent' }}>
      <Txt v="label" size={17}>{title}</Txt>
      <Txt v="small" soft>{line}</Txt>
    </Press>
  );
};
