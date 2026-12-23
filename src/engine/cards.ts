import type { GameId, PlayMode } from '../content/games';
import { dilemmas } from '../content/rather';
import { regions } from '../content/regions.data';
import { riddles } from '../content/riddles';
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
  | { kind: 'rather'; id: string; a: string; b: string };

/** Places whose outline is a plain box give nobody a fair chance. */
const boxy = new Set(['CO', 'WY']);
const shapePool = regions.filter((r) => !boxy.has(r.code));

const pools: Record<Exclude<GameId, 'mix' | 'plates' | 'bingo' | 'alphabet'>, string[]> = {
  trivia: trivia.map((t) => t.id),
  truefalse: truefalse.map((t) => t.id),
  riddles: riddles.map((t) => t.id),
  rather: dilemmas.map((t) => t.id),
  marquee: words.map((t) => t.id),
  shapes: shapePool.map((r) => `sh-${r.code}`),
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
  const t = trivia.find((x) => x.id === id)!;
  return { kind: 'choice', id, q: t.q, topic: t.topic, fact: t.fact, ...options(id, t.a, t.x, seed) };
}

/** Unseen questions first, then the ones seen longest ago. */
function draw(pool: string[], n: number, seen: string[], next: () => number): string[] {
  const last = new Map(seen.map((id, i) => [id, i]));
  const fresh = shuffle(pool.filter((id) => !last.has(id)), next);
  const old = pool.filter((id) => last.has(id)).sort((a, b) => last.get(a)! - last.get(b)!);
  return [...fresh, ...old].slice(0, n);
}

export function deal(game: GameId, count: number, opts: { topics?: string[]; seen?: string[]; seed: number; mode: PlayMode }): string[] {
  const next = rng(opts.seed);
  const seen = opts.seen ?? [];
  const triviaPool = opts.topics?.length ? trivia.filter((t) => opts.topics!.includes(t.topic)).map((t) => t.id) : pools.trivia;
  if (game === 'trivia') return draw(triviaPool, count, seen, next);
  if (game === 'mix') {
    // A mixed bag: roughly half trivia, then a turn at everything else that can be scored in this mode.
    const others: string[][] = [pools.truefalse, pools.riddles, pools.shapes, pools.truefalse];
    if (opts.mode === 'solo' || opts.mode === 'pass') others.push(pools.marquee);
    const nOther = Math.ceil(count * 0.5);
    const picked = new Set<string>();
    for (let i = 0; i < nOther; i++) draw(others[i % others.length].filter((id) => !picked.has(id)), 1, seen, next).forEach((id) => picked.add(id));
    draw(triviaPool, count - picked.size, seen, next).forEach((id) => picked.add(id));
    return shuffle([...picked], next);
  }
  return draw(pools[game as keyof typeof pools], count, seen, next);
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
    case 'shape':
      return `Which place has this outline? ${card.options.join(', ')}.`;
  }
}
