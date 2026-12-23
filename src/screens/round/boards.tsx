import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, FadeIn, FadeInDown, FadeInUp, interpolate, runOnJS, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming, ZoomIn, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Motel } from '../../art/Motel';
import { RoadSign } from '../../art/RoadSign';
import type { RoadSignId } from '../../content/signs';
import { regions } from '../../content/regions.data';
import type { Card } from '../../engine/cards';
import { sign } from '../../theme/colors';
import { useTheme } from '../../theme/ThemeProvider';
import { face } from '../../theme/type';
import { Icon } from '../../ui/Icon';
import { Press } from '../../ui/Press';
import { Hangers, SignBoard } from '../../ui/SignBoard';
import { Txt } from '../../ui/Txt';

const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const questionSize = (text: string, u: number) => (text.length < 48 ? 29 : text.length < 80 ? 26 : text.length < 125 ? 23 : 20.5) * u;

export type Pick = number | null;

/** The question, on an overhead guide sign. */
export function Overhead({ text, color, edge, on = '#FFFFFF', tag }: { text: string; color: string; edge: string; on?: string; tag?: string }) {
  const { unit } = useTheme();
  return (
    <Animated.View key={text} entering={FadeInUp.duration(320).easing(ease)}>
      <Hangers />
      <SignBoard color={color} edge={edge} line={on === '#FFFFFF' ? 'rgba(255,255,255,0.95)' : 'rgba(26,31,29,0.9)'} inner={{ minHeight: 150 * unit, justifyContent: 'center', paddingVertical: 18 }}>
        {tag && <Txt v="small" c={on} center style={{ opacity: 0.85, marginBottom: 6 }}>{tag}</Txt>}
        <Txt v="question" px={questionSize(text, unit)} c={on} center accessibilityRole="header">{text}</Txt>
      </SignBoard>
    </Animated.View>
  );
}

