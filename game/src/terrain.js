// Illustrates the dusk farm, its fencerows, and the moonlit Harvest Woods in layers of ink.
import { dustGrain, label, linear, oval, poly, radial, rect, stroke } from './art.js';
import { FIELD, SERIF } from './config.js';
import { lerp } from './math.js';

const GROUND = FIELD.ground;

function ridge(ctx, width, y, amplitude, layers, color, random) {
  const points = [[0, y]];
  for (let i = 1; i <= layers; i += 1) {
    points.push([i * width / layers, y + (random() - 0.5) * amplitude]);
  }
  points.push([width, GROUND + 3], [0, GROUND + 3]);
  poly(ctx, points, color);
}

function spruce(ctx, x, y, height, width, color, random) {
  const lean = (random() - 0.5) * width * 0.45;
  rect(ctx, x - 1.6, y - height * 0.43, width * 0.11, height * 0.49, color);
  const left = [[x + lean, y - height]];
  const right = [];
  for (let i = 1; i <= 7; i += 1) {
    const t = i / 8;
    const cx = lerp(x + lean, x, t);
    const cy = y - height * (1 - t);
    const span = t * width * (0.6 + random() * 0.27);
    left.push([cx - span, cy], [cx - span * 0.54, cy - height * 0.017]);
    right.unshift([cx + span * 0.53, cy - height * 0.019], [cx + span * (0.82 + random() * 0.4), cy + height * 0.036]);
  }
  poly(ctx, [...left, [x, y - height * 0.13], ...right], color);
}

function treeline(ctx, width, baseline, count, size, color, random, open = false) {
  for (let n = 0; n < count; n += 1) {
    const x = width * (n + random() * 0.9) / count;
    const y = baseline + random() * 16;
    const h = size * (0.3 + random() * 0.95);
    const taper = open && x > width * 0.62 && x < width * 0.85 ? 0.37 : 1;
    spruce(ctx, x, y, h * taper, h * 0.23, color, random);
  }
}

function sunDisk(ctx, x, y, r, random, moon = false) {
  const wash = moon ? '#e0ecba50' : '#ffb570a0';
  rect(ctx, x - r * 3, y - r * 3, r * 6, r * 6,
    radial(ctx, x, y, r * 3, [[0, wash], [0.41, moon ? '#deebb747' : '#f0a18365'], [1, '#ed955900']]));
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  rect(ctx, x - r, y - r, r * 2, r * 2, linear(ctx, x, y - r, x, y + r, moon
    ? [[0, '#eeedbb'], [0.71, '#cee3ba'], [1, '#9bc3b0']]
    : [[0, '#f1ab86'], [0.49, '#ffd097'], [1, '#ef8266']]));
  for (let n = 0; n < 32; n += 1) {
    const yy = y - r + random() * r * 2;
    rect(ctx, x - r + random() * r * 0.83, yy, r * (0.77 + random() * 1.2), 0.7 + random() * 2.6, moon ? '#709a8a26' : '#8a4a6524');
  }
  ctx.restore();
}

function skyStreaks(ctx, width, random, cool) {
  for (let i = 0; i < 27; i += 1) {
    const x = random() * width;
    const y = 94 + random() * 229;
    const span = 27 + random() * 237;
    const h = 1 + random() * 9;
    const color = cool ? '#c6dcbe35' : '#ffbd902e';
    poly(ctx, [[x - span, y + h], [x - span * 0.28, y], [x + span * 0.72, y - h * 0.25], [x + span, y + h]],
      linear(ctx, x - span, y, x + span, y, [[0, '#ffffff00'], [0.46, color], [1, '#ffffff00']]));
  }
  for (let i = 0; i < 34; i += 1) {
    const x = random() * width;
    const y = random() * 161;
    oval(ctx, x, y, i % 9 ? 0.58 : 1.1, 0.62, i % 7 ? '#e6c5be68' : '#f6dfbd95');
  }
}

