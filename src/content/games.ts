import type { Biome } from '../theme/time';
import { sign } from '../theme/colors';

export type GameId = 'mix' | 'trivia' | 'truefalse' | 'riddles' | 'rather' | 'plates' | 'bingo' | 'alphabet' | 'marquee' | 'shapes' | 'daily' | 'visor' | 'overheat' | 'trunk' | 'ballpark' | 'signs' | 'cows' | 'slowlane';
export type PlayMode = 'solo' | 'pass' | 'reader' | 'room';

export type Game = {
  id: GameId;
  name: string;
  line: string;
  how: string;
  color: string;
  deep: string;
  /** Text color that stays readable on `color`. */
  on: string;
  biome: Biome;
  /** Rounds have questions and use fuel. Party games use fuel too but have a screen of their own. Lookout games run for the whole trip and are free. */
  kind: 'round' | 'party' | 'lookout';
  /** Fewest people in the car. */
  min?: number;
  modes: PlayMode[];
};

export const games: Game[] = [
  { id: 'mix', name: 'Road trip quiz', line: 'A bit of everything', how: 'Trivia, true or false, riddles and puzzles, shuffled into one round. The last lap pays double.', color: sign.green, deep: sign.greenDeep, on: '#FFFFFF', biome: 'plains', kind: 'round', modes: ['solo', 'pass', 'reader', 'room'] },
  { id: 'trivia', name: 'Trivia', line: 'Four answers, one is right', how: 'Four answers, one right exit. Pick your car’s topics under Round options.', color: sign.blue, deep: sign.blueDeep, on: '#FFFFFF', biome: 'forest', kind: 'round', modes: ['solo', 'pass', 'reader', 'room'] },
  { id: 'truefalse', name: 'True or false', line: 'Swipe left or right', how: 'Swipe the card toward the road you believe.', color: sign.red, deep: sign.redDeep, on: '#FFFFFF', biome: 'desert', kind: 'round', modes: ['solo', 'pass', 'reader', 'room'] },
  { id: 'riddles', name: 'Campfire riddles', line: 'Solve it out loud', how: 'Read the riddle out loud. Hints cost you miles.', color: sign.brown, deep: sign.brownDeep, on: '#FFF3DD', biome: 'forest', kind: 'round', modes: ['solo', 'pass', 'reader', 'room'] },
  { id: 'rather', name: 'Would you rather', line: 'Two choices, pick one', how: 'Two roads, no right answer. See who picks what.', color: sign.orange, deep: sign.orangeDeep, on: '#1A1F1D', biome: 'coast', kind: 'round', modes: ['pass', 'room'], min: 2 },
  { id: 'plates', name: 'Plate hunt', line: 'Spot license plates', how: 'Spot a license plate, tap it and fill the map. It keeps going for the whole trip.', color: sign.teal, deep: sign.tealDeep, on: '#FFFFFF', biome: 'coast', kind: 'lookout', modes: [] },
  { id: 'bingo', name: 'Road bingo', line: 'Spot four in a row', how: 'Tap what you spot. Four in a row wins.', color: sign.yellow, deep: sign.yellowDeep, on: '#1A1F1D', biome: 'plains', kind: 'lookout', modes: [] },
  { id: 'alphabet', name: 'A to Z', line: 'Find letters on signs', how: 'Find the letters in order on signs outside. First to shout claims it.', color: sign.lime, deep: sign.limeDeep, on: '#1A1F1D', biome: 'plains', kind: 'lookout', modes: [] },
  { id: 'marquee', name: 'Motel mix-up', line: 'Unscramble the word', how: 'The wind got to the motel sign. Put the letters back.', color: '#2B3A67', deep: '#1B2547', on: '#FFFFFF', biome: 'desert', kind: 'round', modes: ['solo', 'pass'] },
  { id: 'shapes', name: 'Name that place', line: 'Know it by its shape', how: 'One outline, four states or provinces.', color: sign.pink, deep: sign.pinkDeep, on: '#1A1F1D', biome: 'plains', kind: 'round', modes: ['solo', 'pass', 'reader', 'room'] },
  { id: 'signs', name: 'Sign school', line: 'What does the sign mean?', how: 'Real road signs. Pick what each one is telling you.', color: '#FF9F1C', deep: '#C06E00', on: '#1A1F1D', biome: 'forest', kind: 'round', modes: ['solo', 'pass', 'reader', 'room'] },
  { id: 'ballpark', name: 'Ballpark', line: 'Closest guess wins', how: 'Every answer is a number. Drive your car to where you think it is. Nobody has to know it, just get close.', color: sign.greenLit, deep: sign.green, on: '#FFFFFF', biome: 'coast', kind: 'round', modes: ['solo', 'pass', 'room'] },
  { id: 'visor', name: 'Sun visor', line: 'Guess the hidden word', how: 'Hold the phone up like a sun visor. Everyone else sees the word and gives clues. Guess as many as you can in a minute.', color: '#6A3F9C', deep: '#47286C', on: '#FFFFFF', biome: 'desert', kind: 'party', modes: ['pass'], min: 2 },
  { id: 'overheat', name: 'Overheat', line: 'Answer before time is up', how: 'Say something that fits, then it’s the next person’s turn. Whoever is up when the engine boils over gets no miles.', color: '#3A4448', deep: '#20282B', on: '#FFFFFF', biome: 'desert', kind: 'party', modes: ['pass'], min: 2 },
  { id: 'trunk', name: 'Pack the trunk', line: 'Remember what’s packed', how: 'Repeat everything in the trunk in the right order, then add one more. It gets silly fast.', color: '#8A5E3B', deep: '#5F3D23', on: '#FFFFFF', biome: 'plains', kind: 'party', modes: ['solo', 'pass'] },
  { id: 'cows', name: 'My cows', line: 'Count cows on your side', how: 'Count the cows on your side of the road.', color: '#5E9E3F', deep: '#3E7227', on: '#FFFFFF', biome: 'plains', kind: 'lookout', modes: [] },
  { id: 'slowlane', name: 'Slow lane', line: 'No score, just good talk', how: 'One question at a time for the people in the car. Nobody wins and nobody is in a hurry.', color: '#31507A', deep: '#1E3452', on: '#FFFFFF', biome: 'forest', kind: 'lookout', modes: [] },
  { id: 'daily', name: 'Daily detour', line: 'Five questions, once a day', how: 'The same five questions for everyone today. It never uses fuel.', color: sign.orange, deep: sign.orangeDeep, on: '#1A1F1D', biome: 'desert', kind: 'round', modes: ['solo'] },
];

/** How the games stand along the home road, and in the list of all games. */
export const signposts: { title: string; ids: GameId[]; free?: boolean }[] = [
  { title: 'Quiz games', ids: ['trivia', 'truefalse', 'riddles', 'rather', 'ballpark'] },
  { title: 'Party games', ids: ['visor', 'overheat', 'trunk', 'slowlane'] },
  { title: 'Out the window', ids: ['plates', 'bingo', 'alphabet', 'cows'], free: true },
  { title: 'Puzzles', ids: ['marquee', 'shapes', 'signs'] },
];

const lookouts = { plates: 'Plates', bingo: 'Bingo', alphabet: 'Alphabet', cows: 'Cows', slowlane: 'SlowLane' } as const;
/** Lookout games open straight away. The rest are set up first. */
export const openGame = (id: GameId, go: (name: string, params?: object) => void) => go(id in lookouts ? lookouts[id as 'plates'] : 'Setup', { game: id });

export const gameById = (id: GameId) => games.find((g) => g.id === id)!;
