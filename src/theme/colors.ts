/**
 * Color comes from the road itself. Every sign color keeps the meaning it has on a
 * highway: green guides, yellow warns, red stops, blue is services, brown is parks,
 * orange is roadworks.
 */
export const sign = {
  green: '#0A6B4B',
  greenDeep: '#064C35',
  greenLit: '#13895F',
  yellow: '#FFC91F',
  yellowDeep: '#D99A00',
  red: '#D8352A',
  redDeep: '#9C1F17',
  blue: '#1B5EB4',
  blueDeep: '#123F7C',
  brown: '#6A3F22',
  brownDeep: '#472711',
  orange: '#F47A1F',
  orangeDeep: '#B9530B',
  lime: '#C9E32B',
  limeDeep: '#8FA60F',
  white: '#FFFFFF',
  black: '#1A1F1D',
  pink: '#F4799B',
  pinkDeep: '#C24A6E',
  teal: '#139C9A',
  tealDeep: '#0C6968',
} as const;

export const asphalt = {
  light: '#5A6165',
  base: '#434A4E',
  deep: '#2F3538',
  night: '#1D2326',
  paint: '#F7F5EC',
} as const;

/** Colors a player can paint their ride. */
export const paints = [
  { id: 'red', name: 'Fire', base: '#E8462F', dark: '#AE2C1A', light: '#FF7A5E' },
  { id: 'orange', name: 'Cone', base: '#F6861F', dark: '#BC5E08', light: '#FFB060' },
  { id: 'yellow', name: 'Mustard', base: '#FFC62B', dark: '#D09300', light: '#FFE07F' },
  { id: 'green', name: 'Pine', base: '#2FA262', dark: '#1B7242', light: '#6BCB93' },
  { id: 'teal', name: 'Lagoon', base: '#18AAA8', dark: '#0D7675', light: '#63D3D0' },
  { id: 'blue', name: 'Big sky', base: '#3478DC', dark: '#1F53A3', light: '#7BAEF5' },
  { id: 'pink', name: 'Motel', base: '#F27C9E', dark: '#C04E72', light: '#FFB3C8' },
  { id: 'cream', name: 'Malt', base: '#F3E9D0', dark: '#C9B88F', light: '#FFFBF0' },
] as const;

export type PaintId = (typeof paints)[number]['id'];
export const paintById = (id: PaintId) => paints.find((p) => p.id === id) ?? paints[0];

export type UiTheme = {
  dark: boolean;
  bg: string;
  card: string;
  raised: string;
  line: string;
  ink: string;
  soft: string;
  faint: string;
};

export const dayUi: UiTheme = {
  dark: false,
  bg: '#EFEDE2',
  card: '#FFFFFF',
  raised: '#E4E1D3',
  line: 'rgba(26,31,29,0.12)',
  ink: '#1A1F1D',
  soft: '#4E5753',
  faint: '#6B7570',
};

export const nightUi: UiTheme = {
  dark: true,
  bg: '#14211D',
  card: '#1E2F29',
  raised: '#2A3F37',
  line: 'rgba(240,245,238,0.14)',
  ink: '#F1F5EE',
  soft: '#B4C2BA',
  faint: '#8FA097',
};
