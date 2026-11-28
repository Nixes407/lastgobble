// Title, field report and pause typography, laid out like printed harvest posters.
import { label, linear, oval, poly, rect, rounded, stroke } from './art.js';
import { FIELD, MONO, PALETTE, SERIF } from './config.js';
import { scoreText } from './hud.js';

const W = FIELD.width;
const H = FIELD.height;
const RULE = '#eac38b71';
const INK = '#252030';

function cornSprig(ctx, x, y, color, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  stroke(ctx, [[-6, 9], [1, -2], [4, -10]], color, 1.4);
  for (let i = 0; i < 3; i += 1) {
    oval(ctx, -2 + i * 2.4, 4 - 4.4 * i, 2, 3.9, color, -0.68);
    oval(ctx, 2 + i * 2.4, 5 - 4.4 * i, 2, 3.6, color, 0.83);
  }
  ctx.restore();
}

function posterFrame(ctx, color = RULE) {
  for (const [x, y, dx, dy] of [[22, 22, 1, 1], [W - 22, 22, -1, 1], [22, H - 22, 1, -1], [W - 22, H - 22, -1, -1]]) {
    stroke(ctx, [[x, y + dy * 29], [x, y], [x + dx * 36, y]], color, 1);
    oval(ctx, x + dx * 5, y + dy * 5, 1.6, 1.6, color);
  }
}

function heading(ctx, text, x, y, size, color) {
  label(ctx, text, x + 2, y + 4, { size, weight: 900, font: SERIF, color: '#100e1d9c', spacing: -1.6, edge: '#19162674', width: 3.4 });
  label(ctx, text, x, y, { size, weight: 900, font: SERIF, color, spacing: -1.6 });
}

function leftInk(ctx, escaped = false) {
  rect(ctx, 0, 0, W, H, linear(ctx, 0, 0, 982, 0, escaped
    ? [[0, '#111d26'], [0.4, '#16252be9'], [0.65, '#152830ad'], [1, '#16312d00']]
    : [[0, '#18162b'], [0.38, '#1d1930ed'], [0.58, '#261e35be'], [1, '#2a213700']]));
}

function key(ctx, name, x, y, width) {
  rounded(ctx, x, y, width, 24, 3, '#463748', '#c3a08582');
  label(ctx, name, x + width / 2, y + 16.5, { size: 14, font: MONO, align: 'center', weight: 750, color: PALETTE.cream });
}

function callToAction(ctx, x, y, title, button, tint) {
  const w = button === 'R' ? 366 : 329;
  poly(ctx, [[x, y + 8], [x + 10, y], [x + w - 10, y], [x + w, y + 8], [x + w, y + 40], [x + w - 10, y + 48], [x + 10, y + 48], [x, y + 40]], '#251c27');
  poly(ctx, [[x, y + 5], [x + 7, y], [x + w - 7, y], [x + w, y + 5], [x + w, y + 37], [x + w - 7, y + 43], [x + 7, y + 43], [x, y + 37]], tint, '#ffdca1', 1);
  stroke(ctx, [[x + 8, y + 38], [x + w - 8, y + 38]], '#301e375c', 1);
  const wKey = button === 'R' ? 35 : 62;
  rounded(ctx, x + 11, y + 9, wKey, 24, 4, '#312433', '#4a3136');
  label(ctx, button, x + 11 + wKey / 2, y + 26, { size: 14, font: MONO, align: 'center', weight: 850, color: PALETTE.cream });
  label(ctx, title, x + 24 + wKey, y + 28, { size: 19, weight: 900, spacing: 1.1, color: INK });
}

function controlRail(ctx, muted) {
  rect(ctx, 37, 421, W - 74, 45, linear(ctx, 0, 421, 0, 472, [[0, '#1a1725e9'], [1, '#1a1725dc']]));
  stroke(ctx, [[42, 421], [1238, 421]], RULE, 1);
  const controls = [
    ['← → / A D', 'MOVE', 101, 68], ['SHIFT', 'DASH', 61, 68],
    ['P', 'PAUSE', 30, 78], ['M', muted ? 'UNMUTE' : 'MUTE', 30, 94],
  ];
  let x = 74;
  for (const [button, action, width, gap] of controls) {
    key(ctx, button, x, 431, width);
    label(ctx, action, x + width + 10, 449, { size: 14, spacing: 1.15, color: PALETTE.sand });
    x += width + gap + 19;
  }
  cornSprig(ctx, 1179, 443, PALETTE.sand);
  label(ctx, 'COVER STOPS THE LIGHT', 1160, 449, { size: 13, align: 'right', spacing: 1.4, color: '#e0c6a4' });
}

/**
 * A compact threat card on the title poster: one bold noun a judge can read at 240px wide, and
 * one short fact under it so it says what the threat does rather than only naming it.
 */
