import * as Haptics from 'expo-haptics';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { Platform } from 'react-native';
import { useApp } from '../state/store';

/** Sound and touch feedback. Every call is safe to make when sound or haptics are off. */
const sources = {
  tap: require('../../assets/sfx/tap.wav'),
  right: require('../../assets/sfx/right.wav'),
  wrong: require('../../assets/sfx/wrong.wav'),
  camper: require('../../assets/sfx/horn-camper.wav'),
  bug: require('../../assets/sfx/horn-bug.wav'),
  pickup: require('../../assets/sfx/horn-pickup.wav'),
  bus: require('../../assets/sfx/horn-bus.wav'),
  rig: require('../../assets/sfx/horn-rig.wav'),
  scooter: require('../../assets/sfx/horn-scooter.wav'),
  cone: require('../../assets/sfx/horn-cone.wav'),
  racer: require('../../assets/sfx/horn-racer.wav'),
  tick: require('../../assets/sfx/tick.wav'),
  win: require('../../assets/sfx/win.wav'),
  sticker: require('../../assets/sfx/sticker.wav'),
  roll: require('../../assets/sfx/roll.wav'),
  moo: require('../../assets/sfx/moo.wav'),
  blow: require('../../assets/sfx/blow.wav'),
} as const;

/** Honk is whatever horn is on your own car. */
export type Sound = keyof typeof sources | 'honk';
const players = new Map<keyof typeof sources, AudioPlayer>();

export function play(sound: Sound) {
  const { settings, me } = useApp.getState();
  if (!settings.sound) return;
  const name = sound === 'honk' ? (me.ride in sources ? me.ride : 'camper') : sound;
  try {
    let p = players.get(name);
    if (!p) {
      p = createAudioPlayer(sources[name]);
      players.set(name, p);
      p.play();
      return;
    }
    void Promise.resolve(p.seekTo(0)).then(() => p!.play()).catch(() => undefined);
  } catch {
    // A phone with no audio session still gets to play the game.
  }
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
