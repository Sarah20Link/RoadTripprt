import type { TopperId } from '../art/Topper';
import type { RideId } from '../art/Vehicle';
import { hash } from '../engine/rng';
import type { Player } from '../state/store';
import type { PaintId } from '../theme/colors';
import type { Biome } from '../theme/time';

/** One scoreboard for a whole drive. Every game adds to it until somebody taps "We made it". */
export type Trip = {
  id: string;
  to: string;
  biome: Biome;
  startedAt: number;
  rounds: number;
  /** All three are kept by player id. Spots are plates and letters seen out of the window. */
  miles: Record<string, number>;
  right: Record<string, number>;
  spots: Record<string, number>;
  /** Funny and lovely things people said on the way. */
  quotes?: Quote[];
};
export type Quote = { text: string; by: string; at: number };
export const QUOTE_MAX = 90;
export const emptyTrip = (id: string, to: string, biome: Biome): Trip => ({ id, to, biome, startedAt: Date.now(), rounds: 0, miles: {}, right: {}, spots: {} });

export type Rider = { name: string; ride: RideId; paint: PaintId; top?: TopperId; miles: number; award: string };
/** What is left of a trip when it is over. It keeps its own copy of everyone, so it never changes later. */
export type Postcard = { id: string; to: string; biome: Biome; startedAt: number; endedAt: number; rounds: number; riders: Rider[]; quotes?: Quote[] };

const fun = ['Snack captain', 'Best co-pilot', 'Mood maker', 'Chief navigator', 'Loudest guesser', 'Window seat hero', 'Playlist boss', 'Nap champion', 'Joke department'];

/** Everybody goes home with something. */
export function awardsFor(trip: Trip, riders: Player[]): Rider[] {
  const given = new Map<string, string>();
  const top = (score: Record<string, number>, award: string) => {
    const best = riders.filter((r) => !given.has(r.id) && (score[r.id] ?? 0) > 0).sort((a, b) => (score[b.id] ?? 0) - (score[a.id] ?? 0))[0];
    if (best) given.set(best.id, award);
  };
  top(trip.miles, 'Trip champion');
  top(trip.right, 'Big brain');
  top(trip.spots, 'Eagle eye');
  let k = hash(trip.id) % fun.length;
  riders.forEach((r) => {
    if (!given.has(r.id)) given.set(r.id, fun[k++ % fun.length]);
  });
  return riders
    .map((r) => ({ name: r.name || 'Me', ride: r.ride, paint: r.paint, top: r.top, miles: trip.miles[r.id] ?? 0, award: given.get(r.id)! }))
    .sort((a, b) => b.miles - a.miles);
}

/** Day 1 is the day you left. */
export const tripDay = (from: number, to = Date.now()) => {
  const start = new Date(from).setHours(0, 0, 0, 0);
  const end = new Date(to).setHours(0, 0, 0, 0);
  return Math.max(1, Math.round((end - start) / 86_400_000) + 1);
};

export const scenes: { id: Biome; name: string }[] = [
  { id: 'plains', name: 'Country' },
  { id: 'desert', name: 'Desert' },
  { id: 'forest', name: 'Mountains' },
  { id: 'coast', name: 'Beach' },
];
