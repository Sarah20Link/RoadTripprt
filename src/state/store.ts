import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { RideId } from '../art/Vehicle';
import type { GameId, PlayMode } from '../content/games';
import { freshCard } from '../content/bingo';
import { earnedStickers, type StickerId } from '../content/stickers';
import type { PaintId } from '../theme/colors';

export type Player = { id: string; name: string; ride: RideId; paint: PaintId };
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
};

export type HistoryItem = { at: number; game: GameId; mode: PlayMode; miles: number; players: { name: string; miles: number }[] };

type Data = {
  onboarded: boolean;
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
  bank: (r: { game: GameId; mode: PlayMode; miles: number; answered: number; right: number; bestStreak: number; noHintRiddles: number; perfect: boolean; players: { name: string; miles: number }[]; qids: string[] }) => StickerId[];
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
export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

const emptyStats: Stats = { rounds: 0, answered: 0, right: 0, bestStreak: 0, byGame: {}, crewRounds: 0, roomRounds: 0, nightRounds: 0, perfect: 0, riddlesNoHint: 0, bingos: 0, alphabets: 0 };

const start = (): Data => ({
  onboarded: false,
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
            },
            seen: [...s.seen, ...r.qids].slice(-600),
            history: [{ at: Date.now(), game: r.game, mode: r.mode, miles: r.miles, players: r.players }, ...s.history].slice(0, 30),
          });
          return award();
        },
        markPlate: (code, by) => {
          const plates = { ...get().plates };
          if (by === null) delete plates[code];
          else plates[code] = { by, at: Date.now() };
          set({ plates });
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
          return award();
        },
        undoLetter: () => {
          const { alphabet } = get();
          set({ alphabet: { ...alphabet, claims: alphabet.claims.slice(0, -1) } });
        },
        resetAlphabet: () => set({ alphabet: { claims: [], startedAt: null } }),
        resetPlates: () => set({ plates: {} }),
        reset: () => set(start()),
      };
    },
    {
      name: 'roadtripper.v1',
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      merge: (saved, current) => ({ ...current, ...(saved as Partial<Data>), settings: { ...current.settings, ...(saved as Partial<Data>)?.settings } }),
    },
  ),
);

export const fuelLeft = (s: Pick<Data, 'fuel' | 'plan'>) => {
  if (s.plan === 'unlimited') return Infinity;
  if (s.fuel.day !== today()) return TANK;
  return Math.max(0, TANK + s.fuel.bonus - s.fuel.used);
};
export const showsAds = (s: Pick<Data, 'plan'>) => s.plan === 'free';

/** Everyone in the car, with me first. */
export const everyone = (s: Pick<Data, 'me' | 'crew'>): Player[] => [s.me, ...s.crew];
export const byId = (s: Pick<Data, 'me' | 'crew'>, id: string) => everyone(s).find((p) => p.id === id);

export const formatMiles = (miles: number, units: 'mi' | 'km', long = false) => {
  const n = Math.round(units === 'km' ? miles * 1.609344 : miles).toLocaleString('en-US');
  return `${n} ${long ? (units === 'km' ? 'kilometers' : 'miles') : units}`;
};
