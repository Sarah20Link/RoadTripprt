import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, FadeOut, ZoomIn } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { Txt } from './Txt';

const ease = Easing.bezier(0.22, 1, 0.36, 1);

type Props = { text: string; px?: number; /** Grows to this side of whoever is talking. Leave out to sit right above them. */ lean?: 'left' | 'right'; /** How far in the tail is, when it leans. */ tailAt?: number; /** Whoever is talking stands to the left instead of below. */ beside?: boolean; style?: StyleProp<ViewStyle> };

/** Something a car says. The tail points down at whoever is talking. */
export function Bubble({ text, px = 15.5, lean, tailAt = 26, beside, style }: Props) {
  const box = { backgroundColor: '#FFF', borderRadius: 16, borderWidth: 2.5, borderColor: '#1A1F1D', paddingHorizontal: 13, paddingTop: 9, paddingBottom: 6 };
  if (beside)
    return (
      <Animated.View key={text} entering={ZoomIn.duration(220).easing(ease)} style={[{ transformOrigin: 'left', flexDirection: 'row', alignItems: 'center' }, style]}>
        <Svg width={13} height={20} viewBox="0 0 13 20" style={{ marginRight: -2.5, zIndex: 1 }}>
          <Path d="M13 1 L1 11 L13 19" fill="#FFF" stroke="#1A1F1D" strokeWidth={2.500} strokeLinejoin="round" />
          <Path d="M12 2.800 V17.300" stroke="#FFF" strokeWidth={3} />
        </Svg>
        <View style={[box, { flexShrink: 1 }]}><Txt v="label" px={px} c="#1A1F1D">{text}</Txt></View>
      </Animated.View>
    );
  const align = lean === 'right' ? 'flex-start' : lean === 'left' ? 'flex-end' : 'center';
  return (
    <Animated.View key={text} entering={ZoomIn.duration(220).easing(ease)} exiting={FadeOut.duration(140)} pointerEvents="none" accessibilityLiveRegion="polite" style={[{ transformOrigin: 'bottom', alignItems: align }, style]}>
      <View style={box}>
        <Txt v="label" px={px} c="#1A1F1D" center={!lean}>{text}</Txt>
      </View>
      <Svg width={22} height={13} viewBox="0 0 22 13" style={{ marginTop: -2.5, ...(lean === 'right' ? { marginLeft: tailAt - 11 } : lean === 'left' ? { marginRight: tailAt - 11 } : {}) }}>
        <Path d="M1 0 L10 12 L21 0" fill="#FFF" stroke="#1A1F1D" strokeWidth={2.500} strokeLinejoin="round" />
        <Path d="M2.500 0 H19.500" stroke="#FFF" strokeWidth={3} />
      </Svg>
    </Animated.View>
  );
}
