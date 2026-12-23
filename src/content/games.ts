import type { Biome } from '../theme/time';
import { sign } from '../theme/colors';

export type GameId = 'mix' | 'trivia' | 'truefalse' | 'riddles' | 'rather' | 'plates' | 'bingo' | 'alphabet' | 'marquee' | 'shapes' | 'daily' | 'visor' | 'overheat' | 'trunk' | 'ballpark' | 'signs' | 'cows';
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
  { id: 'trivia', name: 'Trivia', line: 'Pick the right exit', how: 'Four answers, one right exit. Choose the topics your car likes.', color: sign.blue, deep: sign.blueDeep, on: '#FFFFFF', biome: 'forest', kind: 'round', modes: ['solo', 'pass', 'reader', 'room'] },
  { id: 'truefalse', name: 'True or false', line: 'Swipe left or right', how: 'Swipe the card toward the road you believe.', color: sign.red, deep: sign.redDeep, on: '#FFFFFF', biome: 'desert', kind: 'round', modes: ['solo', 'pass', 'reader', 'room'] },
  { id: 'riddles', name: 'Campfire riddles', line: 'Read it slowly', how: 'Read the riddle out loud. Hints cost you miles.', color: sign.brown, deep: sign.brownDeep, on: '#FFF3DD', biome: 'forest', kind: 'round', modes: ['solo', 'pass', 'reader', 'room'] },
  { id: 'rather', name: 'Would you rather', line: 'Split the car', how: 'Two roads, no right answer. See who picks what.', color: sign.orange, deep: sign.orangeDeep, on: '#1A1F1D', biome: 'coast', kind: 'round', modes: ['pass', 'room'] },
  { id: 'plates', name: 'Plate hunt', line: 'Color in the map', how: 'Spot a license plate, tap it and fill the map. It keeps going for the whole trip.', color: sign.teal, deep: sign.tealDeep, on: '#FFFFFF', biome: 'coast', kind: 'lookout', modes: [] },
  { id: 'bingo', name: 'Road bingo', line: 'Eyes on the window', how: 'Tap what you spot. Four in a row wins.', color: sign.yellow, deep: sign.yellowDeep, on: '#1A1F1D', biome: 'plains', kind: 'lookout', modes: [] },
  { id: 'alphabet', name: 'A to Z', line: 'Find every letter', how: 'Find the letters in order on signs outside. First to shout claims it.', color: sign.lime, deep: sign.limeDeep, on: '#1A1F1D', biome: 'plains', kind: 'lookout', modes: [] },
  { id: 'marquee', name: 'Motel mix-up', line: 'Unscramble the sign', how: 'The wind got to the motel sign. Put the letters back.', color: '#2B3A67', deep: '#1B2547', on: '#FFFFFF', biome: 'desert', kind: 'round', modes: ['solo', 'pass'] },
  { id: 'shapes', name: 'Name that place', line: 'Know it by its outline', how: 'One outline, four states or provinces.', color: sign.pink, deep: sign.pinkDeep, on: '#1A1F1D', biome: 'plains', kind: 'round', modes: ['solo', 'pass', 'reader', 'room'] },
  { id: 'signs', name: 'Sign school', line: 'What does it mean?', how: 'Real road signs. Pick what each one is telling you.', color: '#FF9F1C', deep: '#C06E00', on: '#1A1F1D', biome: 'forest', kind: 'round', modes: ['solo', 'pass', 'reader', 'room'] },
  { id: 'ballpark', name: 'Ballpark', line: 'Closest guess wins', how: 'Every answer is a number. Drive your car to where you think it is. Nobody has to know it, just get close.', color: sign.greenLit, deep: sign.green, on: '#FFFFFF', biome: 'coast', kind: 'round', modes: ['solo', 'pass', 'room'] },
  { id: 'visor', name: 'Sun visor', line: 'Guess the word on your head', how: 'Hold the phone up like a sun visor. Everyone else sees the word and gives clues. Guess as many as you can in a minute.', color: '#6A3F9C', deep: '#47286C', on: '#FFFFFF', biome: 'desert', kind: 'party', modes: ['pass'], min: 2 },
  { id: 'overheat', name: 'Overheat', line: 'Name one before it blows', how: 'Say something that fits, then it’s the next person’s turn. Whoever is up when the engine boils over gets no miles.', color: '#3A4448', deep: '#20282B', on: '#FFFFFF', biome: 'desert', kind: 'party', modes: ['pass'], min: 2 },
  { id: 'trunk', name: 'Pack the trunk', line: 'Remember every last thing', how: 'Repeat everything in the trunk in the right order, then add one more. It gets silly fast.', color: '#8A5E3B', deep: '#5F3D23', on: '#FFFFFF', biome: 'plains', kind: 'party', modes: ['solo', 'pass'] },
  { id: 'cows', name: 'My cows', line: 'Left side against right side', how: 'Count the cows on your side of the road.', color: '#5E9E3F', deep: '#3E7227', on: '#FFFFFF', biome: 'plains', kind: 'lookout', modes: [] },
  { id: 'daily', name: 'Daily detour', line: 'Five questions, once a day', how: 'The same five questions for everyone today. It never uses fuel.', color: sign.orange, deep: sign.orangeDeep, on: '#1A1F1D', biome: 'desert', kind: 'round', modes: ['solo'] },
];

export const gameById = (id: GameId) => games.find((g) => g.id === id)!;