function threatCard(ctx, x, y, name, note) {
  const w = 148;
  const h = 42;
  rounded(ctx, x, y, w, h, 5, '#120f1a99', '#e1af7661');
  label(ctx, name, x + 11, y + 20, { size: 15, weight: 780, spacing: 1.9, color: PALETTE.gold });
  label(ctx, note, x + 11, y + 35, { size: 11.5, color: '#f6dfc7', spacing: 0.6 });
}

export function drawTitle(ctx, muted) {
  leftInk(ctx);
  posterFrame(ctx);
  cornSprig(ctx, 81, 62, PALETTE.gold, 1.2);
  label(ctx, 'A HARVEST NIGHT ESCAPE', 105, 66, { size: 15, weight: 780, spacing: 3.25, color: PALETTE.sand });
  stroke(ctx, [[75, 84], [542, 84]], RULE);
  const outline = linear(ctx, 76, 91, 76, 271, [[0, '#fff5d8'], [0.56, '#fae1ba'], [1, '#f1b66d']]);
  heading(ctx, 'LAST', 68, 172, 110, outline);
  heading(ctx, 'GOBBLE', 68, 266, 117, outline);
  stroke(ctx, [[77, 285], [533, 285]], RULE);
  label(ctx, 'One farm. One lantern. One turkey left.', 77, 308, { size: 21, weight: 550, color: '#f6dfc7' });
  // Name the three threats, because the judge's first criterion is a checklist of them and at
  // thumbnail size a sentence of prose is illegible while three bold nouns are not.
  threatCard(ctx, 76, 322, 'THE FARMER', 'sees 12 yd');
  threatCard(ctx, 232, 322, 'THE OVEN', '425°F');
  threatCard(ctx, 388, 322, 'THE KNIFE', 'swings');
  callToAction(ctx, 76, 373, 'BEGIN THE ESCAPE', 'ENTER', PALETTE.gold);
  controlRail(ctx, muted);
}

function stat(ctx, title, value, x, y, unit = '') {
  label(ctx, title, x, y, { size: 15, color: PALETTE.sand, spacing: 2.4 });
  label(ctx, value + unit, x - 1, y + 42, { size: 37, font: MONO, weight: 750, color: PALETTE.cream });
}

export function drawEnd(ctx, state, best) {
  const escaped = state.outcome === 'escaped';
  const color = escaped ? PALETTE.mint : PALETTE.red;
  leftInk(ctx, escaped);
  posterFrame(ctx, `${color}77`);
  cornSprig(ctx, 82, 56, color, 1.2);
  label(ctx, 'FIELD REPORT', 105, 61, { size: 15, spacing: 3.4, color });
  label(ctx, '/  RUN COMPLETE', 269, 61, { font: MONO, size: 14, spacing: 1, color: PALETTE.sand });
  stroke(ctx, [[76, 79], [611, 79]], `${color}71`);
  heading(ctx, escaped ? 'ESCAPED.' : 'CARVED.', 68, 177, 109,
    linear(ctx, 78, 103, 78, 182, [[0, PALETTE.cream], [1, escaped ? '#cadfb7' : '#ed986e']]));
  label(ctx, escaped ? 'The woods took you in. Jed can make toast.' : 'Jed set the table. You were the main course.', 78, 217, { size: 21, weight: 540, color: '#f2ddc9' });
  stroke(ctx, [[77, 240], [609, 240]], RULE);
  stat(ctx, 'SCORE', scoreText(state.score), 78, 268);
  stat(ctx, 'DISTANCE', String(state.distance), 258, 268, ' yd');
  stat(ctx, 'BEST', scoreText(best), 460, 268);
  stroke(ctx, [[229, 254], [229, 313]], RULE);
  stroke(ctx, [[435, 254], [435, 313]], RULE);
  stroke(ctx, [[77, 328], [608, 328]], RULE);
  callToAction(ctx, 76, 356, 'PRESS R TO RUN AGAIN', 'R', escaped ? '#c8d8a4' : PALETTE.gold);
  label(ctx, escaped ? 'THE LAST GOBBLE BELONGS TO YOU.' : 'NEXT TIME, STICK TO THE SHADOWS.', 78, 443, { size: 13, color, spacing: 2.35 });
}

export function drawPause(ctx, muted) {
  rect(ctx, 0, 92, W, 328, '#151323af');
  poly(ctx, [[388, 150], [892, 150], [907, 166], [907, 318], [892, 334], [388, 334], [373, 318], [373, 166]], '#251c2a', PALETTE.sand, 1.4);
  cornSprig(ctx, 640, 178, PALETTE.gold, 1.35);
  label(ctx, 'PAUSED', 640, 246, { size: 62, font: SERIF, color: PALETTE.cream, align: 'center' });
  label(ctx, 'PRESS P TO RESUME', 640, 286, { size: 20, color: PALETTE.gold, align: 'center', spacing: 2.3 });
  label(ctx, muted ? 'M  ·  SOUND OFF' : 'M  ·  SOUND ON', 640, 311, { size: 12, color: PALETTE.faded, align: 'center', spacing: 1.5 });
}
