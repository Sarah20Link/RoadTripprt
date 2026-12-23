import { createRef, type ComponentRef, type RefObject } from 'react';
import type { View } from 'react-native';
import { create } from 'zustand';
import { useApp } from './store';

/** The places on the home road that the tour points at, in order. */
export const stops = ['quiz', 'sign', 'extras', 'crew', 'miles'] as const;
export type Stop = (typeof stops)[number];

type Box = ComponentRef<typeof View>;

/** Each place puts an empty marker here, so the tour can find it on any screen size. */
export const marks = Object.fromEntries(stops.map((s) => [s, createRef<Box>()])) as Record<Stop, RefObject<Box | null>>;

type Tour = { at: number | null; start: () => void; next: () => void; end: () => void };

export const useTour = create<Tour>((set, get) => ({
  at: null,
  start: () => set({ at: 0 }),
  next: () => {
    const at = get().at;
    if (at === null) return;
    if (at + 1 < stops.length) set({ at: at + 1 });
    else get().end();
  },
  end: () => {
    set({ at: null });
    useApp.getState().set({ toured: true });
  },
}));

/** Asks the home road to drive to a random game. Counts up, so asking twice works. */
export const useSurprise = create<{ asked: number; ask: () => void }>((set, get) => ({ asked: 0, ask: () => set({ asked: get().asked + 1 }) }));