export function fence(ctx, left, right, y, spacing, body, edge) {
  for (let x = left; x < right - 8; x += spacing) {
    const next = Math.min(right, x + spacing + 5);
    const wobble = Math.sin(x * 0.08) * 4;
    for (let row = 0; row < 2; row += 1) {
      const yy = y + row * 33;
      poly(ctx, [[x, yy + wobble], [next, yy - wobble * 0.6], [next - 3, yy + 10], [x, yy + 13 + wobble]], body);
      stroke(ctx, [[x + 2, yy + wobble], [next, yy - wobble * 0.6]], edge, 1.7);
    }
    poly(ctx, [[x - 7, y - 15 + wobble], [x + 2, y - 23 + wobble], [x + 10, y - 15 + wobble], [x + 8, y + 83], [x - 8, y + 83]], body);
    stroke(ctx, [[x - 4, y - 13 + wobble], [x - 5, y + 48]], edge, 1.3);
    oval(ctx, x + 2, y + 7, 1.8, 2.1, '#1a1822');
  }
}

function bareBranch(ctx, x, y, length, angle, weight, depth, random, color) {
  const xx = x + Math.cos(angle) * length;
  const yy = y + Math.sin(angle) * length;
  const bend = angle + (random() - 0.5) * 0.53;
  const midX = x + Math.cos(bend) * length * 0.61;
  const midY = y + Math.sin(bend) * length * 0.61;
  const sx = Math.sin(angle) * weight;
  const sy = -Math.cos(angle) * weight;
  poly(ctx, [[x - sx, y - sy], [midX - sx * 0.57, midY - sy * 0.57], [xx, yy], [midX + sx * 0.43, midY + sy * 0.43], [x + sx, y + sy]], color);
  if (depth === 0) return;
  bareBranch(ctx, midX, midY, length * (0.44 + random() * 0.26), angle + 0.48 + random() * 0.42, weight * 0.47, depth - 1, random, color);
  bareBranch(ctx, lerp(midX, xx, 0.52), lerp(midY, yy, 0.52), length * (0.32 + random() * 0.23), angle - 0.48 - random() * 0.58, weight * 0.39, depth - 1, random, color);
  bareBranch(ctx, lerp(midX, xx, 0.78), lerp(midY, yy, 0.78), length * 0.57, angle + (random() - 0.58) * 0.57, weight * 0.37, depth - 1, random, color);
}

export function bareTree(ctx, x, y, scale, color, random) {
  const h = 178 * scale;
  poly(ctx, [[x - 25 * scale, y + 8], [x - 13 * scale, y - h * 0.38], [x - 16 * scale, y - h * 0.73], [x + 8 * scale, y - h], [x + 2 * scale, y - h * 0.42], [x + 15 * scale, y - h * 0.11], [x + 28 * scale, y + 8]], color);
  bareBranch(ctx, x - 6 * scale, y - h * 0.57, h * 0.77, -2.46, 9 * scale, 3, random, color);
  bareBranch(ctx, x - 7 * scale, y - h * 0.76, h * 0.65, -1.68, 7 * scale, 3, random, color);
  bareBranch(ctx, x + 5 * scale, y - h * 0.51, h * 0.55, -0.77, 8 * scale, 3, random, color);
  bareBranch(ctx, x, y - h * 0.62, h * 0.75, -2.95, 6 * scale, 2, random, color);
}

function windmill(ctx, x, y, s, dark, random) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  stroke(ctx, [[-22, 0], [2, -123], [25, 0]], dark, 3.5);
  for (let i = 0; i < 4; i += 1) {
    const yy = -i * 24;
    const w = 22 - i * 3.6;
    stroke(ctx, [[-w, yy], [w - 4, yy - 23], [w, yy]], dark, 1.5);
  }
  ctx.translate(2, -119);
  ctx.rotate(-0.22);
  for (let i = 0; i < 8; i += 1) {
    ctx.rotate(Math.PI / 4);
    poly(ctx, [[0, -6], [28, -6], [41, -1], [26, 4], [1, 2]], dark);
    stroke(ctx, [[26, -6], [42, -1 - random()]], '#c09c8f4b');
  }
  oval(ctx, 0, 0, 5, 5, dark);
  ctx.restore();
}