/** Four answers as four exit signs. After the reveal only the ones that matter stay. */
export function Exits({ options, correct, picked, revealed, onPick, locked }: { options: string[]; correct: number; picked: Pick; revealed: boolean; onPick?: (i: number) => void; locked?: boolean }) {
  const { unit, tablet, width, text } = useTheme();
  // Tablets are wide enough to put the exits in pairs, which leaves the road clear.
  const pairs = tablet && !revealed;
  return (
    <View style={{ gap: 9, ...(pairs ? { flexDirection: 'row', flexWrap: 'wrap' } : {}) }}>
      {options.map((o, i) => {
        const right = i === correct;
        const mine = i === picked;
        if (revealed && !right && !mine) return null;
        const wrong = revealed && mine && !right;
        const dim = locked && !mine && !revealed;
        const bg = dim ? '#1C4A3A' : wrong ? sign.red : revealed && right ? sign.greenLit : mine ? sign.blue : sign.green;
        const edge = wrong ? sign.redDeep : mine && !revealed ? sign.blueDeep : sign.greenDeep;
        return (
          <Animated.View key={o} entering={FadeInDown.delay(90 + i * 45).duration(280).easing(ease)} style={pairs ? { width: (width - 32 - 9.5) / 2 } : null}>
            <Press sound={null} disabled={revealed || locked || !onPick} onPress={() => onPick?.(i)} accessibilityLabel={`${'ABCD'[i]}. ${o}`} style={null}>
              <View style={{ backgroundColor: edge, borderRadius: 14, paddingBottom: 4 }}>
                <View style={{ backgroundColor: bg, borderRadius: 14, padding: 4 }}>
                  <View style={{ minHeight: 50 * unit, borderRadius: 10.5, borderWidth: 2, borderColor: dim ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.92)', flexDirection: 'row', alignItems: 'center', paddingRight: 14, gap: 12 }}>
                    <View style={{ alignSelf: 'stretch', width: 44 * text, backgroundColor: dim ? '#8FA79C' : '#FFF', borderTopLeftRadius: 8, borderBottomLeftRadius: 8, alignItems: 'center', justifyContent: 'center' }}>
                      {revealed ? <Icon name={right ? 'check' : 'close'} size={26} stroke={4} color={bg} /> : <Txt v="title" size={22} c={bg} style={{ top: 2 }}>{'ABCD'[i]}</Txt>}
                    </View>
                    <Txt v="label" px={(o.length > 24 ? 17 : 20) * unit} c={dim ? '#C5D3CC' : '#FFF'} style={{ flex: 1, top: 1.5 }}>{o}</Txt>
                  </View>
                </View>
              </View>
            </Press>
          </Animated.View>
        );
      })}
    </View>
  );
}

/** Swipe toward the road you believe. */
export function TrueFalse({ card, revealed, picked, onPick, locked, steer }: { steer?: SharedValue<number>; card: Extract<Card, { kind: 'tf' }>; revealed: boolean; picked: Pick; onPick?: (i: number) => void; locked?: boolean }) {
  const { unit, width } = useTheme();
  const own = useSharedValue(0);
  const x = steer ?? own;
  const live = !!onPick && !revealed && !locked;
  const pan = Gesture.Pan()
    .enabled(live)
    .onUpdate((e) => {
      x.value = e.translationX;
    })
    .onEnd((e) => {
      if (Math.abs(e.translationX) > 90 || Math.abs(e.velocityX) > 800) {
        const right = e.translationX > 0;
        x.value = withTiming(right ? 40 : -40, { duration: 180 });
        runOnJS(onPick!)(right ? 0 : 1);
      } else x.value = withSpring(0, { damping: 18 });
    });
  useEffect(() => {
    if (!revealed && picked === null) x.value = 0;
  }, [card.id, revealed, picked, x]);
  const tilt = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { rotate: `${interpolate(x.value, [-200, 200], [-11, 11])}deg` }] }));
  const yes = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(x.value, [0, 110], [1, 1.12], 'clamp') }] }));
  const no = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(x.value, [-110, 0], [1.12, 1], 'clamp') }] }));
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1, paddingTop: 14 }}>
        <GestureDetector gesture={pan}>
          <Animated.View key={card.id} entering={ZoomIn.duration(260).easing(ease)}>
            <Animated.View style={tilt}>
              <SignBoard color="#FFFFFF" edge="#C9CEC9" line="#1A1F1D" radius={22} inner={{ minHeight: 190 * unit, justifyContent: 'center', padding: 22 }}>
                <Txt v="question" px={questionSize(card.q, unit) + 1} c="#1A1F1D" center accessibilityRole="header">{card.q}</Txt>
              </SignBoard>
            </Animated.View>
          </Animated.View>
        </GestureDetector>
      </View>
      {!revealed && (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingBottom: 10 }}>
          <Animated.View style={no}>
            <Arrow dir={-1} label="False" color={sign.red} edge={sign.redDeep} width={(width - 56) / 2} onPress={live ? () => onPick!(1) : undefined} on={picked === 1} />
          </Animated.View>
          <Animated.View style={yes}>
            <Arrow dir={1} label="True" color={sign.green} edge={sign.greenDeep} width={(width - 56) / 2} onPress={live ? () => onPick!(0) : undefined} on={picked === 0} />
          </Animated.View>
        </View>
      )}
    </View>
  );
}

