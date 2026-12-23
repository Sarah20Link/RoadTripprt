import React from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { buzz, play, type Sound } from '../services/feel';

const A = Animated.createAnimatedComponent(Pressable);

type Props = Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle>; scaleTo?: number; sound?: Sound | null; dip?: number };

/** A pressable that dips a little, clicks and taps back. */
export function Press({ style, scaleTo = 0.97, sound = 'tap', dip = 0, onPress, onPressIn, onPressOut, disabled, ...rest }: Props) {
  const down = useSharedValue(0);
  const anim = useAnimatedStyle(() => ({ transform: [{ translateY: down.value * dip }, { scale: 1 - down.value * (1 - scaleTo) }] }));
  return (
    <A
      accessibilityRole="button"
      {...rest}
      disabled={disabled}
      onPressIn={(e) => {
        down.value = withTiming(1, { duration: 70 });
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        down.value = withTiming(0, { duration: 160 });
        onPressOut?.(e);
      }}
      onPress={(e) => {
        if (sound) play(sound);
        buzz('light');
        onPress?.(e);
      }}
      style={[style, anim]}
    />
  );
}
