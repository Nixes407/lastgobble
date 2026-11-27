// Caches the painted backdrops and lays out the farm’s continuous thresholds and atmosphere.
import { dustGrain, label, linear, oval, poly, radial, rect, stroke } from './art.js';
import { FIELD, PALETTE, SERIF, STAGES } from './config.js';
import { paintBarn, paintKitchen } from './interiors.js';
import { createRandom } from './random.js';
import { paintWoods, paintYard, trailSign } from './terrain.js';

const ROOM_PAINTERS = { yard: paintYard, barn: paintBarn, kitchen: paintKitchen, woods: paintWoods };

function plate(ctx, x, y, title) {
  poly(ctx, [[x - 66, y - 24], [x + 64, y - 25], [x + 71, y - 12], [x + 65, y + 1], [x - 66, y + 2], [x - 72, y - 11]], '#422d3c', '#ba9069', 1.6);
  stroke(ctx, [[x - 61, y - 19], [x + 58, y - 20]], '#e3b7838c', 0.9);
  label(ctx, title, x, y - 5, { font: SERIF, size: 14, spacing: 1.25, align: 'center', color: PALETTE.cream });
}

function threshold(ctx, stage) {
  const x = stage.start;
  const y = stage.id === 'woods' ? 242 : 160;
  const g = FIELD.ground;
  const wood = stage.id === 'woods' ? '#3d5550' : '#503644';
  const rim = stage.id === 'woods' ? '#a8b590' : '#bb8a69';
  const rail = linear(ctx, x - 17, y, x + 18, y, [[0, '#221b2a'], [0.38, wood], [0.83, '#5f4a50'], [1, '#201e2c']]);
  poly(ctx, [[x - 17, g], [x - 18, y + 3], [x + 17, y + 1], [x + 16, g]], rail, '#242029');
  stroke(ctx, [[x - 12, g - 1], [x - 13, y + 7]], `${rim}9a`, 2.55);
  stroke(ctx, [[x + 13, y + 7], [x + 13, g - 5]], `${rim}69`, 2);
  poly(ctx, [[x - 70, y + 18], [x - 68, y - 7], [x + 67, y - 8], [x + 69, y + 18]], wood, rim, 1.3);
  for (let i = 0; i < 5; i += 1) {
    const dx = i % 2 ? 7 : -7;
    stroke(ctx, [[x + dx, y + 34 + i * 38], [x + dx - 2, Math.min(g - 7, y + 55 + i * 38)]], `${rim}47`, 1.2);
  }
  plate(ctx, x, y + 22, stage.id === 'woods' ? 'HARVEST WOODS' : stage.name);
  const step = [[x - 22, g + 6], [x - 17, g - 4], [x + 20, g - 4], [x + 24, g + 7]];
  poly(ctx, step, '#58444b', '#ae8e727e', 1);
}

function cachedCanvas(width, paint) {
  const backing = document.createElement('canvas');
  backing.width = width;
  backing.height = FIELD.height;
  paint(backing.getContext('2d'));
  return backing;
}

export function createScenePainter(seed) {
  const cards = STAGES.map((stage, i) => cachedCanvas(stage.length, (ctx) => {
    const random = createRandom(seed ^ ((i + 1) * 0x4de215));
    ROOM_PAINTERS[stage.id](ctx, stage.length, random);
    if (stage.id === 'yard') trailSign(ctx, 114, FIELD.ground - 18, 0.8, 'BACK FORTY', 'JED’S LAND');
    if (stage.id === 'woods') trailSign(ctx, 472, FIELD.ground - 4, 1.1, 'HARVEST WOODS', 'FREE RANGE');
    if (stage.id === 'barn' || stage.id === 'kitchen') dustGrain(ctx, stage.length, FIELD.height, random, 3040);
  }));
  const title = cachedCanvas(FIELD.width, (ctx) => paintYard(ctx, FIELD.width, createRandom(seed ^ 0x7771), true));
  const escape = cachedCanvas(FIELD.width, (ctx) => paintWoods(ctx, FIELD.width, createRandom(seed ^ 0x9212), true));
  const random = createRandom(seed ^ 0x2f8a223);
  const motes = Array.from({ length: 47 }, () => ({ x: random() * FIELD.width, y: random() * 330, r: 0.5 + random() * 2.3, v: 8 + random() * 21 }));
  const blades = Array.from({ length: 93 }, () => ({ x: random() * (FIELD.width + 85), h: 5 + random() ** 2 * 44, w: random() * 3 + 1, lean: random() * 2 - 1 }));

  function paintRooms(ctx, camera) {
    for (let i = 0; i < STAGES.length; i += 1) {
      const stage = STAGES[i];
      if (stage.end < camera - 72 || stage.start > camera + FIELD.width + 72) continue;
      ctx.drawImage(cards[i], stage.start, 0);
    }
    for (const stage of STAGES.slice(1)) {
      if (stage.start > camera - 90 && stage.start < camera + FIELD.width + 90) threshold(ctx, stage);
    }
  }

  function particles(ctx, time, camera, indoor, bright = false) {
    for (const { x: origin, y, r, v } of motes) {
      const x = ((origin + time * v - camera * 0.18) % FIELD.width + FIELD.width) % FIELD.width;
      const dy = 91 + y + 8 * Math.sin(x * 0.009 + time * 0.8);
      if (r > 2.2 && !indoor) {
        oval(ctx, x, dy, r * 1.72, r * 0.53, bright ? '#e7bc8d80' : '#df98717d', Math.sin(time + origin) * 1.25);
      } else {
        oval(ctx, x, dy, r * 0.47, r * 0.39, bright ? '#ffeead94' : '#f8d48b65');
      }
    }
  }

  function grass(ctx, camera, y, time, cool, big = false) {
    for (const blade of blades) {
      const span = FIELD.width + 85;
      const x = ((blade.x - camera * 1.24) % span + span) % span - 45;
      const h = blade.h * (big ? 1.8 : 0.72);
      const sway = (blade.lean * 0.51 + 0.12 * Math.sin(time * 1.2 + blade.x)) * h;
      poly(ctx, [[x - blade.w, y + 7], [x + sway, y - h], [x + blade.w + 4, y + 10]], cool ? '#142a2b' : '#211c2a');
      if (h > 20) stroke(ctx, [[x + blade.w, y], [x + sway, y - h]], cool ? '#7294765e' : '#a86f5954', 0.9);
    }
  }

  return {
    paintRooms, particles, grass,
    poster(ctx, escaped) { ctx.drawImage(escaped ? escape : title, 0, 0); },
  };
}

export function vignette(ctx, strength = 1) {
  ctx.save();
  ctx.globalAlpha = strength;
  const { width: w, height: h } = FIELD;
  rect(ctx, 0, 0, w, h, radial(ctx, w * 0.53, h * 0.55, 685, [[0, '#13121d00'], [0.65, '#13121d00'], [1, '#100e1b79']]));
  rect(ctx, 0, 0, w, h, linear(ctx, 0, 0, 0, h, [[0, '#14112054'], [0.25, '#14112000'], [0.72, '#14112000'], [1, '#141120ac']]));
  ctx.restore();
}
