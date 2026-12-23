import React from 'react';
import { View } from 'react-native';
import Animated, { Easing, SlideInDown } from 'react-native-reanimated';
import Svg, { Path, Rect } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeProvider';
import { Button } from '../../ui/Button';
import { Txt } from '../../ui/Txt';

/** The two signs every driver knows: a green light and WRONG WAY. */
const Mark = ({ ok, size }: { ok: boolean; size: number }) =>
  ok ? (
    <Svg width={size * 0.5} height={size} viewBox="0 0 50 100">
      <Rect x={2} y={2} width={46} height={96} rx={12} fill="#2A3230" />
      <Path d="M25 8 a11 11 0 1 0 .1 0 Z" fill="#5B2420" transform="translate(0 2)" />
      <Path d="M25 38 a11 11 0 1 0 .1 0 Z" fill="#5C4A14" transform="translate(0 1)" />
      <Path d="M25 66 a12.500 12.500 0 1 0 .1 0 Z" fill="#3BE08A" />
      <Path d="M20 72 q4 -4 8 -3" stroke="#D8FFE9" strokeWidth={3} strokeLinecap="round" fill="none" />
    </Svg>
  ) : (
    <View style={{ backgroundColor: '#D8352A', borderRadius: 6, padding: 3 }}>
      <View style={{ borderWidth: 2, borderColor: '#FFF', borderRadius: 4, paddingHorizontal: 9, paddingTop: 7, paddingBottom: 4 }}>
        <Txt v="title" px={size * 0.24} c="#FFF" center>{'Wrong\nway'}</Txt>
      </View>
    </View>
  );

type Props = {
  ok: boolean | null;
  title?: string;
  answer?: string;
  fact?: string;
  miles: number;
  streak?: number;
  next: string;
  onNext?: () => void;
  children?: React.ReactNode;
};

export function Verdict({ ok, title, answer, fact, miles, streak = 0, next, onNext, children }: Props) {
  const { ui } = useTheme();
  return (
    <Animated.View entering={SlideInDown.duration(340).easing(Easing.bezier(0.22, 1, 0.36, 1))} style={{ backgroundColor: ui.card, borderRadius: 22, padding: 16, gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        {ok !== null && <Mark ok={ok} size={66} />}
        <View style={{ flex: 1 }}>
          <Txt v="title" size={25}>{title ?? (ok ? 'Green light' : 'Missed that exit')}</Txt>
          <Txt v="strong" size={16} soft>
            {miles > 0 ? `+${miles} miles` : answer ? `It was ${answer}` : 'No miles this time'}
            {miles > 0 && streak >= 3 ? `, ${streak} in a row` : ''}
          </Txt>
        </View>
      </View>
      {fact && <Txt v="body" size={16.5} soft style={{ lineHeight: 22 }}>{fact}</Txt>}
      {children}
      {onNext ? <Button label={next} iconRight="next" onPress={onNext} /> : <Txt v="strong" size={16} soft center style={{ paddingVertical: 6 }}>{next}</Txt>}
    </Animated.View>
  );
}
