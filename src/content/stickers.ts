import type { Stats } from '../state/store';
import { regions } from './regions.data';
import { ROUTE_TOTAL } from './route';

/** Achievements are bumper stickers. Each has a rule that reads only saved totals. */
type Earned = {
  miles: number;
  stats: Stats;
  crew: unknown[];
  plates: Record<string, unknown>;
};

export const stickers = [
  { id: 'first', name: 'Out of the driveway', how: 'Finish your first round', test: (s: Earned) => s.stats.rounds >= 1 },
  { id: 'crew', name: 'Car pool', how: 'Add two friends to your crew', test: (s: Earned) => s.crew.length >= 2 },
  { id: 'hundred', name: 'First 100', how: 'Earn 100 miles', test: (s: Earned) => s.miles >= 100 },
  { id: 'streak', name: 'Green wave', how: 'Get 7 right in a row', test: (s: Earned) => s.stats.bestStreak >= 7 },
  { id: 'perfect', name: 'No wrong turns', how: 'Finish a round with every answer right', test: (s: Earned) => s.stats.perfect >= 1 },
  { id: 'campfire', name: 'Campfire legend', how: 'Solve 10 riddles without a hint', test: (s: Earned) => s.stats.riddlesNoHint >= 10 },
  { id: 'bingo', name: 'Eagle eye', how: 'Get a bingo', test: (s: Earned) => s.stats.bingos >= 1 },
  { id: 'plates10', name: 'Plate spotter', how: 'Spot 10 different plates', test: (s: Earned) => Object.keys(s.plates).length >= 10 },
  { id: 'north', name: 'Northern lights', how: 'Spot a plate from any Canadian territory', test: (s: Earned) => ['YT', 'NT', 'NU'].some((c) => c in s.plates) },
  { id: 'islands', name: 'How did it get here', how: 'Spot a Hawaii plate', test: (s: Earned) => 'HI' in s.plates },
  { id: 'alphabet', name: 'A to Z', how: 'Find the whole alphabet', test: (s: Earned) => s.stats.alphabets >= 1 },
  { id: 'night', name: 'Night owl', how: 'Finish 3 rounds after 8 pm', test: (s: Earned) => s.stats.nightRounds >= 3 },
  { id: 'convoy', name: 'Convoy', how: 'Finish a round on connected phones', test: (s: Earned) => s.stats.roomRounds >= 1 },
  { id: 'thousand', name: 'Four digits', how: 'Earn 1,000 miles', test: (s: Earned) => s.miles >= 1000 },
  { id: 'allplates', name: 'Every last one', how: `Spot all ${regions.length} plates`, test: (s: Earned) => Object.keys(s.plates).length >= regions.length },
  { id: 'coast', name: 'Coast to coast', how: 'Reach Santa Monica', test: (s: Earned) => s.miles >= ROUTE_TOTAL },
] as const;

export type StickerId = (typeof stickers)[number]['id'];
export const earnedStickers = (s: Earned): StickerId[] => stickers.filter((x) => x.test(s)).map((x) => x.id);
