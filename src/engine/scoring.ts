import type { Card } from './cards';

/** Points are miles. */
export const RIGHT = 10;
export const TRICKY = 20;
export const HINT_COST = 5;
export const STREAK_AT = 3;
export const STREAK_BONUS = 5;
export const SPEED_MAX = 10;
export const VOTE = 5;

export function milesFor(card: Card, r: { right: boolean; hints?: number; streak: number; speed?: number }): number {
  if (card.kind === 'rather') return VOTE;
  if (!r.right) return 0;
  const tricky = card.kind === 'riddle' || card.kind === 'word';
  const base = tricky ? Math.max(HINT_COST, TRICKY - HINT_COST * (r.hints ?? 0)) : RIGHT;
  const streak = r.streak >= STREAK_AT ? STREAK_BONUS : 0;
  return base + streak + Math.round(SPEED_MAX * Math.min(1, Math.max(0, r.speed ?? 0)));
}
