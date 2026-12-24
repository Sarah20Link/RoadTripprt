import { useCallback, useEffect, useRef, useState } from 'react';
import { thoughts } from '../content/chatter';
import { buzz, play } from '../services/feel';
import { useApp, type Player } from '../state/store';

/** Lets the cars on a screen talk, one at a time. Each tap brings the next thing on that car's mind, and it goes quiet again by itself. */
export function useTalk() {
  const [said, setSaid] = useState<{ who: string; line: string } | null>(null);
  const [hops, setHops] = useState<Record<string, number>>({});
  const minds = useRef<Record<string, string[]>>({});
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const hush = useCallback(() => {
    clearTimeout(timer.current);
    setSaid(null);
  }, []);
  const speak = useCallback((p: Player) => {
    if (!minds.current[p.id]?.length) minds.current[p.id] = thoughts(useApp.getState(), p);
    const line = minds.current[p.id].shift();
    if (!line) return;
    setSaid({ who: p.id, line });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSaid(null), 2600 + line.length * 55);
  }, []);
  /** A tap: honk, hop and talk. */
  const poke = useCallback((p: Player) => {
    play(p.ride);
    buzz('medium');
    setHops((h) => ({ ...h, [p.id]: (h[p.id] ?? 0) + 1 }));
    speak(p);
  }, [speak]);
  return { said, hops, speak, hush, poke };
}
