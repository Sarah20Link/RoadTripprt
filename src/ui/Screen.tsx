import React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { back } from '../nav';
import { useTheme } from '../theme/ThemeProvider';
import { RoundButton } from './Button';
import { Txt } from './Txt';

/** Plain page with a back button and a big title, for screens that are lists or forms. */
export function Screen({ title, children, bg, ink, right, footer }: { title: string; children: React.ReactNode; bg?: string; ink?: string; right?: React.ReactNode; footer?: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const { ui, col } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: bg ?? ui.bg }}>
      <View style={{ ...col, paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <RoundButton icon="back" label="Back" onPress={back} bg={ink ? 'rgba(255,255,255,0.92)' : ui.card} tint={ink ? '#1A1F1D' : ui.ink} />
        <Txt v="title" size={27} c={ink} style={{ flex: 1, top: 2 }} accessibilityRole="header" numberOfLines={1}>{title}</Txt>
        {right}
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ ...col, paddingHorizontal: 16, paddingBottom: footer ? 20 : insets.bottom + 28, paddingTop: 6, gap: 16 }}>
        {children}
      </ScrollView>
      {footer && <View style={{ ...col, paddingHorizontal: 16, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 14) }}>{footer}</View>}
    </View>
  );
}