function Arrow({ dir, label, color, edge, width, onPress, on }: { dir: -1 | 1; label: string; color: string; edge: string; width: number; onPress?: () => void; on?: boolean }) {
  const h = 78;
  const tip = 30;
  const shape = (i: number) =>
    dir === 1
      ? `M${10 + i} ${i} H${width - tip - i * 0.4} L${width - i * 1.5} ${h / 2} L${width - tip - i * 0.4} ${h - i} H${10 + i} Q${i} ${h - i} ${i} ${h - 10 - i} V${10 + i} Q${i} ${i} ${10 + i} ${i} Z`
      : `M${width - 10 - i} ${i} H${tip + i * 0.4} L${i * 1.5} ${h / 2} L${tip + i * 0.4} ${h - i} H${width - 10 - i} Q${width - i} ${h - i} ${width - i} ${h - 10 - i} V${10 + i} Q${width - i} ${i} ${width - 10 - i} ${i} Z`;
  return (
    <Press sound={null} disabled={!onPress} onPress={onPress} accessibilityLabel={label} style={{ width, height: h + 5 }}>
      <Svg width={width} height={h + 5}>
        <Path d={shape(0)} fill={edge} transform="translate(0 5)" />
        <Path d={shape(0)} fill={on ? sign.blue : color} />
        <Path d={shape(6)} fill="none" stroke="#FFF" strokeWidth={2.5} strokeLinejoin="round" />
      </Svg>
      <View style={{ position: 'absolute', top: 0, bottom: 5, left: dir === 1 ? 10 : tip, right: dir === 1 ? tip : 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <Txt v="title" size={27} c="#FFF" style={{ top: 2 }}>{label}</Txt>
      </View>
    </Press>
  );
}

/** Four posts, one outline. */
export function ShapeSign({ code, unit }: { code: string; unit: number }) {
  const r = regions.find((x) => x.code === code)!;
  return (
    <Animated.View key={code} entering={FadeInUp.duration(320).easing(ease)}>
      <Hangers />
      <SignBoard color={sign.pink} edge={sign.pinkDeep} line="rgba(26,31,29,0.92)" inner={{ alignItems: 'center', paddingVertical: 14 }}>
        <Txt v="heading" px={20 * unit} c="#1A1F1D" center accessibilityRole="header">{r.country === 'CA' ? 'Which province or territory?' : 'Which state?'}</Txt>
        <Svg width={200 * unit} height={200 * unit} viewBox="0 0 200 206">
          <Path d={r.shape} fill={sign.pinkDeep} transform="translate(0 6)" />
          <Path d={r.shape} fill="#1A1F1D" />
        </Svg>
      </SignBoard>
    </Animated.View>
  );
}

/** One real road sign on its post, as big as it fits. */
export function SignPost({ id, unit }: { id: RoadSignId; unit: number }) {
  return (
    <Animated.View key={id} entering={FadeInUp.duration(320).easing(ease)} style={{ alignItems: 'center', paddingTop: 12 }}>
      <View style={{ position: 'absolute', bottom: 8, width: 12 * unit, height: 120 * unit, backgroundColor: '#8B9694' }}><View style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 4 * unit, backgroundColor: '#6C7674' }} /></View>
      <View style={{ zIndex: 1 }}><RoadSign id={id} size={196 * unit} /></View>
      <View style={{ zIndex: 1, marginTop: 2, backgroundColor: '#FFF', borderRadius: 11, padding: 3.5 }}>
        <View style={{ borderWidth: 2.2, borderColor: '#1A1F1D', borderRadius: 8, paddingHorizontal: 14, paddingTop: 7, paddingBottom: 4 }}>
          <Txt v="heading" px={20 * unit} c="#1A1F1D" center accessibilityRole="header">What does it mean?</Txt>
        </View>
      </View>
    </Animated.View>
  );
}

