import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { TopperId } from '../art/Topper';
import type { RideId } from '../art/Vehicle';
import type { GameId, PlayMode } from '../content/games';
import { freshCard } from '../content/bingo';
import { awardsFor, emptyTrip, QUOTE_MAX, type Postcard, type Trip } from '../content/trip';
import { earnedStickers, type StickerId } from '../content/stickers';
import type { PaintId } from '../theme/colors';
import type { Biome } from '../theme/time';

export type Player = { id: string; name: string; ride: RideId; paint: PaintId; /** What is tied to the roof. */ top?: TopperId; /** Little ones get easier questions when it is their turn. */ kid?: boolean };
export type PlanId = 'free' | 'noads' | 'unlimited';
export type Account = { provider: 'apple' | 'google' | 'email'; label: string };

/** Rounds in a full free tank. The tank refills at midnight. */
export const TANK = 5;

export type Stats = {
  rounds: number;
  answered: number;
  right: number;
  bestStreak: number;
  byGame: Partial<Record<GameId, number>>;
  crewRounds: number;
  roomRounds: number;
  nightRounds: number;
  perfect: number;
  riddlesNoHint: number;
  bingos: number;
  alphabets: number;
  signs: number;
  bullseyes: number;
  visorBest: number;
  trunkBest: number;
  cowWins: number;
};

export type HistoryItem = { at: number; game: GameId; mode: PlayMode; miles: number; players: { name: string; miles: number }[] };

/** One player's part of a round, as it goes on the trip scoreboard. */
export type Lane = { id: string; name: string; miles: number; right: number };
type Finished = {
  game: GameId; mode: PlayMode; miles: number; answered: number; right: number; bestStreak: number; noHintRiddles: number; perfect: boolean; players: Lane[]; qids: string[];
  signs?: number; bullseyes?: number; visorBest?: number; trunkBest?: number;
};

/** What spotting something out of the window is worth. */
export const PLATE_MILES = 5;
export const LETTER_MILES = 2;
export const HERD = 100;
export const WAVE_MILES = 2;

export type Data = {
  onboarded: boolean;
  /** Has seen, or skipped, the tour of the home road. */
  toured: boolean;
  /** Keeps topics and length open on the page before a game, for people who like to set them. */
  moreOpen: boolean;
  me: Player;
  account: Account | null;
  crew: Player[];
  driverId: string | null;
  riding: string[];
  plan: PlanId;
  fuel: { day: string; used: number; bonus: number };
  miles: number;
  stats: Stats;
  stickers: Partial<Record<StickerId, number>>;
  plates: Record<string, { by: string; at: number }>;
  bingo: { card: string[]; marks: number[]; won: boolean };
  alphabet: { claims: string[]; startedAt: number | null };
  cows: { herd: [number, number]; sides: Record<string, 0 | 1>; undo: [number, number][]; won: 0 | 1 | null };
  daily: { last: string; streak: number; best: number; days: string[]; right: number };
  trip: Trip | null;
  postcards: Postcard[];
  /** Miles already celebrated, so every town on Route 66 gets one welcome. */
  arrived: number;
  /** How many Slow lane questions have come up. */
  slow: number;
  /** The day you last said hi to the animal by the road, and how often you have. */
  waved: string;
  waves: number;
  seen: string[];
  history: HistoryItem[];
  settings: { light: 'auto' | 'day' | 'dusk' | 'night'; sound: boolean; haptics: boolean; readAloud: boolean; units: 'mi' | 'km' };
};

type Actions = {
  set: (patch: Partial<Data>) => void;
  setMe: (patch: Partial<Player>) => void;
  setSettings: (patch: Partial<Data['settings']>) => void;
  addCrew: (p: Omit<Player, 'id'>) => Player;
  updateCrew: (id: string, patch: Partial<Player>) => void;
  removeCrew: (id: string) => void;
  toggleRiding: (id: string) => void;
  burnFuel: () => void;
  addFuel: () => void;
  bank: (r: Finished) => StickerId[];
  setHerd: (side: 0 | 1, change: 'cow' | 'barn' | 'burger') => { won: boolean; stickers: StickerId[] };
  undoHerd: () => void;
  swapSide: (id: string, side: 0 | 1) => void;
  resetCows: () => void;
  startTrip: (to: string, biome: Biome) => void;
  finishTrip: () => Postcard | null;
  dropPostcard: (id: string) => void;
  addQuote: (text: string, by: string) => StickerId[];
  dropQuote: (at: number) => void;
  nextSlow: () => StickerId[];
  wave: () => StickerId[];
  markPlate: (code: string, by: string | null) => StickerId[];
  markBingo: (i: number) => { line: boolean; stickers: StickerId[] };
  newBingo: () => void;
  claimLetter: (by: string) => StickerId[];
  undoLetter: () => void;
  resetAlphabet: () => void;
  resetPlates: () => void;
  reset: () => void;
};

