import type { TextStyle } from 'react-native';

/** Overpass is the open version of Highway Gothic, the lettering on North American road signs. */
export const face = {
  regular: 'Overpass_400Regular',
  semi: 'Overpass_600SemiBold',
  bold: 'Overpass_700Bold',
  extra: 'Overpass_800ExtraBold',
  black: 'Overpass_900Black',
} as const;

export const type = {
  hero: { fontFamily: face.black, fontSize: 40, lineHeight: 42, letterSpacing: -0.8 },
  title: { fontFamily: face.black, fontSize: 28, lineHeight: 32, letterSpacing: -0.4 },
  heading: { fontFamily: face.extra, fontSize: 21, lineHeight: 26, letterSpacing: -0.1 },
  question: { fontFamily: face.extra, fontSize: 25, lineHeight: 31, letterSpacing: -0.2 },
  body: { fontFamily: face.regular, fontSize: 17, lineHeight: 24 },
  strong: { fontFamily: face.bold, fontSize: 17, lineHeight: 24 },
  label: { fontFamily: face.extra, fontSize: 17, lineHeight: 22 },
  small: { fontFamily: face.semi, fontSize: 14, lineHeight: 19 },
  tiny: { fontFamily: face.bold, fontSize: 12.5, lineHeight: 16 },
} satisfies Record<string, TextStyle>;

export type TypeName = keyof typeof type;
