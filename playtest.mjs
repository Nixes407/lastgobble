// Drives the running game with real Playwright keys and records visible browser evidence.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const folder = new URL('./verification/', import.meta.url);
const options = { viewport: { width: 1280, height: 480 }, deviceScaleFactor: 1 };
const base = process.env.GAME_URL ?? 'http://localhost:8080/';
const browser = await chromium.launch();
const failures = [];

function until(page, predicate, arg) {
  return page.waitForFunction(({ body, arg }) => {
    const raw = document.getElementById('game')?.dataset.run;
    return raw && Function('return (' + body + ')')()(JSON.parse(raw), arg);
  }, { body: predicate.toString(), arg }, { timeout: 13000 });
}

async function status(page) {
  return JSON.parse(await page.locator('#game').getAttribute('data-run'));
}

async function mark(page, name) {
  await page.screenshot({ path: fileURLToPath(new URL(`${name}.jpg`, folder)), type: 'jpeg', quality: 88 });
}

function watch(page) {
  page.on('pageerror', (error) => failures.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') failures.push(message.text()); });
}

async function start(page, key = 'Enter') {
  await page.keyboard.press(key);
  await until(page, (s) => s.screen === 'play');
}

async function walkTo(page, x) {
  await page.keyboard.down('ArrowRight');
  await until(page, (s, x) => s.x >= x, x);
  await page.keyboard.up('ArrowRight');
}

async function audioProbe(page) {
  await page.addInitScript(() => {
    const RealContext = window.AudioContext;
    window.__audio = { starts: 0, gainTargets: [] };
    window.AudioContext = class extends RealContext {
      constructor() {
        super();
        window.__audio.context = this;
      }
      createGain() {
        const gain = super.createGain();
        if (!window.__audio.master) {
          window.__audio.master = gain;
          const setTarget = gain.gain.setTargetAtTime.bind(gain.gain);
          gain.gain.setTargetAtTime = (...args) => { window.__audio.gainTargets.push(args[0]); return setTarget(...args); };
        }
        return gain;
      }
      createOscillator() {
        const oscillator = super.createOscillator();
        const start = oscillator.start.bind(oscillator);
        oscillator.start = (...args) => { window.__audio.starts += 1; return start(...args); };
        return oscillator;
      }
    };
  });
}

async function checkStealth(page) {
  await start(page);
  const opening = await status(page);
  await page.waitForFunction(() => window.__audio.context?.state === 'running' && window.__audio.starts >= 6);
  await until(page, (s) => s.time >= 0.54);
  const patrolling = await status(page);
  assert.equal(opening.x, patrolling.x);
  assert.ok(patrolling.jed < opening.jed - 20);
  console.log(`Patrol and audio: turkey at ${opening.x}; Jed walked ${Math.round(opening.jed - patrolling.jed)} px; keypress unlocked Web Audio and started the opening notes.`);

  await walkTo(page, 432);
  await until(page, (s) => s.meter >= 0.24 && s.meter < 1);
  const watched = await status(page);
  assert.ok(watched.x > opening.x + 300 && watched.beam.length < watched.beam.reach);
  await until(page, (s) => s.mode === 'chase');
  const chased = await status(page);
  assert.equal(chased.meter, 1);
  assert.equal(chased.seen, true);
  await mark(page, 'keyboard-chased');
  console.log(`Detection: ${Math.round(watched.meter * 100)}% → 100% in ${Number(chased.time - watched.time).toFixed(2)} s; Jed shouted and chased. Patrol beam ended against ${watched.beam.blocked}.`);

  await page.keyboard.down('ArrowLeft');
  await page.keyboard.press('Shift');
  await until(page, (s) => s.cover === 'bale' && s.x <= 326);
  const hidden = await status(page);
  await page.keyboard.up('ArrowLeft');
  assert.equal(hidden.seen, false);
  assert.ok(hidden.cooldown > 1.5 && hidden.vx < -400);
  await until(page, (s) => s.mode === 'search' && s.search === 'walk');
  const searching = await status(page);
  assert.ok(searching.lost >= 2.84 && searching.lost < 2.9);
  assert.ok(Math.abs(searching.jed - searching.lastSeen) > 48);
  await until(page, (s) => s.mode === 'search' && s.search === 'sweep' && s.face > 0);
  const sweep = await status(page);
  assert.equal(sweep.jed, sweep.lastSeen);
  await until(page, (s) => s.mode === 'search' && s.face < 0);
  await mark(page, 'keyboard-hidden-search');
  console.log(`Cover and search: Shift reached the hay bale at x=${Math.round(hidden.x)} while chased; invisible for ${searching.lost.toFixed(2)} s, then Jed doubled back to x=${Math.round(sweep.lastSeen)} and swept both ways.`);

  await page.keyboard.press('p');
  await until(page, (s) => s.screen === 'paused');
  const paused = await status(page);
  await page.keyboard.press('m');
  await until(page, (s) => s.muted);
  assert.equal(await page.evaluate(() => window.__audio.gainTargets.at(-1)), 0);
  assert.equal((await status(page)).time, paused.time);
  await mark(page, 'keyboard-paused-muted');
  const voices = await page.evaluate(() => window.__audio.starts);
  await page.keyboard.press('p');
  await until(page, (s, time) => s.screen === 'play' && s.time > time, paused.time);
  await page.keyboard.down('a');
  await until(page, (s, x) => s.x < x - 46, paused.x);
  assert.equal(await page.evaluate(() => window.__audio.starts), voices);
  await page.keyboard.press('m');
  await until(page, (s) => !s.muted);
  assert.equal(await page.evaluate(() => window.__audio.gainTargets.at(-1)), 0.45);
  await page.waitForFunction((voices) => window.__audio.starts > voices, voices);
  await page.keyboard.up('a');
  console.log('Probe: P froze the simulation mid-sweep. M lowered the Web Audio master and muted footsteps; unmuting restored both.');
}

async function checkCarved(page) {
  await page.reload();
  await until(page, (s) => s.screen === 'title');
  await start(page);
  for (const hearts of [2, 1, 0]) {
    await walkTo(page, 432);
    await until(page, (s, target) => s.lives === target, hearts);
    const after = await status(page);
    assert.equal(after.hit, 'jed');
    if (hearts !== 0) assert.equal(after.x, 104);
    console.log(`Caught by Jed: ${hearts} hearts${hearts ? ', back at the yard entrance' : ', CARVED end screen'}.`);
  }
  const end = await status(page);
  assert.equal(end.outcome, 'carved');
  assert.match(await page.locator('#status').textContent(), /Press R to run again/);
  await mark(page, 'keyboard-carved');
  await start(page, 'r');
  const restarted = await status(page);
  assert.equal(restarted.lives, 3);
  assert.equal(restarted.score, 0);
  assert.equal(restarted.stage, 'yard');
  assert.equal(await page.evaluate(() => Number(localStorage.getItem('last-gobble.best.v1'))), end.score);
  console.log('R restarted with three hearts and a reset score; BEST survived the run.');
}

async function checkEscape(page) {
  await page.keyboard.down('d');
  await until(page, (s) => s.meter >= 0.60 || s.stage !== 'yard');
  if ((await status(page)).stage === 'yard') await page.keyboard.press('Shift');
  await until(page, (s) => s.stage === 'barn' && s.x - s.stageX >= 518);
  await page.keyboard.up('d');
  await until(page, (s) => s.cover === 'bale' && s.knife.ready);
  await until(page, (s) => s.knife.active && Boolean(s.knife.area));
  await mark(page, 'keyboard-barn');
  await until(page, (s) => s.roomTime >= 4.48 && !s.knife.active);
  await page.keyboard.down('ArrowRight');
  await page.keyboard.press('Shift');
  await until(page, (s) => s.stage === 'kitchen' && s.x - s.stageX >= 469);
  await page.keyboard.up('ArrowRight');
  await until(page, (s) => s.cover === 'crib' && s.oven.ready);
  await until(page, (s) => s.oven.active && s.knife.active);
  console.log('Barn and kitchen: the knife and oven telegraphed before the floor became dangerous. Waited in cover for each first cycle.');
  await until(page, (s) => s.roomTime >= 4.04 && !s.oven.active && !s.knife.active);
  await page.keyboard.down('ArrowRight');
  await page.keyboard.press('Shift');
  await until(page, (s) => s.stage === 'woods');
  await until(page, (s) => s.screen === 'end');
  await page.keyboard.up('ArrowRight');
  const escaped = await status(page);
  assert.equal(escaped.outcome, 'escaped');
  assert.equal(escaped.lives, 3);
  assert.equal(escaped.distance, 388);
  await mark(page, 'keyboard-escaped');
  console.log(`Keyboard-only escape: ${escaped.distance} yd, ${escaped.score} score, ${escaped.lives} hearts. ESCAPED and restart prompt displayed.`);
}

async function checkOffline() {
  const context = await browser.newContext(options);
  await context.setOffline(true);
  const page = await context.newPage();
  watch(page);
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.goto(new URL('./game/index.html?seed=1&inspect=1', import.meta.url).href);
  await until(page, (s) => s.screen === 'title');
  await start(page, 'Space');
  await page.setViewportSize({ width: 960, height: 600 });
  const from = (await status(page)).x;
  await page.keyboard.down('d');
  await until(page, (s, x) => s.x > x + 120, from);
  await page.keyboard.up('d');
  assert.ok(requests.length >= 2 && requests.every((url) => url.startsWith('file:')));
  console.log(`Offline probe: with network disabled, file:// opened, resized to 960×600, and the turkey moved. ${requests.length} requests, all local files.`);
  await context.close();
}

try {
  await mkdir(folder, { recursive: true });
  await checkOffline();
  const page = await browser.newPage(options);
  watch(page);
  await audioProbe(page);
  await page.goto(new URL('?seed=1&inspect=1', base).href);
  await until(page, (s) => s.screen === 'title');
  try {
    await checkStealth(page);
    await checkCarved(page);
    await checkEscape(page);
  } catch (error) {
    console.error('Last browser frame:', await status(page));
    await mark(page, 'unexpected');
    throw error;
  }
  assert.deepEqual(failures, []);
  console.log('PASS: no browser errors.');
} finally {
  await browser.close();
}