const newId = () => Math.random().toString(36).slice(2, 10);
export const dayName = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export const today = () => {
  return dayName(new Date());
};
export const yesterday = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dayName(d);
};

const emptyStats: Stats = { rounds: 0, answered: 0, right: 0, bestStreak: 0, byGame: {}, crewRounds: 0, roomRounds: 0, nightRounds: 0, perfect: 0, riddlesNoHint: 0, bingos: 0, alphabets: 0, signs: 0, bullseyes: 0, visorBest: 0, trunkBest: 0, cowWins: 0 };

const start = (): Data => ({
  onboarded: false,
  toured: false,
  moreOpen: false,
  me: { id: 'me', name: '', ride: 'camper', paint: 'red' },
  account: null,
  crew: [],
  driverId: null,
  riding: ['me'],
  plan: 'free',
  fuel: { day: today(), used: 0, bonus: 0 },
  miles: 0,
  stats: emptyStats,
  stickers: {},
  plates: {},
  bingo: { card: freshCard(), marks: [], won: false },
  alphabet: { claims: [], startedAt: null },
  cows: { herd: [0, 0], sides: {}, undo: [], won: null },
  daily: { last: '', streak: 0, best: 0, days: [], right: 0 },
  trip: null,
  postcards: [],
  arrived: 0,
  slow: 0,
  waved: '',
  waves: 0,
  seen: [],
  history: [],
  settings: { light: 'auto', sound: true, haptics: true, readAloud: false, units: 'mi' },
});

export const BINGO_LINES = [
  [0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15],
  [0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15],
  [0, 5, 10, 15], [3, 6, 9, 12],
];
export const bingoLine = (marks: number[]) => BINGO_LINES.find((l) => l.every((i) => marks.includes(i)));

/** Broken or blocked storage means a fresh start, never an app that waits on a blank screen forever. */
const safeStorage = {
  async getItem(key: string) {
    try {
      const raw = await AsyncStorage.getItem(key);
      if (raw) JSON.parse(raw);
      return raw;
    } catch {
      return null;
    }
  },
  setItem: async (key: string, value: string) => AsyncStorage.setItem(key, value).catch(() => undefined),
  removeItem: async (key: string) => AsyncStorage.removeItem(key).catch(() => undefined),
};

