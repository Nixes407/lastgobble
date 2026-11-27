// Jed’s horizontal line of sight, cover clipping, and patrol → chase → search behavior.
import { FIELD, JED } from './config.js';
import { approach, clamp, unit } from './math.js';

export function coverAt(stage, x) {
  return stage.cover.find((prop) => x >= prop.left && x <= prop.right) ?? null;
}

export function createFarmer(stage) {
  const route = stage.patrol;
  if (!route) return null;
  return {
    x: stage.start + route.start, face: route.face, speed: 0, gait: 0,
    mode: 'patrol', wait: 0, meter: 0, seen: false, lost: 0, lastSeen: 0,
    search: 'walk', searchTime: 0, sweepFace: route.face, bark: '', barkTime: 0,
  };
}

export function lanternBeam(jed, stage) {
  const sweep = jed.mode === 'search' && jed.search === 'sweep'
    ? jed.sweepFace * Math.cos(jed.searchTime * 4.35) : jed.face;
  const dir = sweep < 0 ? -1 : 1;
  const x = jed.x + JED.reach * sweep;
  const y = FIELD.ground - 55 + Math.sin(jed.gait) * Math.min(3, jed.speed / 78);
  const reach = stage.patrol.range * (0.21 + 0.79 * Math.abs(sweep));
  let length = reach;
  let block = null;
  for (const prop of stage.cover) {
    const gap = dir > 0 ? prop.left - x : x - prop.right;
    const raisedIntoCover = x >= prop.left && x <= prop.right && (dir > 0 ? jed.x < prop.left : jed.x > prop.right);
    if (raisedIntoCover || (gap >= 0 && gap < length)) {
      length = Math.max(0, gap);
      block = prop;
    }
  }
  // The lantern does not shine through a room's threshold either: clip the beam
  // to this stage and mark that boundary so the renderer can draw the cut.
  let edge = null;
  const boundary = dir > 0 ? stage.end - x : x - stage.start;
  if (boundary <= 0) {
    length = 0;
    block = null;
  } else if (boundary < length) {
    length = boundary;
    block = null;
    edge = dir > 0 ? 'end' : 'start';
  }
  return { x, y, dir, reach, length, end: x + dir * length, block, edge };
}

function canSee(beam, player) {
  const along = (player.x - beam.x) * beam.dir;
  return !player.cover && beam.length > 0 && along >= -9 && along <= beam.length;
}

function bark(jed, text) {
  jed.bark = text;
  jed.barkTime = 2.3;
}

function moveFarmer(jed, target, speed, dt) {
  const from = jed.x;
  if (Math.abs(target - from) > 2) jed.face = Math.sign(target - from);
  jed.x = approach(from, target, speed * dt);
  jed.speed = Math.abs(jed.x - from) / dt;
  jed.gait += Math.abs(jed.x - from) * 0.059;
}

function patrol(jed, stage, dt) {
  const route = stage.patrol;
  const target = stage.start + (jed.face > 0 ? route.right : route.left);
  if (jed.wait > 0) {
    jed.wait -= dt;
    if (jed.wait <= 0) jed.face *= -1;
    return;
  }
  moveFarmer(jed, target, route.speed, dt);
  if (jed.x === target) jed.wait = 0.58;
}

function search(jed, dt) {
  if (jed.search === 'walk') {
    moveFarmer(jed, jed.lastSeen, JED.searchSpeed, dt);
    if (jed.x !== jed.lastSeen) return;
    jed.search = 'sweep';
    jed.sweepFace = jed.face;
  }
  jed.searchTime += dt;
  jed.face = Math.sign(jed.sweepFace * Math.cos(jed.searchTime * 4.35));
  if (jed.searchTime >= JED.sweepTime) {
    jed.mode = 'patrol';
    jed.wait = 0;
  }
}

export function stepFarmer(jed, stage, player, dt, random, events) {
  if (!jed) return null;
  jed.speed = 0;
  jed.barkTime = Math.max(0, jed.barkTime - dt);
  if (jed.mode === 'patrol') patrol(jed, stage, dt);
  else if (jed.mode === 'chase') {
    // Jed overruns the corner on momentum, then doubles back to the exact last sighting.
    const lead = jed.lost > 0 ? jed.face * 94 : 0;
    const target = clamp(jed.lastSeen + lead, stage.start + 12, stage.end - 12);
    moveFarmer(jed, target, JED.chaseSpeed, dt);
  } else search(jed, dt);

  const beam = lanternBeam(jed, stage);
  const saw = jed.seen;
  jed.seen = canSee(beam, player);
  if (jed.seen) {
    jed.lastSeen = player.x;
    if (!saw) events.push('seen');
  }

  if (jed.mode === 'chase') {
    jed.lost = jed.seen ? 0 : jed.lost + dt;
    if (jed.lost >= JED.loseTime) {
      jed.mode = 'search';
      jed.search = 'walk';
      jed.searchTime = 0;
      jed.meter = 0;
      bark(jed, random() < 0.64 ? 'Where’d you go?' : 'Not under the feathers…');
      events.push('search');
    }
  } else if (jed.seen) {
    const previous = jed.meter;
    jed.meter = unit(jed.meter + dt / JED.detectTime);
    if (jed.meter >= 1 - 1e-6) {
      jed.meter = 1;
      jed.mode = 'chase';
      jed.lost = 0;
      bark(jed, 'Come back here, dinner!');
      events.push('chase');
    } else if (previous < 0.52 && jed.meter >= 0.52) {
      bark(jed, random() < 0.55 ? 'I heard that!' : 'Hold your gravy…');
      events.push('spotted');
    }
  } else {
    jed.meter = Math.max(0, jed.meter - dt * 0.86);
  }
  return beam;
}

export function detectionState(jed) {
  if (jed?.mode === 'chase') return 'CHASED';
  if (jed?.seen) return jed.meter >= 0.52 ? 'SPOTTED' : 'WATCHED';
  if (jed?.mode === 'search') return 'SEARCHING';
  return 'HIDDEN';
}