/** Campfire that never quite sits still. */
export function Campfire({ size = 120 }: { size?: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withRepeat(withSequence(withTiming(1, { duration: 420 }), withTiming(0, { duration: 380 }), withTiming(0.6, { duration: 300 }), withTiming(0, { duration: 460 })), -1);
  }, [t]);
  const outer = useAnimatedStyle(() => ({ transform: [{ scaleY: 1 + t.value * 0.09 }, { skewX: `${(t.value - 0.5) * 4}deg` }] }));
  const glow = useAnimatedStyle(() => ({ opacity: 0.6 + t.value * 0.35 }));
  return (
    <View style={{ width: size, height: size }}>
      <Animated.View style={[{ position: 'absolute', left: -size * 0.75, top: -size * 0.45, width: size * 2.5, height: size * 1.9 }, glow]}>
        <Svg width="100%" height="100%" viewBox="0 0 250 190">
          <Ellipse cx={125} cy={130} rx={120} ry={56} fill="#FFB53B" opacity={0.1} />
          <Ellipse cx={125} cy={126} rx={88} ry={42} fill="#FFB53B" opacity={0.14} />
          <Ellipse cx={125} cy={122} rx={56} ry={28} fill="#FFC95A" opacity={0.2} />
        </Svg>
      </Animated.View>
      <Animated.View style={[{ width: size, height: size, transformOrigin: 'bottom' }, outer]}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Path d="M50 6 Q56 22 70 34 Q84 48 78 66 Q72 84 50 84 Q28 84 22 66 Q18 50 32 38 Q36 46 40 46 Q38 24 50 6 Z" fill="#F0562B" />
          <Path d="M52 28 Q56 40 64 48 Q72 58 68 70 Q63 82 50 82 Q36 82 32 70 Q30 60 38 52 Q42 58 45 57 Q43 42 52 28 Z" fill="#FF9B2E" />
          <Path d="M50 50 Q60 60 58 70 Q56 80 50 80 Q42 80 41 71 Q41 62 50 50 Z" fill="#FFE07F" />
        </Svg>
      </Animated.View>
      <Svg style={{ position: 'absolute', bottom: -size * 0.06, left: 0 }} width={size} height={size * 0.34} viewBox="0 0 100 34">
        <G>
          <Rect x={12} y={12} width={76} height={11} rx={5.500} fill="#6B4125" transform="rotate(10 50 17)" />
          <Rect x={12} y={12} width={76} height={11} rx={5.500} fill="#8A5835" transform="rotate(-10 50 17)" />
          <Circle cx={15.500} cy={23.500} r={5.500} fill="#D8A673" />
          <Circle cx={15.500} cy={23.500} r={2.600} fill="#B57F4C" />
        </G>
      </Svg>
    </View>
  );
}

/** A routed wooden park sign, for reading aloud slowly. */
export function WoodSign({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <Animated.View key={title} entering={FadeInUp.duration(340).easing(ease)}>
      <View style={{ backgroundColor: sign.brownDeep, borderRadius: 16, paddingBottom: 6 }}>
        <View style={{ backgroundColor: sign.brown, borderRadius: 16, overflow: 'hidden' }}>
          <Svg style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} width="100%" height="100%" viewBox="0 0 350 220" preserveAspectRatio="none">
            <Path d="M0 30 Q90 24 180 32 T350 28 M0 74 Q120 82 210 72 T350 78 M0 118 Q70 110 160 120 T350 114 M0 160 Q110 168 230 158 T350 164 M0 200 Q130 192 200 202 T350 196" stroke="#5A3319" strokeWidth={3} fill="none" opacity={0.6} />
            <Path d="M262 50 q10 -8 20 0 q-10 8 -20 0 M66 142 q9 -7 18 0 q-9 7 -18 0" stroke="#5A3319" strokeWidth={3} fill="none" opacity={0.7} />
          </Svg>
          <View style={{ paddingHorizontal: 22, paddingVertical: 24 }}>{children}</View>
        </View>
      </View>
    </Animated.View>
  );
}