export const useApp = create<Data & Actions>()(
  persist(
    (set, get) => {
      /** Adds any sticker the new totals have earned and returns the fresh ones. */
      const award = (): StickerId[] => {
        const s = get();
        const fresh = earnedStickers(s).filter((id) => !s.stickers[id]);
        if (fresh.length) set({ stickers: { ...s.stickers, ...Object.fromEntries(fresh.map((id) => [id, Date.now()])) } });
        return fresh;
      };
      /** Puts miles, right answers and things spotted on the trip scoreboard, if there is a trip on. */
      const credit = (id: string, add: { miles?: number; right?: number; spots?: number }) => {
        const trip = get().trip;
        if (!trip) return;
        const bump = (key: 'miles' | 'right' | 'spots') => ({ ...trip[key], [id]: Math.max(0, (trip[key][id] ?? 0) + (add[key] ?? 0)) });
        set({ trip: { ...trip, miles: bump('miles'), right: bump('right'), spots: bump('spots') } });
      };
      return {
        ...start(),
        set: (patch) => set(patch),
        setMe: (patch) => set({ me: { ...get().me, ...patch } }),
        setSettings: (patch) => set({ settings: { ...get().settings, ...patch } }),
        addCrew: (p) => {
          const player = { ...p, id: newId() };
          set({ crew: [...get().crew, player], riding: [...get().riding, player.id] });
          award();
          return player;
        },
        updateCrew: (id, patch) => set({ crew: get().crew.map((c) => (c.id === id ? { ...c, ...patch } : c)) }),
        removeCrew: (id) =>
          set({
            crew: get().crew.filter((c) => c.id !== id),
            riding: get().riding.filter((r) => r !== id),
            driverId: get().driverId === id ? null : get().driverId,
          }),
        toggleRiding: (id) => {
          const riding = get().riding;
          set({ riding: riding.includes(id) ? riding.filter((r) => r !== id) : [...riding, id] });
        },
        burnFuel: () => {
          const f = get().fuel;
          const day = today();
          set({ fuel: f.day === day ? { ...f, used: f.used + 1 } : { day, used: 1, bonus: 0 } });
        },
        addFuel: () => {
          const f = get().fuel;
          const day = today();
          set({ fuel: f.day === day ? { ...f, bonus: f.bonus + 1 } : { day, used: 0, bonus: 1 } });
        },
        bank: (r) => {
          const s = get();
          const hour = new Date().getHours();
          set({
            miles: s.miles + r.miles,
            stats: {
              ...s.stats,
              rounds: s.stats.rounds + 1,
              answered: s.stats.answered + r.answered,
              right: s.stats.right + r.right,
              bestStreak: Math.max(s.stats.bestStreak, r.bestStreak),
              byGame: { ...s.stats.byGame, [r.game]: (s.stats.byGame[r.game] ?? 0) + 1 },
              crewRounds: s.stats.crewRounds + (r.players.length > 1 && r.mode !== 'room' ? 1 : 0),
              roomRounds: s.stats.roomRounds + (r.mode === 'room' ? 1 : 0),
              nightRounds: s.stats.nightRounds + (hour >= 20 || hour < 5 ? 1 : 0),
              perfect: s.stats.perfect + (r.perfect ? 1 : 0),
              riddlesNoHint: s.stats.riddlesNoHint + r.noHintRiddles,
              signs: s.stats.signs + (r.signs ?? 0),
              bullseyes: s.stats.bullseyes + (r.bullseyes ?? 0),
              visorBest: Math.max(s.stats.visorBest, r.visorBest ?? 0),
              trunkBest: Math.max(s.stats.trunkBest, r.trunkBest ?? 0),
            },
            seen: [...s.seen, ...r.qids].slice(-600),
            history: [{ at: Date.now(), game: r.game, mode: r.mode, miles: r.miles, players: r.players.map(({ name, miles }) => ({ name, miles })) }, ...s.history].slice(0, 30),
          });
          if (r.game === 'daily' && s.daily.last !== today()) {
            const streak = s.daily.last === yesterday() ? s.daily.streak + 1 : 1;
            set({ daily: { last: today(), streak, best: Math.max(s.daily.best, streak), days: [...s.daily.days, today()].slice(-40), right: r.right } });
          }
          if (s.trip) {
            // Other people in a shared game are on trips of their own.
            const ours = new Set(everyone(s).map((p) => p.id));
            r.players.filter((p) => ours.has(p.id)).forEach((p) => credit(p.id, p));
            const trip = get().trip!;
            set({ trip: { ...trip, rounds: trip.rounds + 1 } });
          }
          return award();
        },
        markPlate: (code, by) => {
          const plates = { ...get().plates };
          const old = plates[code];
          if (by === null) delete plates[code];
          else plates[code] = { by, at: Date.now() };
          const change = (by === null ? 0 : 1) - (old ? 1 : 0);
          set({ plates, miles: Math.max(0, get().miles + change * PLATE_MILES) });
          // Taking back a plate from before this trip must not cost anyone miles on it.
          const trip = get().trip;
          if (old && trip && old.at >= trip.startedAt) credit(old.by, { miles: -PLATE_MILES, spots: -1 });
          if (by) credit(by, { miles: PLATE_MILES, spots: 1 });
          return award();
        },
        markBingo: (i) => {
          const { bingo, stats } = get();
          const marks = bingo.marks.includes(i) ? bingo.marks.filter((m) => m !== i) : [...bingo.marks, i];
          const line = !bingo.won && !!bingoLine(marks);
          set({ bingo: { ...bingo, marks, won: bingo.won || line }, stats: line ? { ...stats, bingos: stats.bingos + 1 } : stats, miles: get().miles + (line ? 50 : 0) });
          return { line, stickers: award() };
        },
        newBingo: () => set({ bingo: { card: freshCard(), marks: [], won: false } }),
        claimLetter: (by) => {
          const { alphabet, stats } = get();
          const claims = [...alphabet.claims, by];
          const done = claims.length === 26;
          set({ alphabet: { claims, startedAt: alphabet.startedAt ?? Date.now() }, stats: done ? { ...stats, alphabets: stats.alphabets + 1 } : stats, miles: get().miles + (done ? 100 : 0) });
          credit(by, { miles: LETTER_MILES, spots: 1 });
          return award();
        },
        undoLetter: () => {
          const { alphabet } = get();
          const last = alphabet.claims[alphabet.claims.length - 1];
          if (last && (alphabet.startedAt ?? 0) >= (get().trip?.startedAt ?? 0)) credit(last, { miles: -LETTER_MILES, spots: -1 });
          set({ alphabet: { ...alphabet, claims: alphabet.claims.slice(0, -1) } });
        },
        resetAlphabet: () => set({ alphabet: { claims: [], startedAt: null } }),
        resetPlates: () => set({ plates: {} }),
        setHerd: (side, change) => {
          const { cows, stats, miles } = get();
          if (cows.won !== null) return { won: false, stickers: [] };
          const herd: [number, number] = [...cows.herd];
          const other = side === 0 ? 1 : 0;
          if (change === 'cow') herd[side] += 1;
          else if (change === 'barn') herd[side] *= 2;
          else herd[other] = Math.floor(herd[other] / 2);
          const won = herd[side] >= HERD;
          if (won) herd[side] = HERD;
          set({ cows: { ...cows, herd, undo: [...cows.undo, cows.herd].slice(-20), won: won ? side : null }, ...(won ? { miles: miles + 50, stats: { ...stats, cowWins: stats.cowWins + 1 } } : null) });
          if (won) sideOf(get(), side).forEach((id) => credit(id, { miles: 50 }));
          return { won, stickers: award() };
        },
        undoHerd: () => {
          const { cows } = get();
          const herd = cows.undo[cows.undo.length - 1];
          if (herd && cows.won === null) set({ cows: { ...cows, herd, undo: cows.undo.slice(0, -1) } });
        },
        swapSide: (id, side) => set({ cows: { ...get().cows, sides: { ...get().cows.sides, [id]: side } } }),
        resetCows: () => set({ cows: { ...get().cows, herd: [0, 0], undo: [], won: null } }),
        startTrip: (to, biome) => set({ trip: emptyTrip(newId(), to, biome) }),
        finishTrip: () => {
          const { trip, postcards, me, crew, riding } = get();
          if (!trip) return null;
          const riders = everyone({ me, crew }).filter((p) => p.id === 'me' || riding.includes(p.id) || (trip.miles[p.id] ?? 0) > 0);
          const card: Postcard = { id: trip.id, to: trip.to, biome: trip.biome, startedAt: trip.startedAt, endedAt: Date.now(), rounds: trip.rounds, riders: awardsFor(trip, riders), quotes: trip.quotes };
          set({ trip: null, postcards: [card, ...postcards].slice(0, 40) });
          award();
          return card;
        },
        addQuote: (text, by) => {
          const { trip } = get();
          const clean = text.trim().slice(0, QUOTE_MAX);
          if (!trip || !clean) return [];
          set({ trip: { ...trip, quotes: [...(trip.quotes ?? []), { text: clean, by, at: Date.now() }] } });
          return award();
        },
        dropQuote: (at) => {
          const { trip } = get();
          if (trip) set({ trip: { ...trip, quotes: trip.quotes?.filter((q) => q.at !== at) } });
        },
        nextSlow: () => {
          set({ slow: get().slow + 1 });
          return award();
        },
        wave: () => {
          if (get().waved === today()) return [];
          set({ waved: today(), waves: get().waves + 1, miles: get().miles + WAVE_MILES });
          return award();
        },
        dropPostcard: (id) => set({ postcards: get().postcards.filter((p) => p.id !== id) }),
        reset: () => set(start()),
      };
    },
    {
      name: 'roadtripper.v1',
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      merge: (saved, current) => ({ ...current, ...(saved as Partial<Data>), settings: { ...current.settings, ...(saved as Partial<Data>)?.settings }, stats: { ...current.stats, ...(saved as Partial<Data>)?.stats } }),
    },
  ),
);

