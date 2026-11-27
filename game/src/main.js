// Boots the game, routes keyboard and audio events, and runs a single fixed-step screen loop.
import { BEST_KEY, LIVES, STEP } from './config.js';
import { createAudio } from './audio.js';
import { detectionState } from './detection.js';
import { ACTION, createInput } from './input.js';
import { createRenderer } from './render.js';
import { SHOTS, stageShot } from './shots.js';
import { createWorld } from './world.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : SHOTS.includes(shot) ? 1 : Math.floor(Math.random() * 4294967296);
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas, seed);

function readBest() {
  try { return Math.max(0, Number.parseInt(localStorage.getItem(BEST_KEY) ?? '0', 10) || 0); }
  catch { return 0; }
}

function saveBest(score) {
  try { localStorage.setItem(BEST_KEY, String(score)); }
  catch { /* Storage is optional on a local file or in a private window. */ }
}

function announce(message) {
  if (status.textContent !== message) status.textContent = message;
}

function publish(screen, state, muted) {
  canvas.dataset.screen = screen;
  canvas.dataset.stage = state.stage.id;
  canvas.dataset.detection = detectionState(state.jed);
  if (!params.has('inspect')) return;
  const { player: p, jed, beam, hazards, stage } = state;
  // A read-only DOM snapshot for browser checks; none of the simulation is exposed to the page.
  canvas.dataset.run = JSON.stringify({
    screen, x: p.x, vx: p.vx, dash: p.dash, cooldown: p.cooldown, cover: p.cover?.kind ?? null,
    stage: stage.id, stageX: stage.start, time: state.time, roomTime: state.stageTime,
    jed: jed?.x ?? null, face: jed?.face ?? null, mode: jed?.mode ?? null, search: jed?.search ?? null,
    seen: jed?.seen ?? false, meter: jed?.meter ?? 0, lost: jed?.lost ?? 0, lastSeen: jed?.lastSeen ?? null,
    beam: beam ? { x: beam.x, end: beam.end, length: beam.length, reach: beam.reach, blocked: beam.block?.kind ?? null } : null,
    knife: hazards.knife ? { active: hazards.knife.active, ready: hazards.knife.ready, angle: hazards.knife.angle, area: hazards.knife.area } : null,
    oven: hazards.oven ? { active: hazards.oven.active, ready: hazards.oven.ready } : null,
    lives: state.lives, hit: state.hit?.cause ?? null, outcome: state.outcome, score: state.score, distance: state.distance, shadow: state.shadow, muted,
  });
}

function runShot(name) {
  const { screen, state } = stageShot(name, seed);
  renderer.snap();
  requestAnimationFrame(() => {
    renderer.draw(state, screen, state.score, false);
    publish(screen, state, false);
    requestAnimationFrame(() => {
      renderer.draw(state, screen, state.score, false);
      window.__shotReady = true;
    });
  });
}

function runGame() {
  const audio = createAudio();
  const input = createInput(canvas, audio.unlock);
  let world = createWorld(seed);
  let screen = 'title';
  let best = readBest();
  let muted = false;
  let queuedDash = false;
  let accumulator = 0;
  let last = performance.now();
  let nextFoot = 0;
  let nextPulse = 0;

  function start() {
    world = createWorld(seed);
    screen = 'play';
    accumulator = 0;
    queuedDash = false;
    nextFoot = 0;
    nextPulse = 0;
    renderer.snap();
    audio.play('start');
    announce(`Farm yard. ${LIVES} hearts. Stay out of Jed’s lantern.`);
  }

  function pause() {
    screen = 'paused';
    accumulator = 0;
    queuedDash = false;
    announce('Paused. Press P to resume.');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION.mute) {
      muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if ((screen === 'title' || screen === 'end') && actions & (ACTION.start | ACTION.restart)) start();
    else if (screen === 'play' && actions & ACTION.pause) pause();
    else if (screen === 'paused' && actions & (ACTION.pause | ACTION.start)) {
      screen = 'play';
      announce('Back to the escape.');
    } else if (screen === 'play' && actions & ACTION.dash) queuedDash = true;
  }

  function playTurn() {
    const events = world.step(STEP, input.direction(), queuedDash);
    queuedDash = false;
    const state = world.state;
    for (const event of events) {
      if (event !== 'seen' && event !== 'spotted' && event !== 'room') audio.play(event);
    }
    if (state.time >= nextPulse && (state.jed?.seen || state.jed?.mode === 'chase')) {
      audio.play('seen');
      nextPulse = state.time + (state.jed?.mode === 'chase' ? 0.39 : 0.67);
    }
    if (state.time >= nextFoot && Math.abs(state.player.vx) > 55) {
      audio.play('step');
      nextFoot = state.time + (state.player.dash > 0 ? 0.11 : 0.22);
    }
    if (state.outcome) {
      screen = 'end';
      renderer.snap();
      if (state.score > best) {
        best = state.score;
        saveBest(best);
      }
      announce(`${state.outcome === 'escaped' ? 'Escaped!' : 'Carved.'} Score ${state.score}, distance ${state.distance} yards. Press R to run again.`);
    } else if (events.includes('hit')) announce(`One heart lost. ${state.lives} left. Back to the entrance.`);
    else if (events.includes('room')) announce(`${state.stage.name}. ${state.lives} hearts.`);
    else if (events.includes('chase')) announce('Chased! Break line of sight.');
    else if (events.includes('search')) announce('Jed is searching. Wait out the sweep.');
    else if (events.includes('spotted')) announce('Spotted. Dash to cover.');
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const delta = Math.max(0, Math.min(0.125, (now - last) / 1000));
    last = now;
    handleActions();
    if (screen === 'title' || screen === 'play') accumulator += delta;
    else accumulator = 0;
    while (accumulator >= STEP && (screen === 'title' || screen === 'play')) {
      accumulator -= STEP;
      if (screen === 'title') world.step(STEP);
      else playTurn();
    }
    const state = world.state;
    renderer.draw(state, screen, Math.max(best, state.score), muted, delta);
    publish(screen, state, muted);
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    input.clear();
    if (screen === 'play') pause();
  });
  announce('Last Gobble. Press Enter or Space to begin the escape.');
  requestAnimationFrame(frame);
}

if (SHOTS.includes(shot)) runShot(shot);
else runGame();
