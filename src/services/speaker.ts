import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

/** Plays short sounds on a phone or tablet. The web has its own version next to this file. */
const players = new Map<number, AudioPlayer>();

// Somebody's music is probably on. Play along with it, and stay quiet when the phone is on silent.
let ready = false;
const setUp = () => {
  if (ready) return;
  ready = true;
  void setAudioModeAsync({ interruptionMode: 'mixWithOthers', playsInSilentMode: false }).catch(() => undefined);
};

/** Metro hands out a number for a sound file here, and an address on the web. */
export function emit(source: number) {
  setUp();
  const old = players.get(source);
  if (!old) {
    const fresh = createAudioPlayer(source);
    players.set(source, fresh);
    fresh.play();
    return;
  }
  void Promise.resolve(old.seekTo(0)).then(() => old.play()).catch(() => undefined);
}

export function cut(source: number) {
  players.get(source)?.pause();
}

/** Nothing to do ahead of time on a phone: its sounds are files that open at once. */
export function warm(_sources: number[]) {}
