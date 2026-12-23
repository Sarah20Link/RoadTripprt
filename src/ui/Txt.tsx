import { Text, type TextProps, type TextStyle } from 'react-native';
import { type, type TypeName } from '../theme/type';
import { useTheme } from '../theme/ThemeProvider';

type Props = TextProps & {
  v?: TypeName;
  c?: string;
  soft?: boolean;
  center?: boolean;
  /** Text size on a phone. Grows a little on tablets. */
  size?: number;
  /** Exact size, for lettering that is part of a drawing or a sign. */
  px?: number;
};

export function Txt({ v = 'body', c, soft, center, size, px, style, ...rest }: Props) {
  const { ui, text } = useTheme();
  const t = type[v];
  const base: TextStyle = {
    ...t,
    color: c ?? (soft ? ui.soft : ui.ink),
    ...(center ? { textAlign: 'center' as const } : null),
    ...(px || size ? { fontSize: px ?? size! * text, lineHeight: Math.round((px ?? size! * text) * 1.16) } : text > 1 ? { fontSize: t.fontSize * text, lineHeight: Math.round(t.lineHeight * text) } : null),
  };
  return <Text maxFontSizeMultiplier={1.25} {...rest} style={[base, style]} />;
}
