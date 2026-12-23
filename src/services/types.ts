import type { Account, PlanId, Player } from '../state/store';

/**
 * The seam between the app and everything that will one day be a server or a paid SDK.
 * Screens import from `services` only. Swapping a mock for the real thing means writing one
 * class that fits an interface here and changing one line in services/index.ts.
 */

export interface AuthService {
  signIn(provider: Account['provider'], email?: string): Promise<Account>;
  signOut(): Promise<void>;
  deleteAccount(): Promise<void>;
}

export type Offer = {
  plan: Exclude<PlanId, 'free'>;
  period: 'month' | 'year';
  /** Already formatted by the store, in the buyer's own currency. */
  price: string;
  perMonth?: string;
};

export interface PurchaseService {
  offers(): Promise<Offer[]>;
  buy(offer: Offer): Promise<PlanId>;
  restore(): Promise<PlanId>;
}

export type AdSpot = 'round_end' | 'extra_round';
export interface AdService {
  /** Resolves when the ad is closed, or at once if there is nothing to show. */
  interstitial(spot: AdSpot): Promise<void>;
  /** Resolves true only if the ad was watched to the end. */
  rewarded(spot: AdSpot): Promise<boolean>;
}

export interface Monitor {
  error(e: unknown, where: string): void;
  event(name: string, props?: Record<string, string | number | boolean>): void;
}

// ---- shared games -------------------------------------------------------

export type RoomPlayer = Player & { miles: number; right: number; streak: number; best: number; answered: boolean; bot?: boolean; gone?: boolean };

/**
 * The whole game in one small object. The host sends all of it on every change, so a phone that
 * drops out in a tunnel is up to date again after one message. Questions travel as ids because
 * every phone already has the packs.
 */
export type RoomState = {
  v: number;
  phase: 'lobby' | 'ask' | 'reveal' | 'done';
  game: string;
  seed: number;
  qids: string[];
  i: number;
  /** How long this question has left, in ms, at the moment of sending. */
  left: number;
  limit: number;
  hostId: string;
  /** The host's pass covers everyone in the game. */
  adFree: boolean;
  players: RoomPlayer[];
  /** Player id to the option they picked. Only sent with the reveal. */
  picks: Record<string, number>;
};

export type RoomMessage =
  | { t: 'state'; state: RoomState }
  | { t: 'join'; player: Player }
  | { t: 'leave'; id: string }
  | { t: 'answer'; id: string; i: number; pick: number; ms: number }
  /** Asks for the state. Guests repeat it with their id every few seconds, which also says they are still here. */
  | { t: 'hello'; id?: string };

export interface RoomLink {
  code: string;
  /** 'live' reaches other devices, 'local' only this one. */
  reach: 'live' | 'local';
  send(m: RoomMessage): void;
  listen(fn: (m: RoomMessage) => void): () => void;
  close(): void;
}
export interface RoomService {
  open(code: string): Promise<RoomLink>;
}
