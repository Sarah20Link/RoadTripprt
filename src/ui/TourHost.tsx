import React, { type ComponentRef, useEffect, useRef, useState } from 'react';
import { BackHandler, Pressable, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, FadeInUp, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { plateFor, Vehicle } from '../art/Vehicle';
import { games } from '../content/games';
import { go } from '../nav';
import { fuelLeft, TANK, useApp } from '../state/store';
import { marks, stops, useTour, type Stop } from '../state/tour';
import { sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { Button } from './Button';
import { Press } from './Press';
import { SignBoard } from './SignBoard';
import { Txt } from './Txt';

type Box = { x: number; y: number; w: number; h: number };
const PAD = 7;
const RADIUS = 20;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

/** Five short stops on the home road. Tapping anywhere moves on, and it can be skipped at any time. */
export function TourHost() {
  const at = useTour((s) => s.at);
  return at === null ? null : <Tour at={at} />;
}

function Tour({ at }: { at: number }) {
  const { full, height } = useTheme();
  const root = useRef<ComponentRef<typeof View>>(null);
  const [found, setFound] = useState<{ key: string; box: Box } | null>(null);
  const stop = stops[at];
  // Turning a tablet moves everything, so the place has to be found again.
  const key = `${stop} ${full} ${height}`;

  useEffect(() => {
    // The road may still be rolling, so wait until the place stands still.
    let last = '';
    let still = 0;
    let tries = 0;
    let live = true;
    const look = () => {
      tries++;
      root.current?.measureInWindow((rx, ry) => {
        marks[stop].current?.measureInWindow((x, y, w, h) => {
          if (!live || !w) return;
          const now = [x, y, w, h].map(Math.round).join();
          still = now === last ? still + 1 : 0;
          last = now;
          if (still < 2) return;
          clearInterval(timer);
          setFound({ key, box: { x: x - rx - PAD, y: y - ry - PAD, w: w + PAD * 2, h: h + PAD * 2 } });
        });
      });
      // Without a place to point at, the words still make sense in the middle of the screen.
      if (tries > 40) {
        clearInterval(timer);
        setFound({ key, box: { x: full / 2, y: height * 0.3, w: 0, h: 0 } });
      }
    };
    let timer: ReturnType<typeof setInterval>;
    const wait = setTimeout(() => { timer = setInterval(look, 70); }, 180);
    return () => {
      live = false;
      clearTimeout(wait);
      clearInterval(timer);
    };
  }, [full, height, key, stop]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      useTour.getState().end();
      return true;
    });
    return () => sub.remove();
  }, []);

  const box = found?.key === key ? found.box : null;
  return (
    <Animated.View ref={root} entering={FadeIn.duration(220)} exiting={FadeOut.duration(180)} accessibilityViewIsModal style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 60 }}>
      <Pressable accessible={false} tabIndex={-1} onPress={() => box && at < stops.length - 1 && useTour.getState().next()} style={{ flex: 1 }}>
        <Svg width={full} height={height} style={{ position: 'absolute' }}>
          <Path d={`M0 0 H${full} V${height} H0 Z ${box?.w ? rounded(box) : ''}`} fill="#0D1512" fillOpacity={0.66} fillRule="evenodd" />
          {!!box?.w && <Path d={rounded(box)} fill="none" stroke={sign.yellow} strokeWidth={4} />}
        </Svg>
      </Pressable>
      {box && <Card key={key} at={at} box={box} />}
    </Animated.View>
  );
}

const rounded = ({ x, y, w, h }: Box) => {
  const r = Math.min(RADIUS, w / 2, h / 2);
  return `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;
};

function Card({ at, box }: { at: number; box: Box }) {
  const insets = useSafeAreaInsets();
  const { full, height, unit, text, device } = useTheme();
  const me = useApp((s) => s.me);
  const unlimited = useApp((s) => fuelLeft(s) === Infinity);
  const { next, end } = useTour.getState();
  const last = at === stops.length - 1;
  const count = games.filter((g) => g.id !== 'daily' && g.id !== 'mix').length;

  const words: Record<Stop, { title: string; line: string }> = {
    quiz: { title: me.name ? `Hi ${me.name}, start here` : 'Start here', line: 'The quiz has a bit of everything. Play it alone or with the whole car.' },
    sign: { title: 'Every sign is a game', line: `Scroll down the road to see all ${count}, then tap one to play. Or open the list with All games.` },
    extras: { title: 'Two extras', line: 'The daily detour is five free questions, new every day. A trip keeps one score until you get there.' },
    crew: { title: 'Bring your crew', line: `Add everyone in the car and share this ${device}. Each person gets a ride and a score of their own.` },
    miles: { title: 'Win miles', line: unlimited ? 'Right answers earn miles, and miles take you down the road.' : `Right answers earn miles. You get ${TANK} free rounds a day, and games played out the window are always free.` },
  };

  const w = Math.min(full - 24, 366 * text);
  const left = Math.max(12, Math.min(full - 12 - w, box.x + box.w / 2 - w / 2));
  const under = box.y + box.h / 2 < height * 0.52;
  const car = 74 * Math.min(unit, 1.2);
  // The car sits on top of the sign, so it needs room when the sign is under the place it points at.
  const spot = under ? { top: Math.max(insets.top + 8, box.y + box.h + 10) } : { bottom: height - box.y + 14 };

  return (
    <Animated.View entering={(under ? FadeInDown : FadeInUp).duration(280).easing(ease)} style={{ position: 'absolute', left, width: w, ...spot }}>
      <View pointerEvents="none" style={{ marginLeft: 20, marginBottom: -car * 0.12 }}>
        <Vehicle ride={me.ride} paint={me.paint} top={me.top} size={car} plate={plateFor(me.name)} mood="happy" shadow={false} alive />
      </View>
      <SignBoard color={sign.green} edge={sign.greenDeep} inner={{ padding: 14, gap: 12 }}>
        <View style={{ gap: 4 }} accessible accessibilityLiveRegion="polite" accessibilityLabel={`${words[stops[at]].title}. ${words[stops[at]].line} ${at + 1} of ${stops.length}`}>
          <Txt v="title" size={24} c="#FFF">{words[stops[at]].title}</Txt>
          <Txt v="body" c="#FFF">{words[stops[at]].line}</Txt>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {stops.map((s, i) => <View key={s} style={{ width: i === at ? 22 : 12, height: 5, borderRadius: 2, backgroundColor: i <= at ? sign.yellow : 'rgba(255,255,255,0.4)' }} />)}
          <View style={{ flex: 1 }} />
          <Press onPress={end} accessibilityLabel={last ? 'Done' : 'Skip the tour'} style={{ height: 44, paddingHorizontal: 12, justifyContent: 'center' }}>
            <Txt v="label" size={16} c="#FFF" style={{ top: 1 }}>{last ? 'Done' : 'Skip'}</Txt>
          </Press>
          <Button small label={last ? 'Play now' : 'Next'} sound={last ? 'honk' : 'tap'} onPress={last ? () => { end(); go('Setup', { game: 'mix' }); } : next} style={{ minWidth: 84 }} />
        </View>
      </SignBoard>
    </Animated.View>
  );
}
