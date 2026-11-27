// Paints the spring-loaded knife, the oven, and their warning marks using the collision samples.
import { label, linear, oval, poly, radial, rect, rounded, stroke } from './art.js';
import { FIELD, MONO } from './config.js';
import { BLADE_LENGTH } from './hazards.js';

const FLOOR = FIELD.ground;

function warningTrack(ctx, left, right, active, time) {
  const y = FLOOR + 12;
  const color = active ? '#ffd28e' : (Math.sin(time * 22) > -0.1 ? '#f4b971' : '#a97155');
  poly(ctx, [[left - 6, y + 12], [left, y], [right, y], [right + 6, y + 12]], active ? '#973f41' : '#352b38', '#4c3239');
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, y + 1, right - left, 11);
  ctx.clip();
  for (let x = left - 12; x < right; x += 17) {
    poly(ctx, [[x + 9, y + 1], [x + 16, y + 1], [x + 7, y + 12], [x, y + 12]], color);
  }
  ctx.restore();
  stroke(ctx, [[left - 3, y + 14], [right + 3, y + 14]], color, 1.4);
}

export function drawKnife(ctx, knife, time) {
  if (!knife) return;
  if (knife.ready) warningTrack(ctx, knife.x - 145, knife.x + 145, false, time);
  if (knife.area) warningTrack(ctx, knife.area.left, knife.area.right, true, time);

  if (knife.ready) {
    ctx.save();
    ctx.strokeStyle = '#eac68a5c';
    ctx.setLineDash([3, 8]);
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.arc(knife.x, knife.y, knife.length + BLADE_LENGTH, 0.83, 2.31);
    ctx.stroke();
    ctx.restore();
  }
  if (knife.active) {
    const travel = knife.side;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i += 1) {
      const head = Math.PI / 2 - knife.angle + travel * (0.08 + i * 0.04);
      ctx.beginPath();
      ctx.arc(knife.x, knife.y, knife.length + BLADE_LENGTH - 4 - i * 12, head, head + travel * (0.30 - i * 0.056), travel < 0);
      ctx.lineWidth = 1.8 - i * 0.27;
      ctx.strokeStyle = i ? '#e8ddd746' : '#f5e3c99a';
      ctx.stroke();
    }
  }
  ctx.save();
  ctx.translate(knife.x, knife.y);
  const angle = knife.angle;
  const l = knife.length;
  oval(ctx, 0, 0, 29, 17, radial(ctx, 0, 0, 31, [[0, '#140f1f90'], [1, '#150e1f00']]));
  rounded(ctx, -19, -12, 38, 24, 4, '#554145', '#c7996b');
  oval(ctx, -11, -4, 2.4, 2.4, '#dab081');
  oval(ctx, 11, 4, 2.4, 2.4, '#dab081');
  ctx.rotate(-angle);
  stroke(ctx, [[0, 0], [0, l - 11]], '#272333', 6);
  stroke(ctx, [[1, 0], [1, l - 11]], '#bb9884', 1.8);
  for (let y = 12; y < l - 14; y += 8) stroke(ctx, [[-2.4, y - 2], [2.7, y + 1.9]], '#d9b69471', 1.22);
  rounded(ctx, -8, l - 19, 16, 39, 4, '#7a503f', '#dac8aa');
  for (const y of [l - 11, l, l + 8]) oval(ctx, 0, y, 2.5, 2.5, '#e6bc86');
  poly(ctx, [[-15, l + 11], [10, l + 12], [32, l + 23], [29, l + 50], [12, l + BLADE_LENGTH], [-4, l + 58], [-15, l + 38]],
    linear(ctx, -12, l + 18, 31, l + 62, [[0, '#999ca5'], [0.48, '#57677b'], [0.74, '#87a1a2'], [1, '#f2e6cc']]), '#302938', 2.2);
  poly(ctx, [[-14, l + 24], [-11, l + 38], [-1, l + 57], [12, l + BLADE_LENGTH], [5, l + 65], [-9, l + 56], [-16, l + 38]], '#fff1d4b8');
  stroke(ctx, [[-12, l + 15], [8, l + 16], [27, l + 27]], '#f6e9d6bf', 1.5);
  for (let i = 0; i < 4; i += 1) stroke(ctx, [[-2 + i * 3, l + 22 + i * 4], [8 + i * 3, l + 28 + i * 4]], '#f6e9d63c', 1);
  oval(ctx, 22, l + 31, 4.2, 4.2, '#40394a');
  oval(ctx, 21.7, l + 30.4, 1.8, 1.8, '#d7c4aa');
  ctx.restore();
}

