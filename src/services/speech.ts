import * as Speech from 'expo-speech';

let speaking = false;
export function say(text: string) {
  try {
    if (speaking) {
      void Speech.stop();
      speaking = false;
      return;
    }
    speaking = true;
    const done = () => {
      speaking = false;
    };
    Speech.speak(text, { rate: 0.95, language: 'en-US', onDone: done, onStopped: done, onError: done });
  } catch {
    speaking = false;
  }
}
export function hush() {
  if (!speaking) return;
  speaking = false;
  try {
    void Speech.stop();
  } catch {
    // nothing was playing
  }
}
