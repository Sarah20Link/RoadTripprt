import { Platform } from 'react-native';
import type { RoomLink, RoomMessage, RoomService } from './types';

/** Two phones in one process, or none: enough to run a room with demo players. */
function localLink(code: string): RoomLink {
  const fns = new Set<(m: RoomMessage) => void>();
  return { code, reach: 'local', send() {}, listen: (fn) => (fns.add(fn), () => fns.delete(fn)), close: () => fns.clear() };
}

type HostRoom = {
  emit(topic: string, data: unknown): Promise<void>;
  on(topic: string, fn: (m: { data?: unknown; sameTab: boolean }) => void): () => void;
  leave(): Promise<void>;
};
type HostApi = { use(name: 'room'): Promise<{ join(name: string): Promise<HostRoom> } | null> };

/**
 * Web preview only. The page the preview is published on can pass messages between everyone who has
 * it open, which lets two real phones play each other before there is a backend. Other browsers fall
 * back to a channel between tabs.
 */
async function previewLink(code: string): Promise<RoomLink> {
  const g = globalThis as unknown as { claude?: HostApi; BroadcastChannel?: typeof BroadcastChannel };
  const name = `game-${code.toLowerCase()}`;
  try {
    const api = g.claude ? await Promise.race([g.claude.use('room'), new Promise<null>((r) => setTimeout(() => r(null), 4000))]) : null;
    if (api) {
      const room = await api.join(name);
      return {
        code,
        reach: 'live',
        send: (m) => void room.emit('game', m).catch(() => undefined),
        listen: (fn) => room.on('game', (m) => { if (!m.sameTab && isMessage(m.data)) fn(m.data); }),
        close: () => void room.leave().catch(() => undefined),
      };
    }
  } catch {
    // Not allowed here. Tabs still work.
  }
  if (!g.BroadcastChannel) return localLink(code);
  const ch = new g.BroadcastChannel(name);
  return {
    code,
    reach: 'local',
    send: (m) => ch.postMessage(m),
    listen: (fn) => {
      const on = (e: MessageEvent) => { if (isMessage(e.data)) fn(e.data); };
      ch.addEventListener('message', on);
      return () => ch.removeEventListener('message', on);
    },
    close: () => ch.close(),
  };
}

/** Other phones are not trusted: anything that is not shaped like a game message is dropped. */
export function isMessage(x: unknown): x is RoomMessage {
  if (!x || typeof x !== 'object' || !('t' in x)) return false;
  const m = x as Record<string, unknown>;
  const player = (p: unknown) => !!p && typeof p === 'object' && ['id', 'name', 'ride', 'paint'].every((k) => typeof (p as Record<string, unknown>)[k] === 'string');
  switch (m.t) {
    case 'hello':
      return m.id === undefined || typeof m.id === 'string';
    case 'leave':
      return typeof m.id === 'string';
    case 'join':
      return player(m.player);
    case 'answer':
      return typeof m.id === 'string' && typeof m.i === 'number' && typeof m.pick === 'number' && typeof m.ms === 'number';
    case 'state': {
      const s = m.state as Record<string, unknown> | undefined;
      return !!s && typeof s.v === 'number' && Array.isArray(s.qids) && s.qids.every((q) => typeof q === 'string') && Array.isArray(s.players) && s.players.every(player) && typeof s.i === 'number' && typeof s.seed === 'number' && typeof s.hostId === 'string' && ['lobby', 'ask', 'reveal', 'done'].includes(s.phase as string) && !!s.picks && typeof s.picks === 'object';
    }
    default:
      return false;
  }
}

export const previewRooms: RoomService = {
  open: (code) => (Platform.OS === 'web' ? previewLink(code) : Promise.resolve(localLink(code))),
};

/** No 0/O, 1/I/L or 5/S, because codes get shouted across a car. */
const LETTERS = 'ABCDEFGHJKMNPQRTUVWXYZ';
const NUMBERS = '2346789';
export const newCode = () => {
  const p = (s: string) => s[Math.floor(Math.random() * s.length)];
  return p(LETTERS) + p(LETTERS) + p(NUMBERS) + p(NUMBERS);
};
export const cleanCode = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
