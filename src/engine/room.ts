import { isTopper } from '../art/Topper';
import { rides, type RideId } from '../art/Vehicle';
import type { GameId } from '../content/games';
import type { RoomLink, RoomMessage, RoomPlayer, RoomState } from '../services/types';
import type { Player } from '../state/store';
import { paints } from '../theme/colors';
import { cardFor, deal } from './cards';
import { judge, milesFor, nearest, steps } from './scoring';

/** Seconds are generous because someone is always reading the question out to the driver. */
export const LIMIT = 25_000;
/** How often the host repeats the state, and how often a guest says it is still here. Both cost messages. */
const BEAT = 4_000;
const PING = 5_000;
const LOST = 16_000;
export const MAX_PLAYERS = 12;

const demo: Omit<Player, 'id'>[] = [
  { name: 'Dot', ride: 'bug', paint: 'yellow' },
  { name: 'Gus', ride: 'rig', paint: 'blue' },
  { name: 'Pip', ride: 'scooter', paint: 'pink' },
  { name: 'Ravi', ride: 'pickup', paint: 'orange' },
];

/** Names, rides and paint arrive from other phones, so they are cut down to what we can draw. */
export function cleanPlayer(p: Player): Player {
  return {
    id: String(p.id).slice(0, 24),
    name: String(p.name).replace(/\s+/g, ' ').trim().slice(0, 14) || 'Guest',
    ride: rides.some((r) => r.id === p.ride) ? (p.ride as RideId) : 'camper',
    paint: paints.some((x) => x.id === p.paint) ? p.paint : 'red',
    top: isTopper(p.top) ? p.top : undefined,
  };
}
const seat = (p: Player, bot = false): RoomPlayer => ({ ...cleanPlayer(p), miles: 0, right: 0, streak: 0, best: 0, answered: false, ...(bot ? { bot } : null) });

type HostOptions = { link: RoomLink; me: Player; game: GameId; count: number; topics: string[]; adFree: boolean; seen: string[]; onState: (s: RoomState) => void };

/**
 * The host's phone runs the game: it deals, keeps time and scores. Everyone else only sends answers.
 * That means one phone has to stay awake, and no server has to know the rules.
 */
export class RoomHost {
  private s: RoomState;
  private asked = 0;
  private picks: Record<string, { pick: number; ms: number }> = {};
  private seenAt: Record<string, number> = {};
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private limit?: ReturnType<typeof setTimeout>;
  private beat: ReturnType<typeof setInterval>;
  private off: () => void;

  constructor(private o: HostOptions) {
    this.s = { v: 1, phase: 'lobby', game: o.game, seed: 0, qids: [], i: 0, left: 0, limit: LIMIT, hostId: o.me.id, adFree: o.adFree, players: [seat(o.me)], picks: {} };
    this.off = o.link.listen((m) => this.hear(m));
    this.beat = setInterval(() => this.tick(), BEAT);
    this.push();
  }

  get state() {
    return this.s;
  }

  start(seen: string[] = this.o.seen) {
    const seed = Math.floor(Math.random() * 2 ** 31);
    const qids = deal(this.o.game, this.o.count, { topics: this.o.topics, seen, seed, mode: 'room' });
    this.s = { ...this.s, seed, qids, i: 0, picks: {}, players: this.s.players.filter((p) => !p.gone).map((p) => seat(p, p.bot)) };
    this.ask();
  }

  answer(id: string, pick: number, ms: number) {
    const p = this.s.players.find((x) => x.id === id);
    if (this.s.phase !== 'ask' || !p || p.answered) return;
    const card = cardFor(this.s.qids[this.s.i], this.s.seed);
    const choices = card.kind === 'number' ? steps(card) + 1 : 'options' in card ? card.options.length : 2;
    if (!Number.isInteger(pick) || pick < 0 || pick >= choices) return;
    // A phone may be a little behind, but it cannot have answered after we heard it.
    const elapsed = Date.now() - this.asked;
    this.picks[id] = { pick, ms: Math.min(elapsed, Math.max(ms, elapsed - 2_500, 0)) };
    this.s = { ...this.s, players: this.s.players.map((x) => (x.id === id ? { ...x, answered: true } : x)) };
    this.push();
    this.maybeReveal();
  }