function ovenBody(ctx, x, t, intensity) {
  const outline = '#342d37';
  const edges = '#b4997f';
  oval(ctx, x, FLOOR, 111, 17, '#281d2b9a');
  for (const n of [-70, 68]) rounded(ctx, x + n - 9, FLOOR - 20, 18, 17, 2, '#403646', '#aa826e');
  const enamel = linear(ctx, x - 71, 240, x + 57, 365, [[0, '#a19992'], [0.48, '#807d79'], [1, '#574d55']]);
  rounded(ctx, x - 88, FLOOR - 147, 176, 135, 11, enamel, edges);
  rounded(ctx, x - 95, FLOOR - 149, 190, 13, 4, '#96908c', '#d2aa83');
  rounded(ctx, x - 78, FLOOR - 129, 156, 28, 4, '#514653', '#a89481');
  rounded(ctx, x - 47, FLOOR - 125, 94, 22, 4, '#2c2230', '#cead85');
  label(ctx, '425°F', x, FLOOR - 108, { font: MONO, size: 22, color: '#ffe5a6', weight: 800, align: 'center', spacing: 1.5 });
  for (const n of [-64, 63]) {
    oval(ctx, x + n, FLOOR - 115, 7.9, 7.8, '#2e2938');
    oval(ctx, x + n, FLOOR - 116, 6.1, 6, '#a99b91');
    stroke(ctx, [[x + n, FLOOR - 120], [x + n + 2, FLOOR - 115]], '#fff0cf', 1.2);
  }
  rounded(ctx, x - 74, FLOOR - 95, 148, 74, 8, '#5b4b51', '#dac2a0');
  rounded(ctx, x - 65, FLOOR - 85, 130, 55, 8, outline, '#a1806f');
  const window = linear(ctx, x, FLOOR - 84, x, FLOOR - 30, [[0, '#6b333a'], [0.58, '#a84f3d'], [1, intensity > 0.4 ? '#ffd878' : '#c5794b']]);
  rounded(ctx, x - 61, FLOOR - 82, 122, 49, 6, window);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x - 60, FLOOR - 81, 120, 47, 6);
  ctx.clip();
  for (let i = 0; i < 7; i += 1) {
    const xx = x - 52 + i * 17;
    const y = Math.sin(i * 1.43 + t * 6) * 4;
    poly(ctx, [[xx - 12, FLOOR - 33], [xx - 5, FLOOR - 55 + y], [xx + 2, FLOOR - 62 - y], [xx + 8, FLOOR - 48], [xx + 15, FLOOR - 32]], '#fdb97069');
  }
  for (let i = 0; i < 9; i += 1) stroke(ctx, [[x - 68, FLOOR - 78 + i * 6], [x + 68, FLOOR - 78 + i * 6]], '#2c203450', 1.12);
  ctx.restore();
  stroke(ctx, [[x - 49, FLOOR - 94], [x + 49, FLOOR - 94]], '#2e2635', 7);
  stroke(ctx, [[x - 47, FLOOR - 96], [x + 47, FLOOR - 96]], '#d5b192', 2.6);
  for (let i = 0; i < 9; i += 1) {
    stroke(ctx, [[x - 31 + i * 7, FLOOR - 17], [x - 28 + i * 7, FLOOR - 17]], '#382d39', 1.6);
  }
}

function flameTongue(ctx, x, bottom, width, height, slant, color) {
  const tip = x + slant;
  ctx.beginPath();
  ctx.moveTo(x - width, bottom);
  ctx.bezierCurveTo(x - width * 1.15, bottom - height * 0.37, tip - width * 0.14, bottom - height * 0.61, tip, bottom - height);
  ctx.bezierCurveTo(tip + width * 0.46, bottom - height * 0.64, x + width * 0.98, bottom - height * 0.33, x + width, bottom);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function drawOven(ctx, oven, time) {
  if (!oven) return;
  const { x, left, right, active, ready } = oven;
  const stoke = active ? 0.88 + Math.sin(time * 26) * 0.12 : ready ? 0.5 + Math.sin(time * 16) * 0.17 : 0.26;
  rect(ctx, x - 237, 130, 474, 350, radial(ctx, x, FLOOR - 49, 237,
    [[0, `rgba(255,127,53,${stoke * 0.54})`], [0.34, `rgba(254,110,59,${stoke * 0.33})`], [1, '#fb693c00']]));
  ovenBody(ctx, x, time, stoke);
  if (active || ready) warningTrack(ctx, left, right, active, time);
  if (!active) return;

  const bottom = FLOOR + 7;
  const flameHeight = 68 + Math.sin(oven.progress * Math.PI) * 61;
  poly(ctx, [[left, bottom], [left + 9, bottom - flameHeight], [right - 12, bottom - flameHeight], [right, bottom]],
    linear(ctx, x, bottom - flameHeight, x, bottom, [[0, '#ff603b00'], [0.53, '#ff6c3590'], [0.9, '#ff9e54de'], [1, '#ffa759a6']]));
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, 214, oven.width, bottom - 211);
  ctx.clip();
  for (let i = 0; i < 16; i += 1) {
    const step = i % 8;
    const cx = left + 8 + step * oven.width / 8;
    const p = time * (i < 8 ? 21 : 28) + i * 1.8;
    const height = (i < 8 ? flameHeight : flameHeight * 0.5) * (0.59 + (Math.sin(p) + 1) * 0.31);
    flameTongue(ctx, cx, bottom, 16 + step % 3 * 3, height, Math.sin(p * 0.54) * 19,
      linear(ctx, x, bottom - height, x, bottom, i < 8
        ? [[0, '#ff753837'], [0.29, '#ff6e35b4'], [0.72, '#ffad4bea'], [1, '#fff099eb']]
        : [[0, '#ffc85b50'], [0.7, '#ffdd69ed'], [1, '#fff8c2']]));
  }
  for (let i = 0; i < 31; i += 1) {
    const u = (time * (0.45 + i % 4 * 0.11) + i * 0.618) % 1;
    const px = left + 7 + (i * 101.61) % (oven.width - 14) + Math.sin(u * 8 + i) * 12;
    const y = bottom - u * (119 + i % 4 * 19);
    stroke(ctx, [[px, y], [px + 1.7, y - 1.7 - i % 4]], `rgba(255,224,149,${(1 - u) * 0.83})`, 1 + i % 3 * 0.45);
  }
  ctx.restore();
}
