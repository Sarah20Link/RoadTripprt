// Draws the app icon, Android layers, splash and favicon from the same camper the app uses.
// Needs the web dev server: npx expo start --web --port 8090, then node scripts/build-icon.mjs
import { chromium } from 'playwright-core';
import sharp from 'sharp';
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.addInitScript(() => localStorage.setItem('roadtripper.v1', JSON.stringify({ state: { onboarded: true, toured: true, me: { id: 'me', name: '', ride: 'camper', paint: 'red' }, settings: { light: 'day' } }, version: 1 })));
await page.goto(process.env.URL ?? 'http://localhost:8090');
await page.waitForTimeout(1500);
await page.evaluate(() => globalThis.rt.go('EditRide', { id: 'me' }));
await page.waitForTimeout(900);
const car = await page.evaluate(() => {
  const all = [...document.querySelectorAll('svg')].filter((s) => s.getAttribute('viewBox') === '-2 -14 124 124');
  const big = all.sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0];
  [...big.querySelectorAll('ellipse')].filter((e) => e.getAttribute('cy') === '105').forEach((e) => e.remove());
  return big.innerHTML;
});
await browser.close();
const at = (size, x, y) => `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="-2 -14 124 124">${car}</svg>`;
const scene = `<rect width="1024" height="1024" fill="#4DB3E6"/><rect y="0" width="1024" height="660" fill="url(#s)"/>
<circle cx="800" cy="210" r="104" fill="#FFE680"/>
<path d="M0 640 H1024 V1024 H0 Z" fill="#F5C27A"/><path d="M0 660 L60 430 Q70 400 110 400 H250 Q290 400 296 440 L330 660 Z M740 660 L770 500 Q776 470 810 470 H960 Q1000 470 1010 510 L1040 660 Z" fill="#E07F4F"/>
<path d="M430 620 H594 L1010 1024 H14 Z" fill="#4A5156"/><path d="M444 620 L70 1024 H118 L456 620 Z M580 620 L954 1024 H906 L568 620 Z" fill="#fff"/>`;
const defs = '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4DB3E6"/><stop offset="1" stop-color="#C9ECF4"/></linearGradient></defs>';
const svg = (inner, bg = '') => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1024" height="1024" viewBox="0 0 1024 1024">${defs}${bg}${inner}</svg>`);
const save = (buf, name, size = 1024) => sharp(buf).resize(size).png().toFile(`assets/${name}.png`);
const shadow = '<ellipse cx="512" cy="905" rx="350" ry="34" fill="#000" opacity=".25"/>';
await Promise.all([
  save(svg(shadow + at(860, 82, 88), scene), 'icon'),
  save(svg(at(620, 202, 196)), 'android-icon-foreground'),
  save(svg('', scene), 'android-icon-background'),
  save(svg(at(700, 162, 150)), 'splash-icon'),
  save(svg(shadow + at(860, 82, 88), scene), 'favicon', 96),
]);
// One flat shape for Android's themed icons.
const { data, info } = await sharp(svg(at(620, 202, 196))).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i += 4) {
  const y = Math.floor(i / 4 / info.width);
  const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
  // Glass, pupils and the smile are cut out, so the face still reads in one colour.
  const glass = b > r + 14 && b > 150 && y < 500;
  const face = r < 70 && g < 70 && b < 70 && y > 510 && y < 650;
  if (glass || face) data[i + 3] = 0;
  data[i] = data[i + 1] = data[i + 2] = 255;
}
await sharp(data, { raw: info }).png().toFile('assets/android-icon-monochrome.png');