  next() {
    if (this.s.phase !== 'reveal') return;
    if (this.s.i + 1 >= this.s.qids.length) {
      this.s = { ...this.s, phase: 'done' };
      this.push();
    } else {
      this.s = { ...this.s, i: this.s.i + 1 };
      this.ask();
    }
  }

  addDemo() {
    const used = new Set(this.s.players.map((p) => p.name));
    const d = demo.find((x) => !used.has(x.name));
    if (!d || this.s.players.length >= MAX_PLAYERS) return;
    this.s = { ...this.s, players: [...this.s.players, seat({ ...d, id: `demo-${d.name.toLowerCase()}` }, true)] };
    this.push();
  }

  close() {
    this.o.link.send({ t: 'leave', id: this.s.hostId });
    this.off();
    clearInterval(this.beat);
    clearTimeout(this.limit);
    this.timers.forEach(clearTimeout);
    this.o.link.close();
  }

  private ask() {
    this.picks = {};
    this.asked = Date.now();
    this.s = { ...this.s, phase: 'ask', picks: {}, players: this.s.players.map((p) => ({ ...p, answered: false })) };
    this.push();
    clearTimeout(this.limit);
    this.limit = setTimeout(() => this.reveal(), LIMIT + 600);
    const card = cardFor(this.s.qids[this.s.i], this.s.seed);
    this.s.players.filter((p) => p.bot).forEach((p) => {
      const ms = 3_000 + Math.random() * 7_000;
      this.later(ms, () => {
        if (card.kind === 'number') {
          const all = steps(card);
          const at = (card.answer - card.min) / (card.max - card.min) + (Math.random() - 0.5) * 0.44;
          return this.answer(p.id, Math.round(Math.min(1, Math.max(0, at)) * all), ms);
        }
        const n = 'options' in card ? card.options.length : 2;
        const right = 'correct' in card && Math.random() < 0.62;
        this.answer(p.id, right ? card.correct : Math.floor(Math.random() * n), ms);
      });
    });
  }

  private reveal() {
    if (this.s.phase !== 'ask') return;
    clearTimeout(this.limit);
    const card = cardFor(this.s.qids[this.s.i], this.s.seed);
    const picks = Object.fromEntries(Object.entries(this.picks).map(([id, p]) => [id, p.pick]));
    const close = card.kind === 'number' ? nearest(card, picks) : [];
    const double = this.s.i + 1 === this.s.qids.length;
    this.s = {
      ...this.s,
      phase: 'reveal',
      picks,
      players: this.s.players.map((p) => {
        const got = this.picks[p.id];
        if (card.kind === 'rather') return got ? { ...p, miles: p.miles + milesFor(card, { right: true, streak: 0 }) } : p;
        const ok = !!judge(card, got?.pick);
        const streak = ok ? p.streak + 1 : 0;
        const speed = got ? 1 - got.ms / LIMIT : 0;
        return { ...p, streak, best: Math.max(p.best, streak), right: p.right + (ok ? 1 : 0), miles: p.miles + milesFor(card, { right: ok, streak, speed, double, pick: got?.pick, closest: close.includes(p.id) }) };
      }),
    };
    this.push();
  }

  private maybeReveal() {
    const i = this.s.i;
    if (this.s.phase === 'ask' && this.s.players.every((p) => p.answered || p.gone)) this.later(650, () => this.s.i === i && this.reveal());
  }

  private hear(m: RoomMessage) {
    if (m.t === 'hello') {
      if (m.id && m.id !== this.s.hostId) this.alive(m.id);
      if (!m.id) this.push();
    } else if (m.t === 'join') this.join(cleanPlayer(m.player));
    else if (m.t === 'answer') {
      if (m.i === this.s.i && m.id !== this.s.hostId) this.answer(m.id, m.pick, m.ms);
    } else if (m.t === 'leave' && m.id !== this.s.hostId) this.drop(m.id);
  }

