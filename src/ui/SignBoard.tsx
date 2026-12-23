import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

type Props = { color: string; edge: string; line?: string; children: React.ReactNode; style?: StyleProp<ViewStyle>; inner?: StyleProp<ViewStyle>; radius?: number };

/** The panel behind every sign in the app: flat color, inset keyline, a sliver of metal edge. */
export function SignBoard({ color, edge, line = 'rgba(255,255,255,0.95)', children, style, inner, radius = 18 }: Props) {
  return (
    <View style={[{ backgroundColor: edge, borderRadius: radius, paddingBottom: 5 }, style]}>
      <View style={{ flexGrow: 1, backgroundColor: color, borderRadius: radius, padding: 5 }}>
        <View style={[{ flexGrow: 1, borderRadius: radius - 5, borderWidth: 2.5, borderColor: line, padding: 16 }, inner]}>{children}</View>
      </View>
    </View>
  );
}

/** Two short hangers that hold a board to the gantry above it. */
export const Hangers = ({ gap = 14 }: { gap?: number }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 44, height: gap }}>
    {[0, 1].map((i) => (
      <View key={i} style={{ width: 7, height: gap + 6, backgroundColor: '#8B9694' }} />
    ))}
  </View>
);
