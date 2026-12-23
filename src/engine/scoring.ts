import type { Card, NumberCard } from './cards';

/** Points are miles. */
export const RIGHT = 10;
export const TRICKY = 20;
export const HINT_COST = 5;
export const STREAK_AT = 3;
export const STREAK_BONUS = 5;
export const SPEED_MAX = 10;
export const VOTE = 5;
export const CLOSEST = 5;

/** Guesses travel as a number of steps from the start of the line, so they are whole numbers like any other pick. */
export const steps = (c: NumberCard) => Math.round((c.max - c.min) / c.step);
export const valueAt = (c: NumberCard, pick: number) => Number((c.min + pick * c.step).toFixed(4));
/** How far off a guess is, as a share of the whole line. */
export const offBy = (c: NumberCard, pick: number) => Math.abs(valueAt(c, pick) - c.answer) / (c.max - c.min);
export const BULLSEYE = 0.02;
const ballpark = (off: number) => (off <= BULLSEYE ? 20 : off <= 0.06 ? 15 : off <= 0.12 ? 10 : off <= 0.2 ? 5 : 0);

/** Right, wrong, or null where there is no right answer. A number counts as right when it is close. */
export function judge(card: Card, pick: number | null | undefined): boolean | null {
  if (card.kind === 'rather') return null;
  if (pick === null || pick === undefined) return false;
  if (card.kind === 'number') return offBy(card, pick) <= 0.12;
  return 'correct' in card && pick === card.correct;
}

/** Everyone who was nearest. A tie pays them all. */
export function nearest(card: NumberCard, picks: Record<string, number>): string[] {
  const all = Object.entries(picks).map(([id, p]) => [id, offBy(card, p)] as const);
  const best = Math.min(...all.map(([, off]) => off));
  return all.length > 1 ? all.filter(([, off]) => off === best).map(([id]) => id) : [];
}

type Answer = { right: boolean; hints?: number; streak: number; speed?: number; /** For number cards. */ pick?: number; closest?: boolean; /** The last lap pays double. */ double?: boolean };

export function milesFor(card: Card, r: Answer): number {
  if (card.kind === 'rather') return VOTE;
  const times = r.double ? 2 : 1;
  const streak = r.streak >= STREAK_AT ? STREAK_BONUS : 0;
  if (card.kind === 'number') {
    if (r.pick === undefined) return 0;
    return (ballpark(offBy(card, r.pick)) + (r.closest ? CLOSEST : 0) + (r.right ? streak : 0)) * times;
  }
  if (!r.right) return 0;
  const tricky = card.kind === 'riddle' || card.kind === 'word';
  const base = tricky ? Math.max(HINT_COST, TRICKY - HINT_COST * (r.hints ?? 0)) : RIGHT;
  return (base + streak + Math.round(SPEED_MAX * Math.min(1, Math.max(0, r.speed ?? 0)))) * times;
}

/** 1955 stays 1955, but 2800 gets its comma. */
export const numberText = (c: NumberCard, value: number) => `${c.plain ? value : value.toLocaleString('en-US', { maximumFractionDigits: 1 })}${c.unit ? ` ${c.unit}` : ''}`;
