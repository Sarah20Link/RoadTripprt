import { useState } from 'react';
import { everyone, useApp, type Player } from '../state/store';
import type { Tally } from './round/Results';

/** The people in a party game, fixed for as long as it lasts. */
export function useParty(ids: string[]): Player[] {
  const [players] = useState(() => {
    const s = useApp.getState();
    const all = everyone(s);
    const list = ids.map((id) => all.find((p) => p.id === id)).filter((p): p is Player => !!p);
    return list.length ? list : [s.me];
  });
  return players;
}

/** Party games only count miles. There are no questions to get right. */
export const partyTally = (players: Player[], miles: Record<string, number>, best: Partial<Tally> = {}): Tally => {
  const zero = Object.fromEntries(players.map((p) => [p.id, 0]));
  return { miles: { ...zero, ...miles }, right: zero, streak: zero, best: 0, answered: 0, noHintRiddles: 0, signs: 0, bullseyes: 0, ...best };
};