function farBarn(ctx, x, y, scale, random) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  poly(ctx, [[-131, 0], [-129, -91], [-73, -120], [-17, -149], [82, -141], [137, -42], [139, 0]], '#302338');
  poly(ctx, [[-131, -90], [-83, -139], [-15, -180], [77, -177], [128, -128], [153, -85], [51, -90], [2, -153], [-70, -116]], '#262236');
  poly(ctx, [[-130, -89], [-70, -123], [0, -161], [54, -90], [55, 0], [-131, 0]], '#613942');
  poly(ctx, [[54, -90], [140, -85], [140, 0], [55, 0]], '#422b3c');
  stroke(ctx, [[-132, -92], [-81, -139], [-14, -181], [76, -179], [128, -132], [155, -85]], '#e2a383bb', 2.3);
  stroke(ctx, [[-132, -94], [-68, -127], [0, -164], [57, -90]], '#a36a62', 3.4);
  for (let i = -126; i < 139; i += 8) {
    const start = i < 0 ? -90 + i * 0.48 : Math.min(-81, -161 + i * 1.22);
    stroke(ctx, [[i, start + 7], [i + 0.5, -random() * 13]], i % 5 ? '#21182c39' : '#f1a17828', i % 3 ? 1.2 : 2.8);
  }
  rect(ctx, -29, -79, 57, 79, '#241d2d');
  rect(ctx, -25, -75, 49, 75, '#392637');
  stroke(ctx, [[-25, -70], [21, -7], [23, -71], [-25, -8]], '#75464b', 3.5);
  rect(ctx, -12, -120, 22, 21, '#f8ab64');
  stroke(ctx, [[-1, -122], [-1, -97]], '#56303a', 2);
  rect(ctx, 89, -55, 25, 27, '#d5875c');
  stroke(ctx, [[89, -41], [115, -41]], '#492c32', 2);
  poly(ctx, [[35, -175], [38, -204], [69, -206], [72, -176]], '#3d2d3e');
  poly(ctx, [[28, -203], [52, -219], [75, -204]], '#231e31');
  rect(ctx, 48, -200, 9, 14, '#c4866b');
  ctx.restore();
}

function earth(ctx, width, cool, random) {
  const soil = cool ? [[0, '#4a6251'], [0.42, '#253c35'], [1, '#142825']] : [[0, '#836451'], [0.32, '#533d3e'], [1, '#231e30']];
  rect(ctx, 0, GROUND - 2, width, FIELD.height - GROUND + 2, linear(ctx, 0, GROUND - 2, 0, FIELD.height, soil));
  stroke(ctx, [[0, GROUND - 1], [width, GROUND - 1]], cool ? '#9dbe8c73' : '#e9a77b7b', 1.6);
  for (let i = 0; i < 415; i += 1) {
    const x = random() * width;
    const y = GROUND + random() ** 1.64 * 103;
    const light = cool ? '#a9b88555' : '#bc855765';
    const dark = cool ? '#10282587' : '#1d172873';
    stroke(ctx, [[x, y], [x + 1 + random() ** 3 * (y - GROUND + 16), y + random() * 1.6]], i % 4 === 0 ? light : dark, 0.65 + random() * 1.25);
  }
}

function meadow(ctx, width, random, cool) {
  const colors = cool ? ['#2a403b', '#416251', '#506b50'] : ['#3a2b3a', '#594048', '#704b46'];
  for (let i = 0; i < width / 4; i += 1) {
    const x = random() * width;
    const y = 368 + random() * 11;
    const h = 3 + random() ** 1.7 * 22;
    const dir = random() * 2 - 1;
    poly(ctx, [[x - 1.9, y], [x + dir * h * 0.42, y - h], [x + 2, y]], colors[i % colors.length]);
  }
}

