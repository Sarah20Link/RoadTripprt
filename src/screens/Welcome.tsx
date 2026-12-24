import React, { useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { APP_NAME } from '../app';
import { Convoy, RoadScene } from '../art/RoadScene';
import type { RideId } from '../art/Vehicle';
import { go, nav } from '../nav';
import { useApp, type Player } from '../state/store';
import { sign, type PaintId } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { Button } from '../ui/Button';
import { Press } from '../ui/Press';
import { Hangers, SignBoard } from '../ui/SignBoard';
import { Txt } from '../ui/Txt';
import { PaintShop } from './EditRide';

const ease = Easing.bezier(0.22, 1, 0.36, 1);
const cast: Player[] = [
  { id: 'a', name: 'Road', ride: 'cone', paint: 'pink' },
  { id: 'b', name: 'Trip', ride: 'camper', paint: 'red' },
  { id: 'c', name: 'Yes', ride: 'rig', paint: 'blue' },
];

/** First run: a look at the road, then the paint shop, then out on the road. Signing up can wait until there are miles to keep. */
export function Welcome() {
  const insets = useSafeAreaInsets();
  const { full, height, unit, phase, col, narrow } = useTheme();
  const me = useApp((s) => s.me);
  const [shop, setShop] = useState(false);
  const [name, setName] = useState(me.name);
  const [ride, setRide] = useState<RideId>(me.ride);
  const [paint, setPaint] = useState<PaintId>(me.paint);
  const horizon = height * 0.47;

  const done = () => {
    useApp.getState().set({ onboarded: true, me: { id: 'me', name: name.trim(), ride, paint } });
    nav.reset({ index: 0, routes: [{ name: 'Tabs' }] } as never);
  };

  if (shop)
    return (
      <Animated.View entering={FadeIn.duration(240)} style={{ flex: 1 }}>
        <PaintShop
          name={name}
          ride={ride}
          paint={paint}
          onName={setName}
          onRide={setRide}
          onPaint={setPaint}
          title="Pick your ride"
          nameLabel="Your first name"
          onBack={() => setShop(false)}
          footer={<Button label={name.trim() ? 'Drive it out' : 'Type your name first'} sound={ride} disabled={!name.trim()} onPress={done} />}
        />
      </Animated.View>
    );

  return (
    <View style={{ flex: 1 }}>
      <View style={{ position: 'absolute' }}>
        <RoadScene biome="desert" phase={phase} width={full} height={height} horizon={horizon} />
      </View>
      <Convoy players={cast} width={full} height={height} horizon={horizon} unit={unit} />
      <View style={{ ...col, width: narrow, flex: 1, justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: Math.max(insets.bottom, 14) }}>
        <Animated.View entering={FadeInUp.duration(460).easing(ease)}>
          <Hangers gap={insets.top + 26} />
          <SignBoard color={sign.green} edge={sign.greenDeep} radius={22} inner={{ paddingVertical: 20, paddingHorizontal: 18, gap: 4 }}>
            <Txt v="hero" px={49 * unit} c="#FFF" style={{ letterSpacing: -1.6 }} accessibilityRole="header">{APP_NAME}</Txt>
            <Txt v="strong" px={20 * unit} c="#FFF">Games for everyone in the car</Txt>
          </SignBoard>
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(260).duration(360).easing(ease)} style={{ gap: 6 }}>
          <Button label="Get in" sound="honk" onPress={() => setShop(true)} />
          <Press onPress={() => go('SignUp')} style={{ height: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Txt v="label" size={16} c="#FFF">I already have an account</Txt>
          </Press>
        </Animated.View>
      </View>
    </View>
  );
}
