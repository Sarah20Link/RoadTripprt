// Phone-size screenshots of the web build. node scripts/shot.mjs <steps.json|-> <outdir>
// Steps: [{ "name": "home", "state": {...store patch}, "do": [["tap","Text or label"],["wait",500],["scroll",600]], "shot": true }]
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const [file, outdir = '/home/user/shots'] = process.argv.slice(2);
const steps = JSON.parse(fs.readFileSync(file === '-' ? 0 : file, 'utf8'));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const run = async (step) => {
  const ctx = await browser.newContext({ viewport: { width: step.w ?? 390, height: step.h ?? 844 }, deviceScaleFactor: step.dpr ?? 1.5, hasTouch: true, timezoneId: 'UTC' });
  const page = await ctx.newPage();
  const seen = new Set();
  const say = (t) => { if (!seen.has(t)) { seen.add(t); console.log(`[${step.name}]`, t); } };
  page.on('console', (m) => m.type() === 'error' && say(m.text().slice(0, 400)));
  page.on('pageerror', (e) => say('PAGEERROR ' + e.message.slice(0, 500)));
  if (step.hour != null) await page.clock.setSystemTime(new Date(2027, ...(step.date ?? [5, 12]), step.hour, 0));
  if (step.state) await page.addInitScript((s) => { if (!localStorage.getItem('roadtripper.v1')) localStorage.setItem('roadtripper.v1', JSON.stringify({ state: s, version: 1 })); }, step.state);
  await page.goto(process.env.URL ?? 'http://localhost:8090', { waitUntil: 'load' });
  await page.waitForTimeout(step.boot ?? 1500);
  for (const [op, a, b] of step.do ?? []) {
    try {
      if (op === 'tap') { const l = page.getByLabel(a).or(page.getByText(a, { exact: true })).locator('visible=true').nth(b ?? -1); await l.click({ timeout: 2500 }); }
      else if (op === 'tapre') await page.getByLabel(new RegExp(a)).locator('visible=true').nth(b ?? -1).click({ timeout: 2500 });
      else if (op === 'finish') {
        // Answers whatever is on screen until the finish line shows.
        for (let n = 0; n < 60 && !(await page.getByText('Done', { exact: true }).count()); n++) {
          let hit = false;
          for (const re of [/^I’m |^Ready to read/, /^Next question|^See the finish line|^Next up/, /^Got it$| got it$/, /^Nobody got it/, /^Skip/, /^Show answer|^Show the answer/, /^Lock /, /^[ABCD]\. /, /^True$/]) {
            const all = page.getByLabel(re).locator('visible=true');
            const c = await all.count();
            if (!c) continue;
            await all.nth(re.source.includes('ABCD') ? Math.floor(Math.random() * c) : c - 1).click({ timeout: 900 }).catch(() => {});
            hit = true;
            break;
          }
          // Would you rather has no fixed words on its two roads.
          if (!hit) await page.mouse.click((step.w ?? 390) / 2, (step.h ?? 844) * 0.3);
          await page.waitForTimeout(420);
        }
      }
      else if (op === 'click') await page.mouse.click(a, b);
      else if (op === 'go') { await page.evaluate(([n, q]) => globalThis.rt.go(n, q), [a, b]); await page.waitForTimeout(700); }
      else if (op === 'type') await page.locator('input, textarea').locator('visible=true').nth(b ?? 0).fill(a);
      else if (op === 'wait') await page.waitForTimeout(a);
      else if (op === 'scroll') { await page.mouse.move(195, 500); await page.mouse.wheel(0, a); await page.waitForTimeout(250); }
      else if (op === 'drag') { await page.mouse.move(195, 180); await page.mouse.down(); await page.mouse.move(195 + a, 180, { steps: 12 }); if (b) await page.mouse.up(); await page.waitForTimeout(100); }
      else if (op === 'shot') await page.screenshot({ path: `${outdir}/${a}.png` });
    } catch (e) { say(`STEP FAILED ${op} ${a}: ${e.message.split('\n')[0]}`); }
  }
  await page.waitForTimeout(350);
  if (step.shot !== false) await page.screenshot({ path: `${outdir}/${step.name}.png` });
  await ctx.close();
};
await Promise.all(steps.map(run));
await browser.close();
