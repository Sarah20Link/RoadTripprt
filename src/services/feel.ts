import * as Haptics from 'expo-haptics';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { Platform } from 'react-native';
import { useApp } from '../state/store';

/** Sound and touch feedback. Every call is safe to make when sound or haptics are off. */
const sources = {
  tap: require('../../assets/sfx/tap.wav'),
  right: require('../../assets/sfx/right.wav'),
  wrong: require('../../assets/sfx/wrong.wav'),
  honk: require('../../assets/sfx/honk.wav'),
  tick: require('../../assets/sfx/tick.wav'),
  win: require('../../assets/sfx/win.wav'),
  sticker: require('../../assets/sfx/sticker.wav'),
  roll: require('../../assets/sfx/roll.wav'),
  moo: require('../../assets/sfx/moo.wav'),
  blow: require('../../assets/sfx/blow.wav'),
} as const;

export type Sound = keyof typeof sources;
const players = new Map<Sound, AudioPlayer>();

export function play(name: Sound) {
  if (!useApp.getState().settings.sound) return;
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
