import React, { useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StickerArt } from '../art/Sticker';
import { Vehicle } from '../art/Vehicle';
import { stickers, type StickerId } from '../content/stickers';
import { QUOTE_MAX } from '../content/trip';
import { play } from '../services/feel';
import { useApp } from '../state/store';
import { useTheme } from '../theme/ThemeProvider';
import { face } from '../theme/type';
import { Button } from './Button';
import { Press } from './Press';
import { Txt } from './Txt';

const SOMEBODY = 'Somebody';

/** A page of the memory book. It hangs from the top, so the keyboard never covers it. */
export function WriteDown({ onClose }: { onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const { text } = useTheme();
  const me = useApp((s) => s.me);
  const crew = useApp((s) => s.crew);
  const riding = useApp((s) => s.riding);
  const [said, setSaid] = useState('');
  const people = [me, ...crew.filter((c) => riding.includes(c.id))];
  const [by, setBy] = useState<string | null>(people.length > 1 ? null : me.name || SOMEBODY);
  const [won, setWon] = useState<StickerId | null>(null);
  const ready = !!said.trim() && !!by;
  const keep = () => {
    if (!ready) return;
    const [first] = useApp.getState().addQuote(said, by);
    play('sticker');
    if (first) setWon(first);
    else onClose();
  };
  const chip = (name: string, car: React.ReactNode) => {
    const on = by === name;
    return (
      <Press key={name} sound="tick" onPress={() => setBy(name)} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={name} style={{ height: 46, flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 13, paddingHorizontal: 10, backgroundColor: on ? '#FFC91F' : '#EFEBDC', borderWidth: 2, borderColor: on ? '#1A1F1D' : 'transparent' }}>
        {car}
        <Txt v="label" size={15.5} c="#1A1F1D" style={{ top: 1 }}>{name}</Txt>
      </Press>
    );
  };
  return (
    <Animated.View entering={FadeIn.duration(160)} accessibilityViewIsModal style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(14,20,18,0.72)', zIndex: 50 }}>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ alignItems: 'center', padding: 16, paddingTop: insets.top + 24 }}>
        <Animated.View entering={FadeInDown.duration(240)} style={{ width: '100%', maxWidth: 520, backgroundColor: '#FFFDF2', borderRadius: 22, padding: 18, gap: 14, overflow: 'hidden' }}>
          <View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 7, backgroundColor: '#D8352A' }} />
          {won ? (
            <View style={{ alignItems: 'center', gap: 6 }}>
              <StickerArt id={won} size={130} />
              <Txt v="small" c="#4E5753">New bumper sticker</Txt>
              <Txt v="title" size={25} c="#1A1F1D" center>{stickers.find((s) => s.id === won)?.name}</Txt>
              <Button label="Nice" onPress={onClose} style={{ alignSelf: 'stretch', marginTop: 8 }} />
            </View>
          ) : (
            <>
              <Txt v="title" size={25} c="#1A1F1D" accessibilityRole="header">What did they say?</Txt>
              <TextInput
                value={said}
                onChangeText={(t) => setSaid(t.replace(/\n/g, ' '))}
                maxLength={QUOTE_MAX}
                multiline
                autoFocus
                placeholder="That cow looked at me like it knew"
                placeholderTextColor="#6E756F"
                accessibilityLabel="What did they say?"
                style={{ minHeight: 88 * text, borderRadius: 14, backgroundColor: '#FFF', borderWidth: 2, borderColor: '#D5CDB4', paddingHorizontal: 14, paddingTop: 12, paddingBottom: 8, fontSize: 20 * text, lineHeight: 27 * text, fontFamily: face.extra, color: '#1A1F1D', textAlignVertical: 'top' }}
              />
              <View style={{ gap: 8 }}>
                <Txt v="heading" size={17} c="#1A1F1D">Who said it?</Txt>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {people.map((p) => chip(p.name || 'Me', <Vehicle ride={p.ride} paint={p.paint} top={p.top} size={34} plate=" " shadow={false} />))}
                  {people.length > 1 && chip(SOMEBODY, null)}
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Button tone="white" label="Never mind" onPress={onClose} style={{ flex: 1 }} />
                <Button label="Keep it" sound={null} disabled={!ready} onPress={keep} style={{ flex: 1 }} />
              </View>
            </>
          )}
        </Animated.View>
      </ScrollView>
    </Animated.View>
  );
}
