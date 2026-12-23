import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DriveIn } from '../art/DriveIn';
import { plateFor, Vehicle } from '../art/Vehicle';
import { back, go, nav } from '../nav';
import { cleanCode } from '../services/rooms';
import { useApp } from '../state/store';
import { useTheme } from '../theme/ThemeProvider';
import { face } from '../theme/type';
import { Button, RoundButton } from '../ui/Button';
import { Txt } from '../ui/Txt';

export function Join() {
  const insets = useSafeAreaInsets();
  const { height, unit, col, narrow } = useTheme();
  const me = useApp((s) => s.me);
  const [code, setCode] = useState('');
  const top = insets.top + 66;
  const screenH = 208 * unit;
  const cell = 62 * unit;
  const join = (c = code) => {
    if (c.length === 4) nav.navigate('Room', { role: 'guest', code: c });
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <DriveIn height={height} top={top} screenH={screenH}>
        <Animated.View entering={FadeInUp.duration(320)} style={{ alignItems: 'center', gap: 12 }}>
          <Txt v="heading" px={21 * unit} c="#1A1F1D" accessibilityRole="header">What’s the code?</Txt>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {[0, 1, 2, 3].map((i) => (
              <View key={i} style={{ width: cell, height: cell * 1.2, borderRadius: 12, backgroundColor: '#FFF', borderWidth: 3, borderColor: i === code.length ? '#1A1F1D' : '#CFCBB9', alignItems: 'center', justifyContent: 'center' }}>
                <Txt px={42 * unit} c="#1A1F1D" style={{ fontFamily: face.black, top: 4 }}>{code[i] ?? ''}</Txt>
              </View>
            ))}
            <TextInput
              autoFocus
              value={code}
              onChangeText={(t) => {
                const c = cleanCode(t);
                setCode(c);
                if (c.length === 4) join(c);
              }}
              autoCapitalize="characters"
              autoCorrect={false}
              autoComplete="off"
              maxLength={6}
              accessibilityLabel="Game code, four letters and numbers"
              style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.02, fontSize: 16 }}
            />
          </View>
        </Animated.View>
      </DriveIn>
      <View style={{ ...col, width: narrow, flex: 1, justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: Math.max(insets.bottom, 14) }}>
        <View style={{ paddingTop: insets.top + 8 }}><RoundButton icon="back" label="Back" onPress={back} /></View>
        <View style={{ gap: 12 }}>
          <View style={{ alignItems: 'center', marginBottom: 4 }}>
            <Vehicle ride={me.ride} paint={me.paint} top={me.top} plate={plateFor(me.name)} size={132 * unit} alive />
          </View>
          <Txt v="body" c="#E6E4DA" center style={{ maxWidth: narrow * 0.8, alignSelf: 'center' }}>Whoever opened the game has four letters and numbers on their screen.</Txt>
          <Button label="Join the game" disabled={code.length < 4} onPress={() => join()} />
          <Button tone="blue" label="Open a game instead" onPress={() => { back(); go('Setup', { game: 'mix', how: 'room' }); }} />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
