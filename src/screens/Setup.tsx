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
import { decks } from '../content/visor';
import { back, go, type Routes } from '../nav';
import { startRound } from '../services/fuel';
import { everyone, fuelLeft, today, useApp } from '../state/store';
import { sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { scenePalette } from '../theme/time';
import { HeroPage } from '../ui/HeroPage';
import { Button, RoundButton } from '../ui/Button';
import { Icon, type IconName } from '../ui/Icon';
import { Press } from '../ui/Press';
import { Txt } from '../ui/Txt';
import { Week } from '../ui/Week';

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
  const doneToday = useApp((s) => s.daily.last === today());

  const people = everyone({ me, crew }).filter((p) => p.id === 'me' || riding.includes(p.id));
  const canSolo = g.modes.includes('solo');
  const canRoom = g.modes.includes('room');
  const [how, setHow] = useState<How>(g.id === 'daily' ? 'solo' : route.params.how ?? (people.length > 1 ? 'one' : canSolo ? 'solo' : 'one'));
  const [style, setStyle] = useState<Extract<PlayMode, 'pass' | 'reader'>>('pass');
  const [topics, setTopics] = useState<string[]>([]);
  const daily = g.id === 'daily';
  const party = g.kind === 'party';
  const topicList: readonly { id: string; name: string }[] = g.id === 'visor' ? decks : g.id === 'trivia' || g.id === 'mix' ? allTopics : [];
  const canRead = g.modes.includes('reader');
  const perPlayer = how === 'one' && style === 'pass' && g.id !== 'rather' && g.id !== 'ballpark' && !party;
  const lengths = g.id === 'visor' ? [1, 2, 3] : perPlayer || g.id === 'overheat' ? [3, 5, 8] : [5, 10, 15];
  const hasLengths = !daily && g.id !== 'trunk';
  const lengthTitle = g.id === 'visor' ? 'Turns each' : g.id === 'overheat' ? 'Rounds' : perPlayer ? 'Questions each' : 'Questions';
  const [len, setLen] = useState(g.id === 'visor' ? 0 : 1);
  const open = useApp((s) => s.moreOpen);
  const readable = canRead && how === 'one' && people.length > 1;
  // What the round will be like, in a few words, so nobody has to open the rest to start.
  const summary = [
    readable && (style === 'pass' ? 'Take turns' : 'Quizmaster'),
    topicList.length > 0 && (topics.length === 0 ? (g.id === 'visor' ? 'all words' : 'all topics') : topicList.filter((t) => topics.includes(t.id)).map((t) => t.name).join(', ')),
    hasLengths && `${lengths[len]} ${unitFor(g.id, lengths[len])}${perPlayer || g.id === 'visor' ? ' each' : ''}`,
  ].filter(Boolean).join(', ');
  const alone = how === 'one' && people.length < 2;

  const start = () => {
    const count = lengths[len];
    if (daily) return go('Round', { game: 'daily', mode: 'solo', count: 5, topics: [], players: ['me'], driverId: null });
    if (how === 'room') return go('Room', { role: 'host', game: g.id, count, topics });
    if (!startRound()) return;
    const ids = how === 'solo' ? ['me'] : people.map((p) => p.id);
    if (party) return go(({ visor: 'Visor', overheat: 'Overheat', trunk: 'Trunk' } as const)[g.id as 'visor'], { players: ids, driverId: how === 'one' ? driverId : null, count, topics });
    const mode: PlayMode = how === 'solo' ? 'solo' : g.id === 'rather' ? 'pass' : canRead ? style : 'pass';
    go('Round', { game: g.id, mode, count, topics, players: ids, driverId: how === 'one' ? driverId : null });
  };

  const options: { id: How; label: string; icon: IconName; show: boolean }[] = [
    { id: 'solo', label: 'Just me', icon: 'person', show: canSolo },
    { id: 'one', label: `One ${device}`, icon: 'phone', show: true },
    { id: 'room', label: 'Our phones', icon: 'phones', show: canRoom },
  ];
  const howLine: Record<How, string> = {
    solo: 'You against the road.',
    one: g.id === 'ballpark' ? 'Everyone guesses the same number. Closest gets extra.' : g.id === 'overheat' ? `One ${device} in the middle, the whole car plays.` : g.id === 'rather' ? 'Everyone calls out, one person taps.' : `The whole car plays on this ${device}.`,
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
          disabled={daily && doneToday}
          label={daily ? (doneToday ? 'Done for today' : 'Take the detour') : alone ? 'Add a friend first' : how === 'room' ? 'Open a game' : 'Start the engine'}
          note={daily ? (doneToday ? 'A new one at midnight' : 'Always free') : alone ? 'This one needs two or more people' : how === 'room' ? 'You get a code to share' : left === Infinity ? 'Unlimited rounds' : left === 0 ? 'Your tank is empty' : `Uses 1 of ${left} ${left === 1 ? 'round' : 'rounds'} left today`}
          onPress={alone ? () => go('EditRide', { id: 'new' }) : start}
        />
      }
    >

        <View style={{ backgroundColor: ui.bg, borderTopLeftRadius: 26, borderTopRightRadius: 26, marginTop: tablet ? 0 : -22, paddingTop: tablet ? 10 : 22, paddingHorizontal: 16, gap: 22 }}>
          <View style={{ gap: 4 }}>
            <Txt v="hero" px={34 * unit} accessibilityRole="header">{g.name}</Txt>
            <Txt v="body" soft>{g.how}</Txt>
          </View>

          {daily && <Week />}

          {!daily && options.filter((o) => o.show).length > 1 && <View style={{ gap: 10 }}>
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
          </View>}

          {how === 'one' && (
            <Animated.View entering={FadeInDown.duration(260)} style={{ gap: 22 }}>
              <View style={{ gap: 10 }}>
                <Row title="Who’s in the car?" action="Add a friend" onAction={() => go('EditRide', { id: 'new' })} />
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {[me, ...crew].map((p) => {
                    const on = p.id === 'me' || riding.includes(p.id);
                    return (
                      <Press key={p.id} disabled={p.id === 'me'} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={p.name} onPress={() => toggleRiding(p.id)} style={{ width: (width - 32 - 24) / 4, borderRadius: 16, backgroundColor: ui.card, alignItems: 'center', paddingTop: 6, paddingBottom: 8, opacity: on ? 1 : 0.42 }}>
                        <Vehicle ride={p.ride} paint={p.paint} top={p.top} plate={plateFor(p.name)} size={62 * Math.min(unit, 1.25)} mood={on ? 'idle' : 'sleepy'} />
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
                  {driverId && people.some((p) => p.id === driverId) && <Txt v="small" soft>{party ? `The ${device} never goes to the driver. They play out loud and a passenger does the tapping.` : `The ${device} never goes to the driver. A passenger reads the question out and taps the answer.`}</Txt>}
                </View>
              )}
            </Animated.View>
          )}

          {!!summary && (
            <View style={{ gap: 22 }}>
              <Press onPress={() => setApp({ moreOpen: !open })} accessibilityState={{ expanded: open }} accessibilityLabel={`Round options. ${summary}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, backgroundColor: ui.card, paddingHorizontal: 14, paddingVertical: 12 }}>
                <Icon name="gear" size={24} color={ui.ink} />
                <View style={{ flex: 1 }}>
                  <Txt v="label" size={17}>Round options</Txt>
                  <Txt v="small" soft numberOfLines={2}>{summary[0]?.toUpperCase() + summary.slice(1)}</Txt>
                </View>
                <View style={{ transform: [{ rotate: open ? '-90deg' : '90deg' }] }}><Icon name="next" size={20} color={ui.faint} /></View>
              </Press>
              {open && (
                <Animated.View entering={FadeInDown.duration(220)} style={{ gap: 22 }}>
              {readable && (
                <View style={{ gap: 10 }}>
                  <Row title="How do you want to play?" />
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <Choice on={style === 'pass'} title="Take turns" line={`Pass the ${device}. Everyone gets their own questions.`} onPress={() => setStyle('pass')} />
                    <Choice on={style === 'reader'} title="Quizmaster" line="One person reads, everyone shouts, reader taps who got it." onPress={() => setStyle('reader')} />
                  </View>
                </View>
              )}
          {topicList.length > 0 && (
            <View style={{ gap: 10 }}>
              <Row title={g.id === 'visor' ? 'Words' : 'Topics'} />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                <Chip on={topics.length === 0} label="Everything" onPress={() => setTopics([])} />
                {topicList.map((t) => <Chip key={t.id} on={topics.includes(t.id)} label={t.name} onPress={() => setTopics((x) => (x.includes(t.id) ? x.filter((y) => y !== t.id) : [...x, t.id]))} />)}
              </View>
            </View>
          )}

          {hasLengths && <View style={{ gap: 10 }}>
            <Row title={lengthTitle} />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {lengths.map((n, i) => (
                <Press key={i} accessibilityRole="radio" accessibilityState={{ checked: len === i }} accessibilityLabel={`${lengthTitle}: ${n}`} onPress={() => setLen(i)} style={{ flex: 1, height: 58, borderRadius: 14, backgroundColor: len === i ? ui.ink : ui.card, alignItems: 'center', justifyContent: 'center' }}>
                  <Txt v="title" size={24} c={len === i ? ui.bg : ui.ink} style={{ top: 2 }}>{n}</Txt>
                </Press>
              ))}
            </View>
          </View>}
                </Animated.View>
              )}
            </View>
          )}
        </View>
    </HeroPage>
  );
}

const unitFor = (id: string, n: number) => (id === 'visor' ? (n === 1 ? 'turn' : 'turns') : id === 'overheat' ? 'rounds' : 'questions');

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