export const fuelLeft = (s: Pick<Data, 'fuel' | 'plan'>) => {
  if (s.plan === 'unlimited') return Infinity;
  if (s.fuel.day !== today()) return TANK;
  return Math.max(0, TANK + s.fuel.bonus - s.fuel.used);
};
export const showsAds = (s: Pick<Data, 'plan'>) => s.plan === 'free';

/** Who sits on which side in My cows. Seats alternate until someone moves. */
export function sideOf(s: Pick<Data, 'me' | 'crew' | 'riding' | 'cows'>, side: 0 | 1): string[] {
  return everyone(s).filter((p) => p.id === 'me' || s.riding.includes(p.id)).map((p, i) => [p.id, s.cows.sides[p.id] ?? i % 2] as const).filter(([, at]) => at === side).map(([id]) => id);
}

/** Everyone in the car, with me first. */
export const everyone = (s: Pick<Data, 'me' | 'crew'>): Player[] => [s.me, ...s.crew];
export const byId = (s: Pick<Data, 'me' | 'crew'>, id: string) => everyone(s).find((p) => p.id === id);

export const formatMiles = (miles: number, units: 'mi' | 'km', long = false) => {
  const n = Math.round(units === 'km' ? miles * 1.609344 : miles).toLocaleString('en-US');
  return `${n} ${long ? (units === 'km' ? 'kilometers' : 'miles') : units}`;
};
