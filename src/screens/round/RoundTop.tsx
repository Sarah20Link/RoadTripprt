import React, { useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import Svg, { Path, Rect } from 'react-native-svg';
import { Vehicle } from '../../art/Vehicle';
import type { Player } from '../../state/store';
import { RoundButton } from '../../ui/Button';

/** Close, how far down the road you are, and read-it-out. */
export function RoundTop({ at, of, player, onClose, onSpeak, what = 'Question' }: { at: number; of: number; player: Player; what?: string; onClose: () => void; onSpeak?: () => void }) {
  const [w, setW] = useState(0);
  const t = of ? at / of : 0;
  const car = useAnimatedStyle(() => ({ transform: [{ translateX: withTiming(Math.max(0, (w - 62) * t), { duration: 500 }) }] }), [w, t]);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 48 }}>
      <RoundButton icon="close" label="Leave this round" onPress={onClose} />
      <View accessible accessibilityLabel={`${what} ${Math.min(at + 1, of)} of ${of}`} style={{ flex: 1, height: 44, justifyContent: 'center' }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
        <View style={{ height: 24, borderRadius: 12, backgroundColor: '#3C4448', overflow: 'hidden', justifyContent: 'center', borderWidth: 2, borderColor: '#F7F5EC' }}>
          {w > 0 && (
            <Svg width={w} height={20}>
              <Path d={`M12 10 H${w - 34}`} stroke="#FFC91F" strokeWidth={2.5} strokeDasharray="11 9" />
              {[0, 1, 2, 3].flatMap((r) => [0, 1, 2].map((c) => <Rect key={`${r}${c}`} x={w - 24 + c * 5.4} y={r * 5} width={5.4} height={5} fill={(r + c) % 2 ? '#1A1F1D' : '#FFFFFF'} />))}
            </Svg>
          )}
        </View>
        <Animated.View style={[{ position: 'absolute', left: 2, bottom: 6 }, car]}>
          <Vehicle ride={player.ride} paint={player.paint} top={player.top} size={40} plate=" " shadow={false} />
        </Animated.View>
      </View>
      {onSpeak ? <RoundButton icon="speaker" label="Read it out loud" onPress={onSpeak} /> : <View style={{ width: 0 }} />}
    </View>
  );
}
