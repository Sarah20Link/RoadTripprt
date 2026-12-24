import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import type { RideId } from '../art/Vehicle';
import { useApp } from '../state/store';
import { cut, emit, warm } from './speaker';

/** Sound and touch feedback. Every call is safe to make when sound or haptics are off. scripts/build-sfx.py makes the files. */
const sources = {
  // Wood on wood. A few of each, so that a run of taps does not sound like a machine.
  tap: [require('../../assets/sfx/tap-1.wav'), require('../../assets/sfx/tap-2.wav'), require('../../assets/sfx/tap-3.wav')],
  tick: [require('../../assets/sfx/tick-1.wav'), require('../../assets/sfx/tick-2.wav')],
  // Each one starts higher, for right answers in a row.
  right: [require('../../assets/sfx/right-1.wav'), require('../../assets/sfx/right-2.wav'), require('../../assets/sfx/right-3.wav'), require('../../assets/sfx/right-4.wav')],
  wrong: [require('../../assets/sfx/wrong.wav')],
  win: [require('../../assets/sfx/win.wav')],
  sticker: [require('../../assets/sfx/sticker.wav')],
  roll: [require('../../assets/sfx/roll.wav')],
  moo: [require('../../assets/sfx/moo.wav')],
  blow: [require('../../assets/sfx/blow.wav')],
  // The horn on every ride.
  camper: [require('../../assets/sfx/horn-camper.wav')],
  bug: [require('../../assets/sfx/horn-bug.wav')],
  pickup: [require('../../assets/sfx/horn-pickup.wav')],
  bus: [require('../../assets/sfx/horn-bus.wav')],
  rig: [require('../../assets/sfx/horn-rig.wav')],
  scooter: [require('../../assets/sfx/horn-scooter.wav')],
  cone: [require('../../assets/sfx/horn-cone.wav')],
  racer: [require('../../assets/sfx/horn-racer.wav')],
} as const;

/** What each ride sounds like when it talks: something short, and something longer. */
const voices: Record<RideId, readonly [number, number]> = {
  camper: [require('../../assets/sfx/talk-camper-1.wav'), require('../../assets/sfx/talk-camper-2.wav')],
  bug: [require('../../assets/sfx/talk-bug-1.wav'), require('../../assets/sfx/talk-bug-2.wav')],
  pickup: [require('../../assets/sfx/talk-pickup-1.wav'), require('../../assets/sfx/talk-pickup-2.wav')],
  bus: [require('../../assets/sfx/talk-bus-1.wav'), require('../../assets/sfx/talk-bus-2.wav')],
  rig: [require('../../assets/sfx/talk-rig-1.wav'), require('../../assets/sfx/talk-rig-2.wav')],
  scooter: [require('../../assets/sfx/talk-scooter-1.wav'), require('../../assets/sfx/talk-scooter-2.wav')],
  cone: [require('../../assets/sfx/talk-cone-1.wav'), require('../../assets/sfx/talk-cone-2.wav')],
  racer: [require('../../assets/sfx/talk-racer-1.wav'), require('../../assets/sfx/talk-racer-2.wav')],
};
/** How long a horn needs before anybody can talk over it, in ms. */
const honks: Record<RideId, number> = { camper: 460, bug: 290, pickup: 740, bus: 640, rig: 1000, scooter: 310, cone: 1150, racer: 520 };

/** Honk is whatever horn is on your own car. */
export type Sound = keyof typeof sources | 'honk';
type Name = keyof typeof sources;
const turn: Partial<Record<Name, number>> = {};

const on = () => useApp.getState().settings.sound;
const safely = (go: () => void) => {
  try {
    go();
  } catch {
    // A phone with no audio session still gets to play the game.
  }
};
safely(() => warm([...Object.values(sources).flat(), ...Object.values(voices).flat()]));

/** row is how many right answers in a row this makes, for the sounds that climb. */
export function play(sound: Sound, row = 1) {
  if (!on()) return;
  const { ride } = useApp.getState().me;
  const name: Name = sound === 'honk' ? (ride in voices ? ride : 'camper') : sound;
  const list = sources[name];
  const n = name === 'right' ? Math.min(Math.max(row, 1), list.length) - 1 : (turn[name] ?? 0) % list.length;
  if (list.length > 1) turn[name] = n + 1;
  safely(() => emit(list[n]));
}

let next: ReturnType<typeof setTimeout> | undefined;
let last: number | undefined;
/** Nobody is talking any more. */
export function quiet() {
  clearTimeout(next);
  if (last !== undefined) safely(() => cut(last!));
  last = undefined;
}
/** A car says a line. What it says is on the screen: this is only the sound of its voice. One car at a time. */
export function talk(ride: RideId, line: string, wait = 0) {
  quiet();
  if (!on()) return;
  const mine = (voices[ride] ?? voices.camper)[line.length > 26 ? 1 : 0];
  next = setTimeout(() => {
    last = mine;
    safely(() => emit(mine));
  }, wait);
}
/** A car honks, and then says something. */
export function honkAndTalk(ride: RideId, line: string) {
  play(ride);
  talk(ride, line, honks[ride] ?? 460);
}

export function buzz(kind: 'light' | 'medium' | 'success' | 'error' = 'light') {
  if (Platform.OS === 'web' || !useApp.getState().settings.haptics) return;
  const run =
    kind === 'success'
      ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      : kind === 'error'
        ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
        : Haptics.impactAsync(kind === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
  void run.catch(() => undefined);
}
