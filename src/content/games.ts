import type { Biome } from '../theme/time';
import { sign } from '../theme/colors';

export type GameId = 'mix' | 'trivia' | 'truefalse' | 'riddles' | 'rather' | 'plates' | 'bingo' | 'alphabet' | 'marquee' | 'shapes';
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
  /** Rounds have questions and use fuel; lookout games run for the whole trip and are free. */
  kind: 'round' | 'lookout';
  modes: PlayMode[];
};

export const games: Game[] = [
  { id: 'mix', name: 'Road trip quiz', line: 'A bit of everything', how: 'Trivia, true or false, riddles and puzzles, shuffled into one round.', color: sign.green, deep: sign.greenDeep, on: '#FFFFFF', biome: 'plains', kind: 'round', modes: ['solo', 'pass', 'reader', 'room'] },
  { id: 'trivia', name: 'Trivia', line: 'Pick the right exit', how: 'Four answers, one right exit. Choose the topics your car likes.', color: sign.blue, deep: sign.blueDeep, on: '#FFFFFF', biome: 'forest', kind: 'round', modes: ['solo', 'pass', 'reader', 'room'] },
  { id: 'truefalse', name: 'True or false', line: 'Swipe left or right', how: 'Swipe the card toward the road you believe.', color: sign.red, deep: sign.redDeep, on: '#FFFFFF', biome: 'desert', kind: 'round', modes: ['solo', 'pass', 'reader', 'room'] },
  { id: 'riddles', name: 'Campfire riddles', line: 'Read it slowly', how: 'Read the riddle out loud. Hints cost you miles.', color: sign.brown, deep: sign.brownDeep, on: '#FFF3DD', biome: 'forest', kind: 'round', modes: ['solo', 'pass', 'reader', 'room'] },
  { id: 'rather', name: 'Would you rather', line: 'Split the car', how: 'Two roads, no right answer. See who picks what.', color: sign.orange, deep: sign.orangeDeep, on: '#1A1F1D', biome: 'coast', kind: 'round', modes: ['pass', 'room'] },
  { id: 'plates', name: 'Plate hunt', line: 'Color in the map', how: 'Spot a license plate, tap it and fill the map. It keeps going for the whole trip.', color: sign.teal, deep: sign.tealDeep, on: '#FFFFFF', biome: 'coast', kind: 'lookout', modes: [] },
  { id: 'bingo', name: 'Road bingo', line: 'Eyes on the window', how: 'Tap what you spot. Four in a row wins.', color: sign.yellow, deep: sign.yellowDeep, on: '#1A1F1D', biome: 'plains', kind: 'lookout', modes: [] },
  { id: 'alphabet', name: 'A to Z', line: 'Find every letter', how: 'Find the letters in order on signs outside. First to shout claims it.', color: sign.lime, deep: sign.limeDeep, on: '#1A1F1D', biome: 'plains', kind: 'lookout', modes: [] },
  { id: 'marquee', name: 'Motel mix-up', line: 'Unscramble the sign', how: 'The wind got to the motel sign. Put the letters back.', color: '#2B3A67', deep: '#1B2547', on: '#FFFFFF', biome: 'desert', kind: 'round', modes: ['solo', 'pass'] },
  { id: 'shapes', name: 'Name that place', line: 'Know it by its outline', how: 'One outline, four states or provinces.', color: sign.pink, deep: sign.pinkDeep, on: '#1A1F1D', biome: 'plains', kind: 'round', modes: ['solo', 'pass', 'reader', 'room'] },
];

export const gameById = (id: GameId) => games.find((g) => g.id === id)!;