/** Motel mix-up: tap letters onto the sign, tap a placed letter to take it back. */
export function Marquee({ car, card, solved, given, placed, onPlace, onLift }: {
  card: Extract<Card, { kind: 'word' }>;
  car: React.ReactNode;
  solved: boolean;
  given: number;
  placed: number[];
  onPlace: (tile: number) => void;
  onLift: (slot: number) => void;
}) {
  const { unit, narrow: width } = useTheme();
  const [lit, setLit] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setLit((n) => (n + 1) % 3), solved ? 160 : 460);
    return () => clearInterval(t);
  }, [solved]);
  const n = card.answer.length;
  const inner = width - 32 - 36;
  const slot = Math.min(46 * unit, (inner - (n - 1) * 4) / n);
  const bulbs = [[46, 40], [82, 28], [120, 21], [160, 20], [200, 25], [238, 37], [270, 54]];
  return (
    <Animated.View key={card.id} entering={FadeInUp.duration(340).easing(ease)} style={{ alignItems: 'center', alignSelf: 'center', width: width - 32, flex: 1 }}>
      <View style={{ width: width - 32, height: 78 * unit, zIndex: 2, marginBottom: -10 * unit }}>
        <Svg width={width - 32} height={92 * unit} viewBox="0 0 350 90">
          <Path d="M24 52 Q160 -26 292 50 L312 32 L330 90 L262 84 L278 66 Q160 0 34 76 Z" fill={sign.redDeep} transform="translate(0 4)" />
          <Path d="M24 48 Q160 -30 292 46 L312 28 L330 86 L262 80 L278 62 Q160 -4 34 72 Z" fill={sign.red} />
          {bulbs.map(([x, y], i) => <Circle key={x} cx={x} cy={y + 5} r={5.400} fill={solved || i % 3 === lit ? '#FFF3B0' : '#B9772A'} />)}
        </Svg>
      </View>
      <View style={{ width: width - 32, backgroundColor: '#1B2547', borderRadius: 16, paddingBottom: 6 }}>
        <View style={{ backgroundColor: '#2B3A67', borderRadius: 16, padding: 10 }}>
          <View style={{ backgroundColor: solved ? '#FFF6C9' : '#FFFDF2', borderRadius: 8, paddingVertical: 18, paddingHorizontal: 8, gap: 16 }}>
            <Txt v="heading" px={19 * unit} c="#3D4763" center>{card.clue}</Txt>
            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 4 }}>
              {card.answer.split('').map((_, i) => {
                const tile = placed[i];
                const fixed = i < given;
                return (
                  <Press key={i} disabled={tile === undefined || fixed || solved} onPress={() => onLift(i)} accessibilityLabel={tile === undefined ? `Empty space ${i + 1}` : `Letter ${card.letters[tile]}, tap to remove`} style={{ width: slot, height: slot * 1.34, borderRadius: 5, borderBottomWidth: 3, borderColor: '#C9C3AC', alignItems: 'center', justifyContent: 'center', backgroundColor: fixed ? '#FFE79A' : 'transparent' }}>
                    {tile !== undefined && (
                      <Animated.View entering={ZoomIn.duration(140)}>
                        <Txt px={slot * 0.98} c={solved ? sign.green : '#1A1F1D'} style={{ fontFamily: face.black, top: 3 }}>{card.letters[tile]}</Txt>
                      </Animated.View>
                    )}
                  </Press>
                );
              })}
            </View>
          </View>
        </View>
      </View>
      <View style={{ flex: 1, alignSelf: 'stretch', marginBottom: 20 }}>
        {[0.24, 0.72].map((x) => <View key={x} style={{ position: 'absolute', top: -2, bottom: 0, left: (width - 32) * x, width: 13, backgroundColor: '#6E7B8F', borderRightWidth: 5, borderColor: '#545F73' }} />)}
        <View style={{ position: 'absolute', bottom: 6, left: -30 }}><Motel width={width * 0.82} /></View>
        <View style={{ position: 'absolute', bottom: -14, right: -4 }}>{car}</View>
      </View>
    </Animated.View>
  );
}

export function LetterTray({ letters, used, onPick }: { letters: string[]; used: number[]; onPick: (i: number) => void }) {
  const { unit, narrow: width } = useTheme();
  const perRow = letters.length <= 6 ? letters.length : Math.ceil(letters.length / 2);
  const w = Math.min(62 * unit, (width - 32 - (perRow - 1) * 8) / perRow);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, alignSelf: 'center', maxWidth: perRow * (w + 8) }}>
      {letters.map((l, i) => {
        const gone = used.includes(i);
        return (
          <Animated.View key={i} entering={FadeIn.delay(60 + i * 30)}>
            <Press sound="tick" disabled={gone} onPress={() => onPick(i)} accessibilityLabel={`Letter ${l}`} dip={2} style={{ width: w, height: w * 1.14, borderRadius: 10, backgroundColor: '#C9C3AC', paddingBottom: 5, opacity: gone ? 0.25 : 1 }}>
              <View style={{ flex: 1, borderRadius: 10, backgroundColor: '#FFFDF2', alignItems: 'center', justifyContent: 'center' }}>
                <Txt px={w * 0.62} c={sign.red} style={{ fontFamily: face.black, top: 3 }}>{l}</Txt>
              </View>
            </Press>
          </Animated.View>
        );
      })}
    </View>
  );
}
