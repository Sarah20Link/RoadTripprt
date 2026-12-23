import React from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { sign } from '../../theme/colors';
import { Button } from '../../ui/Button';
import { Txt } from '../../ui/Txt';

/** Asked once, on a stop sign, because leaving loses the round. */
export function Leave({ onStay, onLeave, title = 'Leave this round?', body = 'The miles from this round will not be saved.', leave = 'Leave' }: { onStay: () => void; onLeave: () => void; title?: string; body?: string; leave?: string }) {
  return (
    <Animated.View entering={FadeIn.duration(160)} accessibilityViewIsModal style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(14,20,18,0.72)', alignItems: 'center', justifyContent: 'center', padding: 24, zIndex: 50 }}>
      <Animated.View entering={ZoomIn.duration(220)} style={{ alignItems: 'center', width: '100%', maxWidth: 480 }}>
        <View style={{ zIndex: 2, marginBottom: -46 }}>
          <Svg width={116} height={116} viewBox="0 0 116 116">
            <Path d="M34 2 H82 L114 34 V82 L82 114 H34 L2 82 V34 Z" fill="#FFF" />
            <Path d="M36.500 8 H79.500 L108 36.500 V79.500 L79.500 108 H36.500 L8 79.500 V36.500 Z" fill={sign.red} />
          </Svg>
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
            <Txt v="title" size={29} c="#FFF" style={{ top: 3 }}>Stop</Txt>
          </View>
        </View>
        <View style={{ backgroundColor: '#FFF', borderRadius: 24, padding: 20, paddingTop: 60, gap: 8, alignSelf: 'stretch' }}>
          <Txt v="title" size={25} c="#1A1F1D" center>{title}</Txt>
          <Txt v="body" c="#4E5753" center>{body}</Txt>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
            <Button tone="white" label={leave} onPress={onLeave} style={{ flex: 1 }} />
            <Button label="Keep going" onPress={onStay} style={{ flex: 1.2 }} />
          </View>
        </View>
      </Animated.View>
    </Animated.View>
  );
}
