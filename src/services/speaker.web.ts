/**
 * Plays short sounds in a browser. An <audio> tag starts late and cuts itself off when it is asked twice,
 * so this decodes everything once and plays it straight from memory.
 */
type Source = number | string | { uri: string };
const uriOf = (s: Source) => (typeof s === 'object' ? s.uri : String(s));

const ready = new Map<string, Promise<AudioBuffer>>();
const going = new Map<string, AudioBufferSourceNode[]>();
let ctx: AudioContext | null = null;
let out: AudioNode | null = null;

async function bytes(uri: string): Promise<ArrayBuffer> {
  // The shared preview carries its sounds inside the page, and may not fetch anything.
  if (uri.startsWith('data:')) return Uint8Array.from(atob(uri.slice(uri.indexOf(',') + 1)), (c) => c.charCodeAt(0)).buffer;
  return (await fetch(uri)).arrayBuffer();
}
function load(uri: string) {
  let p = ready.get(uri);
  if (!p) {
    // An offline context can decode before anybody has touched the page.
    p = bytes(uri).then((b) => new OfflineAudioContext(1, 1, 44100).decodeAudioData(b));
    p.catch(() => ready.delete(uri));
    ready.set(uri, p);
  }
  return p;
}
export function warm(sources: Source[]) {
  if (typeof OfflineAudioContext !== 'undefined') for (const s of sources) load(uriOf(s)).catch(() => undefined);
}

/** Browsers only let sound start from a touch, and phones take it away again after a call. */
function wake() {
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: 'interactive' });
    // Catches the moments when several sounds land together.
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -5;
    limit.knee.value = 4;
    limit.ratio.value = 12;
    limit.attack.value = 0.002;
    limit.release.value = 0.12;
    limit.connect(ctx.destination);
    out = limit;
  }
  if (ctx.state !== 'running') void ctx.resume().catch(() => undefined);
  return ctx;
}

export function emit(source: Source) {
  if (typeof AudioContext === 'undefined') return;
  const uri = uriOf(source);
  const c = wake();
  const asked = performance.now();
  load(uri)
    .then((buffer) => {
      // Better silent than late, when a sound was still loading.
      if (performance.now() - asked > 400) return;
      const node = c.createBufferSource();
      node.buffer = buffer;
      node.connect(out!);
      const mine = going.get(uri) ?? [];
      going.set(uri, mine);
      if (mine.length >= 3) mine.shift()?.stop();
      mine.push(node);
      node.onended = () => {
        const at = mine.indexOf(node);
        if (at >= 0) mine.splice(at, 1);
      };
      node.start();
    })
    .catch(() => undefined);
}

export function cut(source: Source) {
  for (const node of going.get(uriOf(source)) ?? []) node.stop();
}
