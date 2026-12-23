import React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { heroWidth, useTheme } from '../theme/ThemeProvider';

type Props = {
  /** Height of the picture when it is on top. */
  heroH: number;
  hero: (width: number, height: number) => React.ReactNode;
  /** Buttons and titles that stay on top of the picture. */
  over?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** Space kept free at the bottom, for the tab bar. */
  below?: number;
};

/** A picture with a page under it. On a tablet held sideways the picture takes the left side instead. */
export function HeroPage({ heroH, hero, over, children, footer, below = 0 }: Props) {
  const insets = useSafeAreaInsets();
  const { ui, full, height, page, split, tablet } = useTheme();
  const w = split ? heroWidth(full) : full;
  const foot = footer && (
    <View style={{ backgroundColor: ui.bg, borderTopWidth: 1, borderTopColor: ui.line, paddingTop: 12, paddingBottom: Math.max(insets.bottom, 14) }}>
      <View style={{ width: page, alignSelf: 'center', paddingHorizontal: 16 }}>{footer}</View>
    </View>
  );
  const body = <View style={{ width: page, alignSelf: 'center' }}>{children}</View>;
  if (split)
    return (
      <View style={{ flex: 1, flexDirection: 'row', backgroundColor: ui.bg }}>
        <View style={{ width: w, overflow: 'hidden' }}>
          {hero(w, height - below)}
          {over}
        </View>
        <View style={{ flex: 1 }}>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingTop: insets.top + 12, paddingBottom: below + (footer ? 12 : insets.bottom + 24) }}>
            {body}
          </ScrollView>
          {foot}
        </View>
      </View>
    );
  return (
    <View style={{ flex: 1, backgroundColor: ui.bg }}>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: below + (footer ? 24 : insets.bottom + 24) }}>
        <View style={{ height: heroH, overflow: 'hidden' }}>{hero(w, heroH)}</View>
        <View style={{ paddingTop: tablet ? 8 : 0 }}>{body}</View>
      </ScrollView>
      {foot}
      {over && <View pointerEvents="box-none" style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>{over}</View>}
    </View>
  );
}
