import React from 'react';
import { View } from 'react-native';
import Animated, { Easing, FadeInDown } from 'react-native-reanimated';
import { Souvenir } from '../art/Souvenir';
import { townOf, type Stop } from '../content/route';
import { sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { SignBoard } from './SignBoard';
import { Txt } from './Txt';

/** Your miles got you to a new town: something for the shelf, and the story that goes with it. */
export function Arrival({ towns }: { towns: { stop: Stop; lap: number }[] }) {
  const { ui, unit } = useTheme();
  const { stop, lap } = towns[towns.length - 1];
  const more = towns.length - 1;
  return (
    <Animated.View entering={FadeInDown.delay(300).duration(340).easing(Easing.bezier(0.22, 1, 0.36, 1))} style={{ backgroundColor: ui.card, borderRadius: 20, padding: 12, gap: 14 }}>
      <SignBoard color={sign.green} edge={sign.greenDeep} radius={14} inner={{ paddingVertical: 10, paddingHorizontal: 14, gap: 0 }}>
        <Txt v="small" c="#D9F0E3">{lap > 0 ? 'Back in' : 'You made it to'}</Txt>
        <Txt v="title" size={27} c="#FFF" accessibilityRole="header">{stop.name}</Txt>
      </SignBoard>
      <View style={{ flexDirection: 'row', gap: 14, paddingHorizontal: 4, paddingBottom: 4 }}>
        <View style={{ width: 92 * Math.min(unit, 1.3), alignItems: 'center' }}><Souvenir id={stop.id} size={88 * Math.min(unit, 1.3)} /></View>
        <View style={{ flex: 1, gap: 4 }}>
          <Txt v="heading" size={19}>{stop.gift}</Txt>
          <Txt v="body" size={16} soft style={{ lineHeight: 22 }}>{stop.story}</Txt>
        </View>
      </View>
      <Txt v="small" soft center style={{ paddingBottom: 2 }}>
        {more > 0 ? `You also passed through ${more === 1 ? townOf(towns[0].stop) : `${more} more towns`}. Everything is on your shelf in the garage.` : 'It’s on your shelf in the garage.'}
      </Txt>
    </Animated.View>
  );
}
