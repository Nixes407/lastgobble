// Fixed-step gameplay: motion, stage checkpoints, hazard contact, hearts, and escape scoring.
import { FIELD, FINISH, JED, LIVES, PLAYER, STAGES, UNITS_PER_YARD } from './config.js';
import { coverAt, createFarmer, lanternBeam, stepFarmer } from './detection.js';
import { gapFrom, hazardContact, sampleHazards } from './hazards.js';
import { approach, clamp } from './math.js';
import { createRandom } from './random.js';

function placeRoom(room) {
  return {
    ...room,
    cover: room.cover.map((item) => {
      const x = room.start + item.x;
      return { ...item, x, left: x - item.width / 2, right: x + item.width / 2 };
    }),
    knife: room.knife ? { ...room.knife, x: room.start + room.knife.x } : null,
    oven: room.oven ? { ...room.oven, x: room.start + room.oven.x } : null,
  };
}

function makeState() {
  const stages = STAGES.map(placeRoom);
  const stage = stages[0];
  const jed = createFarmer(stage);
  return {
    stages, stage, stageTime: 0, stageHits: 0, stageSeen: false,
    player: { x: PLAYER.start, vx: 0, face: 1, gait: 0, dash: 0, cooldown: 0, grace: 0, cover: null },
    jed, beam: lanternBeam(jed, stage), hazards: sampleHazards(stage, 0),
    time: 0, lives: LIVES, outcome: null, score: 0, distance: 0, maxX: PLAYER.start,
    shadow: 1, shadowDistance: 0, shadowPoints: 0, bonusPoints: 0,
    chaseAwardX: -Infinity, near: null, nearAwards: new Set(), flash: null, hit: null,
  };
}

function movePlayer(state, direction, dash, dt, events) {
  const p = state.player;
  const from = p.x;
  p.grace = Math.max(0, p.grace - dt);
  p.cooldown = Math.max(0, p.cooldown - dt);
  if (direction && p.dash <= 0) p.face = direction;
  if (dash && p.cooldown === 0) {
    p.dash = PLAYER.dashTime;
    p.cooldown = PLAYER.cooldown;
    events.push('dash');
  }
  if (p.dash > 0) {
    p.vx = p.face * PLAYER.dashSpeed;
  } else {
    p.vx = approach(p.vx, direction * PLAYER.speed, dt * (direction ? PLAYER.acceleration : PLAYER.friction));
  }
  p.x = clamp(p.x + p.vx * dt, state.stage.start + (state.stage.index ? 0 : 39), FINISH);
  p.gait += Math.abs(p.x - from) * 0.083;
  if (p.dash > 0) {
    p.dash = Math.max(0, p.dash - dt);
    if (p.dash === 0) p.vx = p.face * PLAYER.speed;
  }
}

function award(state, points, label, events) {
  state.bonusPoints += points;
  state.flash = { time: state.time, points, label };
  events.push('bonus');
}

function nextRoom(state, events) {
  if (state.stageHits === 0) award(state, state.stageSeen ? 185 : 310, state.stageSeen ? 'CLEAN EXIT' : 'GHOST EXIT', events);
  state.stage = state.stages[state.stage.index + 1];
  state.stageHits = 0;
  state.stageSeen = false;
  state.stageTime = 0;
  state.jed = createFarmer(state.stage);
  state.near = null;
  state.nearAwards.clear();
  events.push('room');
}

function takeHit(state, cause, events) {
  const p = state.player;
  state.lives -= 1;
  state.stageHits += 1;
  state.hit = { x: p.x, time: state.time, cause };
  state.near = null;
  state.shadow = 1;
  state.shadowDistance = 0;
  p.dash = 0;
  p.vx = 0;
  events.push('hit');
  if (state.lives === 0) {
    state.outcome = 'carved';
    return;
  }
  p.x = state.stage.start + (state.stage.index ? 78 : PLAYER.start);
  p.face = 1;
  p.grace = PLAYER.grace;
  p.cooldown = 0;
  p.cover = coverAt(state.stage, p.x);
  state.jed = createFarmer(state.stage);
  state.beam = state.jed ? lanternBeam(state.jed, state.stage) : null;
}

function closeCalls(state, events) {
  const p = state.player;
  let candidate = null;
  for (const name of ['knife', 'oven']) {
    const item = state.hazards[name];
    if (!item?.area || gapFrom(p.x, item.area) > 47 || Math.abs(p.vx) < 75 || p.grace > 0) continue;
    const key = `${name}:${item.cycle}`;
    if (!state.nearAwards.has(key)) candidate = key;
  }
  if (state.near && candidate !== state.near) {
    state.nearAwards.add(state.near);
    award(state, 75, 'CLOSE CALL', events);
  }
  state.near = candidate;
}

function countProgress(state) {
  const advance = Math.max(0, state.player.x - state.maxX);
  state.maxX += advance;
  state.distance = Math.floor((state.maxX - PLAYER.start) / UNITS_PER_YARD);
  if (state.jed?.seen) {
    state.stageSeen = true;
    state.shadow = 1;
    state.shadowDistance = 0;
  } else {
    state.shadowDistance += advance;
    state.shadow = Math.min(5, 1 + Math.floor(state.shadowDistance / 112));
    state.shadowPoints += advance * 0.13 * state.shadow;
  }
  state.score = Math.floor((state.maxX - PLAYER.start) * 0.24 + state.shadowPoints + state.bonusPoints);
}

export function createWorld(seed) {
  let state = makeState();
  const random = createRandom(seed);
  const events = [];
  return {
    get state() { return state; },
    step(dt, direction = 0, dash = false) {
      events.length = 0;
      if (state.outcome) return events;
      state.time += dt;
      state.stageTime += dt;
      movePlayer(state, direction, dash, dt, events);
      if (state.player.x >= state.stage.end) nextRoom(state, events);
      state.player.cover = coverAt(state.stage, state.player.x);

      const before = state.hazards;
      state.hazards = sampleHazards(state.stage, state.stageTime);
      for (const name of ['knife', 'oven']) {
        const hazard = state.hazards[name];
        if (hazard?.ready && !before[name]?.ready && Math.abs(hazard.x - state.player.x) < 420) events.push(name);
      }

      state.beam = stepFarmer(state.jed, state.stage, state.player, dt, random, events);
      if (events.includes('search') && state.maxX - state.chaseAwardX > 110) {
        state.chaseAwardX = state.maxX;
        award(state, 150, 'LOST JED', events);
      }
      countProgress(state);

      const jed = state.jed;
      const p = state.player;
      const grabbed = jed?.mode === 'chase' && !p.cover && Math.abs(jed.x - p.x) < JED.grab;
      const hazard = hazardContact(state.hazards, p.x);
      if (p.grace <= 0 && (grabbed || hazard)) takeHit(state, grabbed ? 'jed' : hazard, events);
      else closeCalls(state, events);

      if (state.player.x >= FINISH) {
        state.outcome = 'escaped';
        award(state, 500 + 125 * state.lives, 'WOODLAND ESCAPE', events);
        state.score += state.flash.points;
        events.push('escape');
      }
      return events;
    },
  };
}

export function footHeight(state) {
  if (!state.hit || state.player.grace === 0) return FIELD.ground;
  const t = (state.time - state.hit.time) / 0.52;
  return FIELD.ground - (t < 1 ? Math.sin(Math.PI * t) * 31 : 0);
}
