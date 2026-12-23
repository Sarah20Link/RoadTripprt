import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AppState, useWindowDimensions, type ViewStyle } from 'react-native';
import { useApp } from '../state/store';
import { dayUi, nightUi, type UiTheme } from './colors';
import { phaseForHour, type Phase } from './time';

export type Layout = {
  /** The whole window. Scenery always fills it. */
  full: number;
  height: number;
  /** The column that signs, lists and buttons sit in. */
  width: number;
  /** For things that have to keep the proportions of a phone, like a motel sign. */
  narrow: number;
  /** One design pixel. The artwork is drawn for a phone 390 wide. */
  unit: number;
  /** Plain text and controls grow more gently than the artwork. */
  text: number;
  tablet: boolean;
  /** What to call this device in copy. */
  device: 'phone' | 'tablet';
  /** A tablet on its side: pages with a picture on top move it to the left. */
  split: boolean;
  /** Width of the page next to, or under, that picture. */
  page: number;
  /** Style for a centered column. */
  col: ViewStyle;
};
type Theme = Layout & { ui: UiTheme; phase: Phase };

const PHONE_MAX = 480;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function layoutFor(w: number, h: number): Layout {
  const tablet = Math.min(w, h) >= 600;
  const split = tablet && w >= 900 && w > h * 1.1;
  const unit = tablet ? clamp(Math.min(w / 560, h / 760), 1, 1.45) : Math.min(w, PHONE_MAX) / 390;
  const width = tablet ? Math.min(w - 32, 740) : Math.min(w, PHONE_MAX);
  return {
    full: w,
    height: h,
    width,
    narrow: Math.min(width, 390 * unit),
    unit,
    text: tablet ? clamp(unit, 1.06, 1.22) : 1,
    tablet,
    device: tablet ? 'tablet' : 'phone',
    split,
    page: split ? Math.min(w - heroWidth(w), 660) : width,
    col: { width, alignSelf: 'center' },
  };
}
/** How much of a sideways tablet the picture takes. */
export const heroWidth = (w: number) => Math.round(w * 0.42);

const Ctx = createContext<Theme>({ ui: dayUi, phase: 'day', ...layoutFor(390, 844) });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const light = useApp((s) => s.settings.light);
  const [hour, setHour] = useState(() => new Date().getHours());
  const win = useWindowDimensions();
  useEffect(() => {
    const tick = () => setHour(new Date().getHours());
    const t = setInterval(tick, 60_000);
    const sub = AppState.addEventListener('change', tick);
    return () => {
      clearInterval(t);
      sub.remove();
    };
  }, []);
  const value = useMemo<Theme>(() => {
    const phase: Phase = light === 'auto' ? phaseForHour(hour) : light;
    return { ui: phase === 'night' || phase === 'dusk' ? nightUi : dayUi, phase, ...layoutFor(win.width, win.height) };
  }, [light, hour, win.width, win.height]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useTheme = () => useContext(Ctx);
