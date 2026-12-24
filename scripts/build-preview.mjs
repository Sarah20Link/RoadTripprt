// Turns the web export into a small folder that runs from any address, for the shareable preview.
//   npx expo export --platform web --output-dir /tmp/web && node scripts/build-preview.mjs /tmp/web dist-preview
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [from, to] = process.argv.slice(2);
if (!from || !to) throw new Error('usage: build-preview.mjs <web export> <output folder>');
rmSync(to, { recursive: true, force: true });
mkdirSync(to, { recursive: true });

const jsDir = join(from, '_expo/static/js/web');
const bundles = readdirSync(jsDir).filter((f) => f.endsWith('.js'));
if (bundles.length !== 1) throw new Error(`expected one bundle, found ${bundles.length}`);

let files = 0;
// The export asks for "/assets/...", which only works at the root of a site, and a sandboxed page may not
// fetch fonts at all. Fonts and sounds go inside the script instead.
const MIME = { ttf: 'font/ttf', wav: 'audio/wav' };
// The app keeps its sounds uncompressed. For a page that loads over a phone connection the longer ones are squeezed, if ffmpeg is here to do it.
const squeeze = (file, wav) => {
  if (!file.endsWith('.wav') || wav.length < 60_000) return null;
  const small = join(to, 'sound.m4a');
  try {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', file, '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', small]);
    return readFileSync(small);
  } catch {
    return null;
  } finally {
    rmSync(small, { force: true });
  }
};
const js = readFileSync(join(jsDir, bundles[0]), 'utf8').replace(/"\/(assets\/[^"\n]+\.[0-9a-f]{32}\.(ttf|wav))"/g, (_, path, ext) => {
  files++;
  const raw = readFileSync(join(from, path));
  const small = squeeze(join(from, path), raw);
  return JSON.stringify(`data:${small ? 'audio/mp4' : MIME[ext]};base64,${(small ?? raw).toString('base64')}`);
});
writeFileSync(join(to, 'app.js'), js);

writeFileSync(
  join(to, 'index.html'),
  `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>RoadTripper</title>
<meta name="claude:search" content="Playable preview of RoadTripper, a mobile app of road trip games: trivia, riddles, true or false, closest guess, forehead words, license plate spotting, road bingo, cow counting and more. Players drive cartoon cars with faces past road-sign shaped games, take turns on one phone or join a shared game with a code. Also known as a car games app, travel quiz or family road trip game.">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<style>
html, body { height: 100%; margin: 0; background: #1d2326; overscroll-behavior: none; }
body { overflow: hidden; -webkit-tap-highlight-color: transparent; -webkit-text-size-adjust: 100%; touch-action: manipulation; }
#root { position: relative; display: flex; height: 100%; }
#wait { position: fixed; inset: 0; display: grid; place-items: center; color: #f1efe6; font: 600 17px/1.4 system-ui, sans-serif; }
</style>
</head>
<body>
<div id="wait">Loading RoadTripper</div>
<div id="root"></div>
<script src="app.js" defer></script>
</body>
</html>
`,
);
console.log(`${to}: ${files} assets, bundle ${(js.length / 1e6).toFixed(1)} MB`);