export function paintYard(ctx, width, random, poster = false) {
  const sunX = width * (poster ? 0.777 : 0.565);
  rect(ctx, 0, 0, width, 480, linear(ctx, 0, 0, 0, 398,
    [[0, '#171b37'], [0.33, '#403550'], [0.62, '#98606a'], [0.87, '#bd775f'], [1, '#433342']]));
  rect(ctx, 0, 0, width, 415, radial(ctx, sunX, 239, width * 0.46, [[0, '#f6a9768a'], [0.48, '#da776543'], [1, '#cd7c6600']]));
  sunDisk(ctx, sunX, 239, poster ? 112 : 93, random);
  skyStreaks(ctx, width, random, false);
  ridge(ctx, width, 277, 48, 16, '#7f535f', random);
  ridge(ctx, width, 304, 56, 21, '#624552', random);
  treeline(ctx, width, 332, 108, 32, '#674958', random);
  treeline(ctx, width, 342, 74, 44, '#533b4d', random);
  windmill(ctx, width * (poster ? 0.558 : 0.368), 332, poster ? 0.79 : 0.94, '#382e43', random);
  farBarn(ctx, width * (poster ? 0.855 : 0.63), 346, poster ? 0.83 : 0.9, random);
  if (!poster) bareTree(ctx, 183, 357, 1.05, '#33293c', random);
  bareTree(ctx, width - (poster ? 9 : 91), 397, poster ? 1.51 : 1.15, '#312538', random);
  rect(ctx, 0, 293, width, 90, linear(ctx, 0, 293, 0, 383, [[0, '#fdb88800'], [0.53, '#e8a5803e'], [1, '#e8a58000']]));
  ridge(ctx, width, 355, 15, 40, '#4b3542', random);
  fence(ctx, -18, width + 4, 340, 113, '#372a39', '#a7716685');
  meadow(ctx, width, random, false);
  earth(ctx, width, false, random);
  dustGrain(ctx, width, 480, random);
}

export function paintWoods(ctx, width, random, poster = false) {
  const x = width * (poster ? 0.753 : 0.69);
  rect(ctx, 0, 0, width, 480, linear(ctx, 0, 0, 0, 480,
    [[0, '#172937'], [0.49, '#4c7474'], [0.7, '#99a886'], [1, '#2c5049']]));
  sunDisk(ctx, x, poster ? 221 : 203, poster ? 118 : 73, random, true);
  skyStreaks(ctx, width, random, true);
  ridge(ctx, width, 298, 54, 22, '#557770', random);
  treeline(ctx, width, 318, 82, 72, '#55736a', random, true);
  treeline(ctx, width, 342, 74, 125, '#355951', random, true);
  rect(ctx, 0, 270, width, 116, linear(ctx, 0, 270, 0, 359, [[0, '#c7d5a400'], [0.78, '#c7d5a455'], [1, '#c7d5a400']]));
  treeline(ctx, width, 365, 37, 178, '#27433e', random, true);
  treeline(ctx, width, 389, 26, 105, '#203b36', random, true);
  for (const [at, size] of [[0.06, 1.3], [0.32, 0.67], [0.965, 1.54]]) bareTree(ctx, width * at, 408, size, '#182c2e', random);
  meadow(ctx, width, random, true);
  earth(ctx, width, true, random);
  dustGrain(ctx, width, 480, random);
}

export function trailSign(ctx, x, y, scale, name, note) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  poly(ctx, [[-5, 0], [-6, -91], [3, -97], [7, 1]], '#30252f', '#6e5550');
  poly(ctx, [[-55, -103], [44, -103], [61, -84], [44, -65], [-55, -65]], '#623f42', '#c08d6e', 1.8);
  stroke(ctx, [[-51, -98], [43, -98], [54, -84]], '#e1a97e75');
  label(ctx, name, -2, -79, { size: 13, font: SERIF, spacing: 0.6, align: 'center' });
  if (note) label(ctx, note, 1, -53, { size: 10, spacing: 0.8, align: 'center', color: '#dec3a9', edge: '#2e252c', width: 3 });
  ctx.restore();
}
