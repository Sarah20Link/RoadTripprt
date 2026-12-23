/** Motel mix-up: the answer in capitals, and the clue painted under the sign. */
export type Word = { id: string; a: string; clue: string };
const rows: [string, string][] = [
  ['VACANCY', 'What a tired driver hopes the sign says'], ['HIGHWAY', 'You are on one'], ['DINER', 'Pie, coffee, a booth by the window'], ['CANYON', 'A very grand hole'],
  ['SUNSET', 'Best seen through the windshield'], ['PICNIC', 'Lunch, but on a blanket'], ['TUNNEL', 'Hold your breath'], ['BRIDGE', 'It gets you over the river'],
  ['SUITCASE', 'Sit on it to close it'], ['POSTCARD', 'Wish you were here'], ['PANCAKE', 'Comes in a stack'], ['CACTUS', 'Do not hug it'],
  ['TRAILER', 'It follows you everywhere'], ['COMPASS', 'It always knows where north is'], ['CAMPFIRE', 'Marshmallows required'], ['DETOUR', 'Not the way you planned'],
  ['HOTEL', 'Tiny soaps live here'], ['TICKET', 'You need one, or you get one'], ['DESERT', 'Hot, dry and missing an S'], ['MOUNTAIN', 'Your ears may pop'],
  ['BACKPACK', 'Luggage with straps'], ['AIRPORT', 'Shoes off, laptops out'], ['WAFFLE', 'Syrup collects in the squares'], ['CARAVAN', 'A bedroom on wheels'],
  ['LAGOON', 'Calm blue water'], ['PASSPORT', 'The photo is always bad'], ['SEATBELT', 'Click'], ['MILKSHAKE', 'Two straws, please'],
  ['HARBOR', 'Where the boats park'], ['GLACIER', 'A river in slow motion'], ['PRAIRIE', 'Grass all the way to the sky'], ['ORCHARD', 'Pick your own'],
  ['FERRY', 'Your car goes on a boat'], ['LIGHTHOUSE', 'Ships look out for it'], ['VOLCANO', 'A mountain with a temper'], ['JUNCTION', 'Decisions, decisions'],
];
export const words: Word[] = rows.map(([a, clue], i) => ({ id: `wo${i + 1}`, a, clue }));
