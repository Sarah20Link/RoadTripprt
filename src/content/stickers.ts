import type { Stats } from '../state/store';
import { games } from './games';
import { regions } from './regions.data';
import { ROUTE_TOTAL, souvenirsAt } from './route';

/** Achievements are bumper stickers. Each has a rule that reads only saved totals. */
type Earned = {
  miles: number;
  stats: Stats;
  crew: unknown[];
  plates: Record<string, unknown>;
  daily: { best: number };
  postcards: { quotes?: unknown[] }[];
  trip: { quotes?: unknown[] } | null;
  slow: number;
  waves: number;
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
  { id: 'detour', name: 'Worth the detour', how: 'Take the daily detour 7 days in a row', test: (s: Earned) => s.daily.best >= 7 },
  { id: 'signs', name: 'Top of the class', how: 'Get 25 road signs right', test: (s: Earned) => s.stats.signs >= 25 },
  { id: 'ballpark', name: 'Bullseye', how: 'Hit a Ballpark number almost exactly', test: (s: Earned) => s.stats.bullseyes >= 1 },
  { id: 'visor', name: 'Mind reader', how: 'Guess 8 words in one Sun visor turn', test: (s: Earned) => s.stats.visorBest >= 8 },
  { id: 'trunk', name: 'Fully packed', how: 'Remember 10 things in Pack the trunk', test: (s: Earned) => s.stats.trunkBest >= 10 },
  { id: 'cows', name: 'Cattle baron', how: 'Get a side to 100 in My cows', test: (s: Earned) => s.stats.cowWins >= 1 },
  { id: 'tour', name: 'Full tour', how: 'Play every quiz, puzzle and party game', test: (s: Earned) => games.every((g) => g.kind === 'lookout' || g.id === 'daily' || (s.stats.byGame[g.id] ?? 0) > 0) },
  { id: 'trip', name: 'We made it', how: 'Finish a trip', test: (s: Earned) => s.postcards.length >= 1 },
  { id: 'quotes', name: 'Write that down', how: 'Keep 3 things people said on a trip', test: (s: Earned) => [s.trip, ...s.postcards].some((t) => (t?.quotes?.length ?? 0) >= 3) },
  { id: 'slow', name: 'Good company', how: 'Talk through 10 questions in the Slow lane', test: (s: Earned) => s.slow >= 10 },
  { id: 'shelf', name: 'Pack rat', how: 'Bring home 8 souvenirs', test: (s: Earned) => souvenirsAt(s.miles).length >= 8 },
  { id: 'wave', name: 'Friendly wave', how: 'Say hi to an animal by the road on 5 days', test: (s: Earned) => s.waves >= 5 },
] as const;

export type StickerId = (typeof stickers)[number]['id'];
export const earnedStickers = (s: Earned): StickerId[] => stickers.filter((x) => x.test(s)).map((x) => x.id);
