import { ballpark } from '../content/ballpark';
import type { GameId, PlayMode } from '../content/games';
import { dilemmas } from '../content/rather';
import { regions } from '../content/regions.data';
import { riddles } from '../content/riddles';
import { roadSigns, type RoadSignId } from '../content/signs';
import { trivia } from '../content/trivia';
import { truefalse } from '../content/truefalse';
import { words } from '../content/words';
import { hash, rng, shuffle } from './rng';

/** A question as the screen needs it. `options` and `correct` are ready to show in this order. */
export type Card =
  | { kind: 'choice'; id: string; q: string; options: string[]; correct: number; fact?: string; topic: string }
  | { kind: 'tf'; id: string; q: string; options: ['True', 'False']; correct: 0 | 1; fact: string }
  | { kind: 'riddle'; id: string; q: string; answer: string; options: string[]; correct: number; hints: [string, string] }
  | { kind: 'word'; id: string; answer: string; letters: string[]; clue: string }
  | { kind: 'shape'; id: string; code: string; options: string[]; correct: number }
  | { kind: 'sign'; id: string; sign: RoadSignId; options: string[]; correct: number; fact: string }
  | NumberCard
  | { kind: 'rather'; id: string; a: string; b: string };

/** Answered by parking on a line that runs from min to max. */
export type NumberCard = { kind: 'number'; id: string; q: string; answer: number; min: number; max: number; step: number; unit: string; plain: boolean; fact?: string };

/** Places whose outline is a plain box give nobody a fair chance. */
const boxy = new Set(['CO', 'WY']);
const shapePool = regions.filter((r) => !boxy.has(r.code));

type Dealt = Extract<GameId, 'trivia' | 'truefalse' | 'riddles' | 'rather' | 'marquee' | 'shapes' | 'signs' | 'ballpark'>;
const ids = (list: { id: string; kid?: boolean }[], kid = false) => list.filter((x) => !!x.kid === kid).map((x) => x.id);
const pools: Record<Dealt, string[]> = {
  trivia: trivia.filter((t) => t.topic !== 'kids').map((t) => t.id),
  truefalse: ids(truefalse),
  riddles: ids(riddles),
  rather: ids(dilemmas),
  marquee: ids(words),
  shapes: shapePool.map((r) => `sh-${r.code}`),
  signs: roadSigns.map((s) => `sg-${s.id}`),
  ballpark: ids(ballpark),
};
/** What a little one gets when it is their turn. Games that are not here have the same questions for everyone. */
const kidPools: Partial<Record<Dealt, string[]>> = {
  trivia: trivia.filter((t) => t.topic === 'kids').map((t) => t.id),
  truefalse: ids(truefalse, true),
  riddles: ids(riddles, true),
  marquee: ids(words, true),
};

const options = (id: string, right: string, wrong: readonly string[], seed: number) => {
  const list = shuffle([right, ...wrong], rng(seed ^ hash(id)));
  return { options: list, correct: list.indexOf(right) };
};

export function cardFor(id: string, seed: number): Card {
  if (id.startsWith('tf')) {
    const f = truefalse.find((t) => t.id === id)!;
    return { kind: 'tf', id, q: f.q, options: ['True', 'False'], correct: f.a ? 0 : 1, fact: f.fact };
  }
  if (id.startsWith('ri')) {
    const r = riddles.find((t) => t.id === id)!;
    return { kind: 'riddle', id, q: r.q, answer: r.a, hints: r.hints, ...options(id, r.a, r.x, seed) };
  }
  if (id.startsWith('wr')) {
    const d = dilemmas.find((t) => t.id === id)!;
    return { kind: 'rather', id, a: d.a, b: d.b };
  }
  if (/^wo\d/.test(id)) {
    const w = words.find((t) => t.id === id)!;
    const next = rng(seed ^ hash(id));
    let letters = shuffle(w.a.split(''), next);
    for (let i = 0; i < 6 && letters.join('') === w.a; i++) letters = shuffle(letters, next);
    return { kind: 'word', id, answer: w.a, letters, clue: w.clue };
  }
  if (id.startsWith('sh-')) {
    const r = regions.find((x) => x.code === id.slice(3))!;
    const next = rng(seed ^ hash(id));
    // Wrong answers come from nearby on the map, which makes the choice a real one.
    const near = shapePool
      .filter((x) => x.code !== r.code && x.country === r.country)
      .map((x) => ({ x, d: Math.hypot(x.cx - r.cx, x.cy - r.cy) }))
      .sort((m, n) => m.d - n.d)
      .slice(0, 9)
      .map(({ x }) => x.name);
    return { kind: 'shape', id, code: r.code, ...options(id, r.name, shuffle(near, next).slice(0, 3), seed) };
  }
  if (id.startsWith('sg-')) {
    const s = roadSigns.find((x) => x.id === id.slice(3))!;
    return { kind: 'sign', id, sign: s.id, fact: s.fact, ...options(id, s.a, s.x, seed) };
  }
  if (/^bp\d/.test(id)) {
    const b = ballpark.find((x) => x.id === id)!;
    return { kind: 'number', id, q: b.q, answer: b.a, min: b.min, max: b.max, step: b.step, unit: b.unit, plain: !!b.plain, fact: b.fact };
  }
  const t = trivia.find((x) => x.id === id)!;
  return { kind: 'choice', id, q: t.q, topic: t.topic, fact: t.fact, ...options(id, t.a, t.x, seed) };
}

