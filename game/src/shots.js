// Directs the four reproducible camera takes using only ordinary movement and dash input.
import { PLAYER, STEP } from './config.js';
import { hazardContact, sampleHazards } from './hazards.js';
import { approach } from './math.js';
import { createWorld } from './world.js';

export const SHOTS = ['title', 'chase', 'kitchen', 'escaped'];

function seek(player, x) {
  const stoppingPoint = player.x + player.vx * Math.abs(player.vx) / (2 * PLAYER.friction);
  return Math.abs(x - stoppingPoint) < 4 ? 0 : Math.sign(x - stoppingPoint);
}

// Check the next second of the prop cycles before committing to a crossing.
function crossingIsClear(state, dash) {
  if (!state.stage.knife && !state.stage.oven) return true;
  let x = state.player.x;
  let vx = state.player.vx;
  let burst = dash ? PLAYER.dashTime : state.player.dash;
  for (let i = 1; i <= 59; i += 1) {
    if (burst > 0) {
      vx = PLAYER.dashSpeed;
      burst -= STEP;
      if (burst <= 0) vx = PLAYER.speed;
    } else vx = approach(vx, PLAYER.speed, STEP * PLAYER.acceleration);
    x += vx * STEP;
    if (hazardContact(sampleHazards(state.stage, state.stageTime + i * STEP), x, 18)) return false;
  }
  return true;
}

function crossProperty(state) {
  const { player: p, stage, jed } = state;
  if (p.dash > 0) return [1, false];
  if (stage.knife) {
    // Wait out the first stroke in the last cover before the rafters, then cross behind it.
    const shelter = stage.cover[1];
    const swingEnds = stage.knife.swingAt + stage.knife.swingFor - stage.knife.offset;
    const fireEnds = stage.oven ? stage.oven.fireAt + stage.oven.fireFor - stage.oven.offset : 0;
    if (state.stageTime < Math.max(swingEnds, fireEnds) + 0.05 && p.x < shelter.right) {
      return [seek(p, shelter.x - 12), false];
    }
  }
  const underPressure = jed && ((jed.seen && jed.meter > 0.61) || (jed.mode === 'chase' && p.x > jed.x));
  const walk = crossingIsClear(state, false);
  if (p.cooldown === 0 && (!walk || underPressure) && crossingIsClear(state, true)) return [1, true];
  return [walk ? 1 : 0, false];
}

function playTake(world, name) {
  let frame = null;
  let quality = -Infinity;
  let kitchenEntry = false;
  for (let tick = 0; tick < 6200 && !world.state.outcome; tick += 1) {
    const state = world.state;
    const { player: p, jed, stage } = state;
    let steering;
    if (name === 'chase') {
      const mark = stage.cover[0].right + 83;
      steering = jed.mode === 'chase' ? [-1, p.cooldown === 0] : [seek(p, mark), false];
    } else if (name === 'kitchen' && stage.id === 'kitchen') {
      kitchenEntry = true;
      steering = [seek(p, stage.start + 647), false];
    } else steering = crossProperty(state);
    world.step(STEP, ...steering);

    if (name === 'chase' && jed.mode === 'chase' && jed.seen && p.x < jed.x && !p.cover) {
      const rank = (jed.x - p.x) * 0.6 + Math.min(400, Math.max(0, -p.vx)) * 0.35 - Math.abs(p.x - 419) * 1.4;
      if (rank > quality) {
        frame = structuredClone(state);
        quality = rank;
      }
    }
    if (name === 'chase' && frame && (p.cover || state.lives < 3)) break;
    if (name === 'chase' && (tick > 1860 || stage !== state.stage)) break;

    if (name === 'kitchen' && kitchenEntry && jed?.seen && !p.cover && state.hazards.oven?.active && state.hazards.knife?.area) {
      const { knife, oven } = state.hazards;
      const rank = 110 * Math.sin(Math.PI * oven.progress) - Math.abs(knife.angle - 0.29) * 50 - (state.hit ? 20 : 0);
      if (rank > quality) {
        frame = structuredClone(state);
        quality = rank;
      }
    }
    if (name === 'kitchen' && kitchenEntry && (stage !== state.stage || (frame && state.stageTime > 5))) break;
  }
  return frame;
}

export function stageShot(name, seed) {
  const world = createWorld(seed);
  if (name === 'title') {
    for (let tick = 0; tick < 87; tick += 1) world.step(STEP);
    return { screen: 'title', state: world.state };
  }
  const selected = playTake(world, name);
  if (name === 'escaped' && world.state.outcome === 'escaped') return { screen: 'end', state: world.state };
  if (selected) return { screen: 'play', state: selected };
  const s = world.state;
  throw new Error(`No ${name} take: ${s.stage.id} at ${Math.round(s.player.x - s.stage.start)}, ${s.outcome ?? s.lives + ' hearts'}`);
}