  private join(p: Player) {
    if (p.id === this.s.hostId) return;
    this.seenAt[p.id] = Date.now();
    const here = this.s.players.find((x) => x.id === p.id);
    // Someone whose app restarted comes back with a new id, so their old seat is matched by name.
    const ghost = here ?? this.s.players.find((x) => x.gone && x.name === p.name);
    if (!ghost && this.s.players.length >= MAX_PLAYERS) return;
    this.s = { ...this.s, players: ghost ? this.s.players.map((x) => (x === ghost ? { ...x, ...p, gone: false } : x)) : [...this.s.players, seat(p)] };
    this.push();
  }

  private drop(id: string) {
    if (!this.s.players.some((p) => p.id === id)) return;
    this.s = { ...this.s, players: this.s.phase === 'lobby' ? this.s.players.filter((p) => p.id !== id) : this.s.players.map((p) => (p.id === id ? { ...p, gone: true } : p)) };
    this.push();
    this.maybeReveal();
  }

  private alive(id: string) {
    this.seenAt[id] = Date.now();
    if (this.s.players.some((p) => p.id === id && p.gone)) {
      this.s = { ...this.s, players: this.s.players.map((p) => (p.id === id ? { ...p, gone: false } : p)) };
      this.push();
    }
  }

  private tick() {
    const now = Date.now();
    this.s.players.forEach((p) => {
      if (p.id !== this.s.hostId && !p.bot && !p.gone && now - (this.seenAt[p.id] ?? now) > LOST) this.drop(p.id);
    });
    this.push();
  }

  private push() {
    const left = this.s.phase === 'ask' ? Math.max(0, LIMIT - (Date.now() - this.asked)) : 0;
    this.s = { ...this.s, v: this.s.v + 1, left };
    this.o.link.send({ t: 'state', state: this.s });
    this.o.onState(this.s);
  }

  private later(ms: number, fn: () => void) {
    const t = setTimeout(() => {
      this.timers.delete(t);
      fn();
    }, ms);
    this.timers.add(t);
  }
}

type GuestOptions = { link: RoomLink; me: Player; onState: (s: RoomState) => void; onLink: (up: boolean) => void; onEnd: () => void };

export class RoomGuest {
  private s?: RoomState;
  private last = 0;
  private asked = 0;
  private i = -1;
  private beat: ReturnType<typeof setInterval>;
  private off: () => void;

  constructor(private o: GuestOptions) {
    this.off = o.link.listen((m) => this.hear(m));
    o.link.send({ t: 'join', player: o.me });
    o.link.send({ t: 'hello' });
    this.beat = setInterval(() => {
      const seated = this.s?.players.some((p) => p.id === o.me.id);
      o.link.send(seated ? { t: 'hello', id: o.me.id } : { t: 'join', player: o.me });
      o.onLink(Date.now() - this.last < LOST);
    }, PING);
  }

  answer(pick: number) {
    if (this.s?.phase !== 'ask') return;
    this.o.link.send({ t: 'answer', id: this.o.me.id, i: this.s.i, pick, ms: Date.now() - this.asked });
  }

  close() {
    this.o.link.send({ t: 'leave', id: this.o.me.id });
    this.off();
    clearInterval(this.beat);
    this.o.link.close();
  }

  private hear(m: RoomMessage) {
    if (m.t === 'leave' && m.id === this.s?.hostId) return this.o.onEnd();
    if (m.t !== 'state') return;
    // Stay with the first host we heard, and ignore anything that arrives out of order.
    if (this.s && (m.state.hostId !== this.s.hostId || m.state.v <= this.s.v)) return;
    try {
      m.state.qids.forEach((id) => cardFor(id, m.state.seed));
    } catch {
      return;
    }
    this.last = Date.now();
    if (m.state.phase === 'ask' && m.state.i !== this.i) {
      this.i = m.state.i;
      this.asked = Date.now() - Math.max(0, m.state.limit - m.state.left);
    }
    if (m.state.phase !== 'ask') this.i = -1;
    this.s = { ...m.state, players: m.state.players.slice(0, MAX_PLAYERS).map((p) => ({ ...p, ...cleanPlayer(p) })) };
    this.o.onLink(true);
    this.o.onState(this.s);
  }
}
