// Two tabs in one browser play a shared game against each other, to check that the phones stay in step.
import { chromium } from 'playwright-core';
const out = process.argv[2] ?? '/home/user/shots';
// Any game that can be shared: node scripts/room.mjs <outdir> ballpark
const game = process.argv[3] ?? 'trivia';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5, timezoneId: 'UTC' });
const url = process.env.URL ?? 'http://localhost:8090';
const open = async (name, ride, paint) => {
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => console.log(name, 'PAGEERROR', e.message.slice(0, 300)));
  page.on('console', (m) => m.type() === 'error' && !/esponder/.test(m.text()) && errs.push(m.text().slice(0, 300)));
  await page.addInitScript((me) => localStorage.setItem('roadtripper.v1', JSON.stringify({ state: { onboarded: true, toured: true, me, plan: 'unlimited', settings: { sound: false, light: 'day' } }, version: 1 })), { id: 'me', name, ride, paint });
  await page.goto(url);
  await page.waitForTimeout(1500);
  return { page, errs };
};
const a = await open('Sam', 'camper', 'teal');
await a.page.evaluate((g) => globalThis.rt.go('Room', { role: 'host', game: g, count: 3, topics: [] }), game);
await a.page.waitForTimeout(900);
const code = (await a.page.getByLabel(/^Code /).getAttribute('aria-label')).replace('Code ', '').replaceAll(' ', '');
const b = await open('Maya', 'bus', 'pink');
await b.page.evaluate(() => globalThis.rt.go('Join'));
await b.page.waitForTimeout(600);
await b.page.screenshot({ path: `${out}/room0.png` });
await b.page.locator('input').last().fill(code);
await b.page.waitForTimeout(1500);
await a.page.getByLabel('Add a demo player').last().click();
await a.page.waitForTimeout(900);
await a.page.screenshot({ path: `${out}/room1.png` });
await b.page.screenshot({ path: `${out}/room2.png` });
await a.page.getByLabel(/^Start with/).last().click();
const text = (p) => p.getByRole('heading').last().innerText();
for (let q = 0; q < 3; q++) {
  await a.page.waitForTimeout(1200);
  const [ta, tb] = [await text(a.page), await text(b.page)];
  console.log(`Q${q + 1}`, ta === tb ? 'same question on both' : `DIFFERENT ${ta} / ${tb}`);
  await a.page.getByLabel(/^A\. |^True$|^Lock it in$/).last().click();
  if (q === 0) { await b.page.waitForTimeout(500); await a.page.screenshot({ path: `${out}/room3.png` }); }
  await b.page.getByLabel(/^B\. |^False$|^Lock it in$/).last().click();
  await a.page.getByText(/Next question|See the finish line/).last().waitFor({ timeout: 30000 });
  await a.page.waitForTimeout(700);
  if (q === 0) { await a.page.screenshot({ path: `${out}/room4.png` }); await b.page.screenshot({ path: `${out}/room5.png` }); }
  await a.page.getByText(/Next question|See the finish line/).last().click();
}
await a.page.waitForTimeout(2600);
await a.page.screenshot({ path: `${out}/room6.png` });
await b.page.screenshot({ path: `${out}/room7.png` });
await b.page.getByLabel('Stay').last().click();
await a.page.getByLabel('Go again').last().click();
await a.page.waitForTimeout(1500);
console.log('again', (await text(a.page)) === (await text(b.page)) ? 'both restarted' : 'OUT OF STEP');
await a.page.close();
await b.page.waitForTimeout(500);
console.log('host tab closed; guest shows:', (await b.page.getByText(/game is over|No signal/).count()) ? 'ended' : 'still waiting for the signal timeout');
console.log('errors', a.errs, b.errs);
await browser.close();
