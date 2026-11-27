// Predictable hazard cycles and collision geometry shared by gameplay, art and the shot pilot.
import { FIELD } from './config.js';
import { clamp, lerp, smooth, unit } from './math.js';

const BLADE_TIP = 70;
export const BLADE_LENGTH = BLADE_TIP;

function phaseAt(config, time) {
  return (time + config.offset) % config.period;
}

function sampleKnife(config, time) {
  const phase = phaseAt(config, time);
  const cycle = Math.floor((time + config.offset) / config.period);
  const ready = phase >= config.warnAt && phase < config.swingAt;
  const active = phase >= config.swingAt && phase < config.swingAt + config.swingFor;
  const progress = unit((phase - config.swingAt) / config.swingFor);
  // Alternating strokes start where the previous stroke ended, so the knife never snaps to reset.
  const side = (cycle % 2 === 0 ? 1 : -1) * (config.firstSide ?? 1);
  const lift = ready ? Math.sin(Math.PI * unit((phase - config.warnAt) / (config.swingAt - config.warnAt))) * 0.17 : 0;
  const angle = side * (lerp(-1.12, 1.12, smooth(progress)) - lift);
  let area = null;
  if (active) {
    const depth = Math.cos(angle);
    const a = Math.max(config.length + 8, (FIELD.ground - 61 - config.y) / depth);
    const b = Math.min(config.length + BLADE_TIP, (FIELD.ground + 5 - config.y) / depth);
    if (a <= b) {
      const dx = Math.sin(angle);
      const left = config.x + Math.min(dx * a, dx * b) - 17;
      const right = config.x + Math.max(dx * a, dx * b) + 17;
      area = { left, right };
    }
  }
  return { ...config, cycle, ready, active, progress, angle, side, area };
}

function sampleOven(config, time) {
  const phase = phaseAt(config, time);
  const cycle = Math.floor((time + config.offset) / config.period);
  const left = config.x - config.width / 2;
  const right = config.x + config.width / 2;
  const ready = phase >= config.warnAt && phase < config.fireAt;
  const active = phase >= config.fireAt && phase < config.fireAt + config.fireFor;
  const progress = clamp((phase - config.fireAt) / config.fireFor, 0, 1);
  return { ...config, cycle, ready, active, progress, left, right, area: active ? { left, right } : null };
}

export function sampleHazards(stage, time) {
  return {
    knife: stage.knife ? sampleKnife(stage.knife, time) : null,
    oven: stage.oven ? sampleOven(stage.oven, time) : null,
  };
}

export const gapFrom = (x, area) => Math.max(area.left - x, x - area.right, 0);

export function hazardContact(hazards, x, radius = 13) {
  for (const name of ['oven', 'knife']) {
    const hazard = hazards[name];
    if (hazard?.area && gapFrom(x, hazard.area) < radius) return name;
  }
  return null;
}
