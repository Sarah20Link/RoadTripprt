import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { Icon, type IconName } from './Icon';
import { Press } from './Press';
import { Txt } from './Txt';
import type { Sound } from '../services/feel';

type Tone = 'yellow' | 'green' | 'white' | 'red' | 'blue' | 'ink';
const tones: Record<Tone, { bg: string; edge: string; ink: string; key: string }> = {
  yellow: { bg: sign.yellow, edge: sign.yellowDeep, ink: '#1A1F1D', key: 'rgba(26,31,29,0.85)' },
  green: { bg: sign.green, edge: sign.greenDeep, ink: '#FFFFFF', key: 'rgba(255,255,255,0.9)' },
  white: { bg: '#FFFFFF', edge: '#C9CEC9', ink: '#1A1F1D', key: 'rgba(26,31,29,0.85)' },
  red: { bg: sign.red, edge: sign.redDeep, ink: '#FFFFFF', key: 'rgba(255,255,255,0.9)' },
  blue: { bg: sign.blue, edge: sign.blueDeep, ink: '#FFFFFF', key: 'rgba(255,255,255,0.9)' },
  ink: { bg: '#2A3230', edge: '#141917', ink: '#FFFFFF', key: 'rgba(255,255,255,0.75)' },
};

type Props = {
  label: string;
  note?: string;
  onPress?: () => void;
  tone?: Tone;
  icon?: IconName;
  iconRight?: IconName;
  disabled?: boolean;
  small?: boolean;
  sound?: Sound | null;
  style?: StyleProp<ViewStyle>;
};

/** A button is a small road sign: flat color, an inset keyline, and a metal edge it sits on. */
export function Button({ label, note, onPress, tone = 'yellow', icon, iconRight, disabled, small, sound, style }: Props) {
  const { text } = useTheme();
  const t = tones[tone];
  const h = (small ? 44 : note ? 64 : 56) * text;
  return (
    <Press accessibilityLabel={note ? `${label}. ${note}` : label} accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress} sound={sound} dip={2} scaleTo={0.985} style={[{ opacity: disabled ? 0.45 : 1 }, style]}>
      <View style={{ backgroundColor: t.edge, borderRadius: small ? 12 : 15, paddingBottom: small ? 3 : 4 }}>
        <View style={{ backgroundColor: t.bg, borderRadius: small ? 12 : 15, padding: 4 }}>
          <View style={{ minHeight: h - 12, borderRadius: small ? 8 : 11, borderWidth: 2, borderColor: t.key, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: small ? 12 : 16 }}>
            {icon && <Icon name={icon} size={small ? 18 : 22} color={t.ink} />}
            <View style={{ flexShrink: 1 }}>
              <Txt v="label" size={small ? 15.5 : 19} c={t.ink} center numberOfLines={1} style={{ top: 1.5 }}>{label}</Txt>
              {note && <Txt v="tiny" c={t.ink} center numberOfLines={1} style={{ opacity: 0.82 }}>{note}</Txt>}
            </View>
            {iconRight && <Icon name={iconRight} size={small ? 18 : 22} color={t.ink} />}
          </View>
        </View>
      </View>
    </Press>
  );
}

/** Round icon button used in headers. */
export function RoundButton({ icon, onPress, label, tint = '#1A1F1D', bg = 'rgba(255,255,255,0.92)', size: base = 44 }: { icon: IconName; onPress: () => void; label: string; tint?: string; bg?: string; size?: number }) {
  const { text } = useTheme();
  const size = Math.round(base * text);
  return (
    <Press accessibilityLabel={label} onPress={onPress} hitSlop={6} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={size / 2} color={tint} stroke={2.6} />
    </Press>
  );
}