/** Unseen questions first, then the ones seen longest ago. */
function draw(pool: string[], n: number, seen: string[], next: () => number): string[] {
  const last = new Map(seen.map((id, i) => [id, i]));
  const fresh = shuffle(pool.filter((id) => !last.has(id)), next);
  const old = pool.filter((id) => last.has(id)).sort((a, b) => last.get(a)! - last.get(b)!);
  const out = [...fresh, ...old].slice(0, n);
  // A big car can outlast a small pack. Better a repeat than a player who gets one question less.
  while (out.length < n && pool.length) out.push(...shuffle(pool, next).slice(0, n - out.length));
  return out;
}

type DealOptions = { topics?: string[]; seen?: string[]; seed: number; mode: PlayMode; kid?: boolean };

export function deal(game: GameId, count: number, opts: DealOptions): string[] {
  const next = rng(opts.seed);
  const seen = opts.seen ?? [];
  if (opts.kid) {
    const mine = game === 'mix' ? [kidPools.trivia!, kidPools.truefalse!, kidPools.trivia!, kidPools.riddles!] : [kidPools[game as Dealt] ?? pools[game as Dealt]];
    if (mine.length === 1) return draw(mine[0], count, seen, next);
    const each = mine.map((pool, i) => draw(pool, count, seen, next).slice(i === 2 ? Math.ceil(count / 4) : 0));
    return Array.from({ length: count }, (_, i) => each[i % 4][Math.floor(i / 4) % Math.max(1, each[i % 4].length)]);
  }
  const triviaPool = opts.topics?.length ? trivia.filter((t) => opts.topics!.includes(t.topic)).map((t) => t.id) : pools.trivia;
  if (game === 'trivia') return draw(triviaPool, count, seen, next);
  if (game === 'mix') {
    // A mixed bag: roughly half trivia, then a turn at everything else that can be scored in this mode.
    const others: string[][] = [pools.truefalse, pools.riddles, pools.signs, pools.shapes, pools.truefalse];
    if (opts.mode !== 'reader') others.splice(2, 0, pools.ballpark);
    if (opts.mode === 'solo' || opts.mode === 'pass') others.splice(4, 0, pools.marquee);
    const nOther = Math.ceil(count * 0.5);
    const picked = new Set<string>();
    for (let i = 0; i < nOther; i++) draw(others[i % others.length].filter((id) => !picked.has(id)), 1, seen, next).forEach((id) => picked.add(id));
    draw(triviaPool, count - picked.size, seen, next).forEach((id) => picked.add(id));
    return shuffle([...picked], next);
  }
  return draw(pools[game as Dealt], count, seen, next);
}

/** One phone, several players: everyone gets their own questions, and little ones get easier ones. */
export function dealTurns(game: GameId, each: number, kids: boolean[], opts: DealOptions): string[] {
  const grown = kids.filter((k) => !k).length;
  const big = grown ? deal(game, each * grown, opts) : [];
  const small = grown < kids.length ? deal(game, each * (kids.length - grown), { ...opts, kid: true }) : [];
  let b = 0;
  let s = 0;
  return Array.from({ length: each * kids.length }, (_, i) => (kids[i % kids.length] ? small[s++] : big[b++]));
}

/** The daily detour is the same five questions for everyone, whatever they have played before. */
export function dealDaily(day: string): string[] {
  const next = rng(hash(`detour ${day}`));
  const one = (pool: string[]) => pool[Math.floor(next() * pool.length)];
  const first = one(pools.trivia);
  return [first, one(pools.truefalse), one(next() < 0.5 ? pools.signs : pools.shapes), one(pools.trivia.filter((id) => id !== first)), one(pools.ballpark)];
}

/** What the phone says when someone taps the speaker. */
export function spoken(card: Card): string {
  switch (card.kind) {
    case 'choice':
      return `${card.q} ${card.options.map((o, i) => `${'ABCD'[i]}. ${o}.`).join(' ')}`;
    case 'tf':
      return `True or false? ${card.q}`;
    case 'riddle':
      return card.q;
    case 'rather':
      return `Would you rather ${card.a.toLowerCase()}, or ${card.b.toLowerCase()}?`;
    case 'word':
      return `Unscramble the motel sign. The clue is: ${card.clue}.`;
    case 'sign':
      return `What does this road sign mean? ${card.options.map((o, i) => `${'ABCD'[i]}. ${o}.`).join(' ')}`;
    case 'number':
      return card.q;
    case 'shape':
      return `Which place has this outline? ${card.options.join(', ')}.`;
  }
}
