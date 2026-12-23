import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Backdrop } from '../art/Backdrop';
import { Billboard } from '../art/Billboard';
import { go } from '../nav';
import { useAdUi } from '../services/mock';
import { scenePalette } from '../theme/time';
import { useTheme } from '../theme/ThemeProvider';
import { Button } from './Button';
import { Txt } from './Txt';

/** Stands in for the ad network's own full screen ad, so the timing and the way out can be judged. */
export function AdHost() {
  const open = useAdUi((s) => s.open);
  return open ? <SampleAd key={open.spot} {...open} /> : null;
}

function SampleAd({ rewarded, done }: { rewarded: boolean; done: (watched: boolean) => void }) {
  const insets = useSafeAreaInsets();
  const { full: win, height, unit, col, narrow } = useTheme();
  const full = rewarded ? 8 : 4;
  const [left, setLeft] = useState(full);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  const over = left <= 0;
  return (
    <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(160)} accessibilityViewIsModal style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 90, backgroundColor: '#FFF' }}>
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: scenePalette('plains', 'day').ground }}><Backdrop biome="plains" phase="day" width={win} height={Math.round(height - 120 * unit)} /></View>
      <View style={{ ...col, width: narrow, flex: 1, paddingTop: insets.top + 12, paddingBottom: Math.max(insets.bottom, 14), paddingHorizontal: 16 }}>
        <View style={{ backgroundColor: '#1A1F1D', borderRadius: 14, height: 48, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Txt v="label" size={16} c="#FFF">Sample ad</Txt>
          <Txt v="label" size={16} c="#FFC91F">{over ? (rewarded ? 'Round earned' : 'You can close this') : `${left} ${left === 1 ? 'second' : 'seconds'}`}</Txt>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 18 }}>
          <Billboard width={350 * unit} />
        </View>
        <View style={{ gap: 9 }}>
          {rewarded ? (
            <Button label={over ? 'Take my extra round' : 'Close and lose the round'} tone={over ? 'yellow' : 'white'} onPress={() => done(over)} />
          ) : (
            <>
              <Button label={over ? 'Close' : `Close in ${left}`} disabled={!over} onPress={() => done(true)} />
              <Button small tone="white" label="Drive without ads" onPress={() => { done(true); setTimeout(() => go('Toll'), 80); }} />
            </>
          )}
        </View>
      </View>
    </Animated.View>
  );
}
