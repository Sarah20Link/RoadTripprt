import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Convoy, RoadScene } from '../art/RoadScene';
import { headOf } from '../art/Vehicle';
import { slow } from '../content/slow';
import { whereOnRoute } from '../content/route';
import { stickers } from '../content/stickers';
import { back } from '../nav';
import { play, quiet, talk } from '../services/feel';
import { useApp } from '../state/store';
import { sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { Bubble } from '../ui/Bubble';
import { Button, RoundButton } from '../ui/Button';
import { SignBoard } from '../ui/SignBoard';
import { Txt } from '../ui/Txt';
import { WriteDown } from '../ui/WriteDown';

const ease = Easing.bezier(0.22, 1, 0.36, 1);

/** Good questions and nothing else. No score, no clock, no fuel, and it remembers where you stopped. */
export function SlowLane() {
  const insets = useSafeAreaInsets();
  const { full, height, width, unit, phase, col, narrow } = useTheme();
  const me = useApp((s) => s.me);
  const crew = useApp((s) => s.crew);
  const riding = useApp((s) => s.riding);
  const at = useApp((s) => s.slow);
  const trip = useApp((s) => s.trip);
  const miles = useApp((s) => s.miles);
  const [boost, setBoost] = useState(0);
  const [won, setWon] = useState<string | null>(null);
  const [writing, setWriting] = useState(false);
  const people = [me, ...crew.filter((c) => riding.includes(c.id))];
  // Everybody gets a turn to go first, and then there is one for the whole car.
  const turn = at % (people.length + 1);
  const first = people.length > 1 && turn < people.length ? people[turn] : null;
  const asking = first ?? me;
  const horizon = height * 0.5;

  useEffect(() => quiet, []);
  const next = () => {
    const [first] = useApp.getState().nextSlow();
    setWon(first ? (stickers.find((s) => s.id === first)?.name ?? null) : null);
    if (first) play('sticker');
    // Whoever goes first this time asks the question.
    const n = (at + 1) % (people.length + 1);
    talk((people.length > 1 && people[n] ? people[n] : me).ride, slow[(at + 1) % slow.length], first ? 900 : 420);
    setBoost((n) => n + 1);
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={{ position: 'absolute' }}>
        <RoadScene biome={whereOnRoute(miles).last.biome} phase={phase} width={full} height={height} horizon={horizon} boost={boost} />
      </View>
      <Convoy players={[asking]} width={full} height={height} horizon={horizon} unit={unit} />
      <View style={{ ...col, width, paddingTop: insets.top + 8, paddingHorizontal: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
          <RoundButton icon="back" label="Back" onPress={back} />
          <View style={{ flex: 1, alignItems: 'center', paddingRight: 56 }}>
            <SignBoard color="#31507A" edge="#223A5B" radius={13} inner={{ paddingVertical: 8, paddingHorizontal: 18, alignItems: 'center' }}>
              <Txt v="title" size={23} c="#FFF" accessibilityRole="header">Slow lane</Txt>
              <Txt v="small" c="#DCE6F3">No score, just good talk</Txt>
            </SignBoard>
          </View>
        </View>
      </View>
      {/* The question comes from the car, so it sits right above it. */}
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: (height - horizon) * 0.64 + headOf(asking.ride, asking.top) * 120 * unit, alignItems: 'center' }}>
        <Bubble text={slow[at % slow.length]} px={25 * unit} style={{ width: narrow - 40 }} />
      </View>
      <View style={{ ...col, width: narrow, marginTop: 'auto', paddingHorizontal: 16, paddingBottom: Math.max(insets.bottom, 14), gap: 10 }}>
        <Animated.View key={at} entering={FadeInUp.duration(260).easing(ease)} style={{ alignSelf: 'center', backgroundColor: sign.yellow, borderRadius: 10, paddingHorizontal: 14, paddingTop: 7, paddingBottom: 4 }}>
          <Txt v="label" size={17} c="#1A1F1D" numberOfLines={1}>{won ? `New sticker: ${won}` : first ? `${first.name} goes first` : people.length > 1 ? 'Everybody answers' : 'Ask anyone in the car'}</Txt>
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(200).duration(320).easing(ease)} style={{ flexDirection: 'row', gap: 10 }}>
          {trip && <Button tone="white" label="Write it down" onPress={() => setWriting(true)} style={{ flex: 1.25 }} />}
          <Button label="Next one" iconRight={trip ? undefined : 'next'} sound="roll" onPress={next} style={{ flex: 1 }} />
        </Animated.View>
      </View>
      {writing && <WriteDown onClose={() => setWriting(false)} />}
    </View>
  );
}
