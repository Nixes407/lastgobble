// The in-game route, hearts, score, detection panel, and actionable context cues.
import { label, linear, oval, poly, radial, rect, rounded, stroke } from './art.js';
import { COVER_NAMES, FIELD, LIVES, MAP_END, MONO, PALETTE, PLAYER, SANS, STAGES, UNITS_PER_YARD } from './config.js';
import { detectionState } from './detection.js';
import { TAU, unit } from './math.js';

const INK = '#191623';
const RULE = '#e1af7661';
const TINTS = { HIDDEN: '#79e6cf', WATCHED: '#ffc25c', SPOTTED: '#ff7040', CHASED: '#ff4054', SEARCHING: '#d9eaff' };
const DANGER = new Set(['SPOTTED', 'CHASED']);
const ROUTE = [312, 481, 645, 815, 957];
const W = FIELD.width;
const GAUGE_SEGMENTS = 10;
const alphaHex = (value) => Math.round(Math.max(0, Math.min(1, value)) * 255).toString(16).padStart(2, '0');

export const scoreText = (value) => String(value).padStart(5, '0');

function screw(ctx, x, y) {
  oval(ctx, x, y, 2.8, 2.8, '#7b5963');
  stroke(ctx, [[x - 1.3, y + 0.7], [x + 1.3, y - 0.7]], '#e4b677bc', 0.8);
}

function heart(ctx, cx, cy, alive) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.bezierCurveTo(-3, 8, -13, 2, -12, -3.4);
  ctx.bezierCurveTo(-12.7, -11, -4.5, -12, 0, -7.1);
  ctx.bezierCurveTo(4.5, -12, 12.7, -11, 12, -3.4);
  ctx.bezierCurveTo(13, 2, 3, 8, 0, 10);
  ctx.fillStyle = alive ? linear(ctx, 0, -11, 0, 11, [[0, '#ffac8e'], [1, '#df5e61']]) : '#332736';
  ctx.strokeStyle = alive ? '#ffbeb1' : '#84626d';
  ctx.lineWidth = 1;
  ctx.fill();
  ctx.stroke();
  if (alive) stroke(ctx, [[-9, -3], [-8, -6], [-5, -7]], '#ffe5c4', 1.25);
  ctx.restore();
}

function scorePanel(ctx, score, best) {
  label(ctx, 'SCORE', 29, 24, { size: 15, color: PALETTE.sand, spacing: 3 });
  label(ctx, scoreText(score), 26, 60, { font: MONO, size: 39, weight: 750 });
  label(ctx, `BEST  ${scoreText(best)}`, 29, 82, { font: MONO, size: 15, color: PALETTE.faded, spacing: 0.7 });
  stroke(ctx, [[193, 14], [193, 80]], RULE, 1);
}

/**
 * Distance to the wood line, in yards, beside the score. Every rival entry puts a distance
 * counter in its HUD and the brief asks for "score, distance or lives"; this is the one number
 * that tells a first-time reader how far the turkey still has to go.
 */
function distancePanel(ctx, player) {
  const travelled = Math.max(0, Math.round(player.x / UNITS_PER_YARD));
  const total = Math.round(MAP_END / UNITS_PER_YARD);
  const left = Math.max(0, total - travelled);
  label(ctx, 'DISTANCE', 215, 24, { size: 15, color: PALETTE.sand, spacing: 3 });
  label(ctx, `${travelled}`, 212, 60, { font: MONO, size: 39, weight: 750 });
  label(ctx, `YD`, 212 + ctx.measureText(`${travelled}`).width + 8, 60,
    { size: 15, color: PALETTE.faded, spacing: 0.7 });
  label(ctx, left > 0 ? `${left} TO THE WOODS  ·  OF ${total}` : `THE WOODS ARE IN SIGHT`,
    212, 82, { size: 14, color: left > 0 ? PALETTE.faded : PALETTE.mint, spacing: 0.5 });
  stroke(ctx, [[375, 14], [375, 80]], RULE, 1);
}

function turkeyPin(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  poly(ctx, [[0, 7], [-5, 0], [5, 0]], '#fff0d2', '#4c313a', 0.7);
  for (let i = 0; i < 4; i += 1) oval(ctx, -6 + i * 2.45, -11 - i % 3 * 2, 2.94, 5.8, '#ffe3a6', -0.88 + i * 0.27);
  oval(ctx, 0, -6.2, 6.8, 4.7, '#fff0d2');
  stroke(ctx, [[4, -6.5], [6.8, -12]], '#fff0d2', 3.8);
  oval(ctx, 7.3, -12, 2.3, 2, '#fff0d2');
  poly(ctx, [[9, -13], [12, -11.8], [9, -10.5]], PALETTE.gold);
  ctx.restore();
}

function progressTrack(ctx, state) {
  const index = state.stage.index;
  let pinX = ROUTE[0];
  label(ctx, 'E S C A P E   R O U T E', 635, 20, { size: 12, weight: 750, color: PALETTE.sand, align: 'center' });
  for (let i = 0; i < STAGES.length; i += 1) {
    const stage = STAGES[i];
    const a = ROUTE[i];
    const b = ROUTE[i + 1] - 6;
    const isHere = index === i;
    const amount = i < index ? 1 : i > index ? 0 : unit((state.player.x - stage.start) / stage.length);
    label(ctx, stage.name, (a + b) / 2, 44, {
      size: 16, align: 'center', spacing: 1.2, color: isHere ? PALETTE.cream : i < index ? PALETTE.mint : '#d1b6b4',
    });
    rounded(ctx, a, 64, b - a, 7, 2, '#604451', '#9a72738e');
    if (amount > 0) rounded(ctx, a, 64, Math.max(2, (b - a) * amount), 7, 2, isHere ? PALETTE.gold : '#8cbd9d');
    if (isHere) pinX = a + (b - a) * amount;
  }
  turkeyPin(ctx, pinX, 63);
  stroke(ctx, [[988, 14], [988, 80]], RULE, 1);
}

function gaugeArc(ctx, cx, cy, r, from, to, color, width) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, from, to);
  ctx.lineCap = 'round';
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

// A segmented dial beside the state word: it fills with the farmer's meter and
// takes the state's colour, so danger survives a quarter-size screenshot.
function detectionGauge(ctx, state, readout, tint) {
  const cx = 1240;
  const cy = 57;
  const r = 14;
  const danger = DANGER.has(readout);
  const searching = readout === 'SEARCHING';
  const meter = unit(state.jed?.meter ?? 0);
  const pulse = danger ? 0.72 + 0.28 * Math.sin(state.time * (readout === 'CHASED' ? 11 : 7.5)) : 1;
  const step = TAU / GAUGE_SEGMENTS;
  const gap = 0.1;
  ctx.save();
  if (danger) {
    rect(ctx, cx - r - 12, cy - r - 12, (r + 12) * 2, (r + 12) * 2,
      radial(ctx, cx, cy, r + 12, [[0, `${tint}00`], [0.6, `${tint}00`], [0.84, `${tint}${alphaHex(0.3 * pulse)}`], [1, `${tint}00`]]));
  }
  for (let i = 0; i < GAUGE_SEGMENTS; i += 1) {
    gaugeArc(ctx, cx, cy, r, -Math.PI / 2 + i * step + gap, -Math.PI / 2 + (i + 1) * step - gap,
      `${tint}${danger ? alphaHex(0.28 * pulse) : '33'}`, 3.6);
  }
  if (searching) {
    const head = Math.floor((state.time * 2.4) % GAUGE_SEGMENTS);
    for (let i = 0; i < 3; i += 1) {
      const index = (head + i) % GAUGE_SEGMENTS;
      const fade = 1 - i * 0.3;
      const from = -Math.PI / 2 + index * step + gap;
      const to = -Math.PI / 2 + (index + 1) * step - gap;
      gaugeArc(ctx, cx, cy, r, from, to, `${tint}${alphaHex(0.22 * fade)}`, 7.4);
      gaugeArc(ctx, cx, cy, r, from, to, `${tint}${alphaHex(0.98 * fade)}`, 3.6);
    }
  } else {
    const lit = Math.round(meter * GAUGE_SEGMENTS);
    for (let i = 0; i < lit; i += 1) {
      const from = -Math.PI / 2 + i * step + gap;
      const to = -Math.PI / 2 + (i + 1) * step - gap;
      gaugeArc(ctx, cx, cy, r, from, to, `${tint}${alphaHex((danger ? 0.5 : 0.3) * pulse)}`, 7.4);
      gaugeArc(ctx, cx, cy, r, from, to, tint, 3.6);
    }
  }
  oval(ctx, cx, cy, 4.6, 4.6, '#221a2d');
  oval(ctx, cx, cy, 2.8 + (danger ? 0.9 * pulse : 0), 2.8 + (danger ? 0.9 * pulse : 0), `${tint}${alphaHex(danger ? 0.98 : 0.7)}`);
  ctx.restore();
}

function detectionPanel(ctx, state) {
  const readout = detectionState(state.jed);
  const tint = TINTS[readout];
  label(ctx, 'DETECTION', 1014, 29, { size: 15, color: PALETTE.sand, spacing: 1.8 });
  for (let i = 0; i < LIVES; i += 1) heart(ctx, 1166 + i * 31, 23, i < state.lives);
  rounded(ctx, 1013, 38, 246, 37, 4, `${tint}23`, `${tint}84`);
  poly(ctx, [[1025, 56], [1032, 49], [1039, 56], [1032, 63]], tint);
  if (readout === 'CHASED') stroke(ctx, [[1032, 52], [1032, 58]], '#4d2734', 1.65);
  label(ctx, readout, 1050, 65, { size: readout === 'SEARCHING' ? 22 : 25, weight: 850, spacing: 1.6, color: tint });
  detectionGauge(ctx, state, readout, tint);
  rect(ctx, 1017, 79, 237, 2, '#785963');
  rect(ctx, 1017, 79, 237 * (state.jed?.meter ?? 0), 2, tint);
  return readout;
}

// Top-of-frame alarm: a hot strip, pulsing frame and red night wash, only while
// Jed has actually spotted or is chasing the turkey.
function dangerFrame(ctx, state, readout) {
  if (!DANGER.has(readout)) return;
  const chased = readout === 'CHASED';
  const hot = chased ? '#ff3548' : '#ff6a2e';
  const pulse = 0.5 + 0.5 * Math.sin(state.time * (chased ? 11 : 7.5));
  const edge = alphaHex((chased ? 0.3 : 0.22) + 0.16 * pulse);
  const wash = alphaHex((chased ? 0.16 : 0.11) + 0.1 * pulse);
  const strip = alphaHex(0.5 + 0.42 * pulse);
  ctx.save();
  rect(ctx, 0, 106, W, FIELD.height - 106,
    radial(ctx, W / 2, 286, 720, [[0, `${hot}00`], [0.58, `${hot}00`], [0.8, `${hot}00`], [1, `${hot}${wash}`]]));
  rect(ctx, 0, 0, W, 7, linear(ctx, 0, 0, W, 0, [[0, '#ff2a1e00'], [0.13, `${hot}${strip}`], [0.5, '#ff9a3ce0'], [0.87, `${hot}${strip}`], [1, '#ff2a1e00']]));
  rect(ctx, 0, 7, W, 2, `${hot}${alphaHex(0.35 + 0.3 * pulse)}`);
  poly(ctx, [[2, 2], [W - 2, 2], [W - 2, FIELD.height - 2], [2, FIELD.height - 2]], null, `${hot}${edge}`, 3);
  const arm = 27;
  for (const [x, y, sx, sy] of [[16, 116, 1, 1], [W - 16, 116, -1, 1], [16, FIELD.height - 16, 1, -1], [W - 16, FIELD.height - 16, -1, -1]]) {
    stroke(ctx, [[x + sx * arm, y], [x, y], [x, y + sy * arm]], `${hot}${edge}`, 2.6);
  }
  ctx.restore();
}

function dashBox(ctx, player) {
  const ready = player.cooldown <= 0;
  const color = ready ? PALETTE.mint : PALETTE.gold;
  label(ctx, 'DASH', 28, 448, { size: 19, weight: 820, spacing: 1.45 });
  rounded(ctx, 95, 430, 57, 22, 3, '#4e3b47', RULE);
  label(ctx, 'SHIFT', 123.5, 446, { size: 12, align: 'center', font: MONO, spacing: 0.6, color: PALETTE.cream });
  label(ctx, ready ? 'READY' : `${player.cooldown.toFixed(1)}s`, 233, 447, { size: 15, color, font: MONO, align: 'right' });
  rounded(ctx, 29, 458, 204, 7, 2, '#594653', '#a8827d8a');
  const amount = 204 * (1 - unit(player.cooldown / PLAYER.cooldown));
  if (amount > 1) rounded(ctx, 29, 458, amount, 7, 2, color);
}

function floorPrompt(ctx, state) {
  const { player: p, hazards, jed, time, hit } = state;
  let title = 'KEEP OUT OF THE LIGHT';
  let note = 'COVER STOPS THE LANTERN';
  let color = PALETTE.sand;
  if (state.stage.id === 'woods') {
    title = 'THE WOODS ARE OPEN';
    note = 'KEEP GOING →';
    color = PALETTE.mint;
  } else if (hit && time - hit.time < 1.35) {
    title = 'BACK TO THE ENTRANCE';
    note = `ONE HEART LOST · ${hit.cause === 'jed' ? 'CAUGHT BY JED' : hit.cause.toUpperCase()}`;
    color = PALETTE.red;
  } else if (p.cover) {
    title = 'HIDDEN — STAY STILL';
    note = COVER_NAMES[p.cover.kind];
    color = PALETTE.mint;
  } else if (hazards.oven && Math.abs(p.x - hazards.oven.x) < 283 && (hazards.oven.active || hazards.oven.ready)) {
    title = hazards.oven.active ? 'OVEN FIRING — KEEP BACK' : 'OVEN HEATING — WAIT';
    note = hazards.knife?.active ? 'CARVING KNIFE ALSO IN MOTION' : 'FLOOR VENTS · 425°F';
    color = hazards.oven.active ? '#ffb075' : PALETTE.gold;
  } else if (hazards.knife && Math.abs(p.x - hazards.knife.x) < 254 && (hazards.knife.active || hazards.knife.ready)) {
    title = hazards.knife.active ? 'KNIFE SWING — KEEP CLEAR' : 'KNIFE WINDUP — WAIT';
    note = hazards.oven?.active ? 'OVEN FIRING · 425°F' : 'WATCH THE FLOOR MARKS';
    color = PALETTE.gold;
  } else if (jed?.mode === 'chase') {
    title = 'BREAK LINE OF SIGHT';
    note = 'GET TO COVER';
    color = PALETTE.red;
  } else if (jed?.mode === 'search') {
    title = 'WAIT OUT THE SWEEP';
    note = 'JED CHECKS WHERE HE LAST SAW YOU';
    color = PALETTE.lilac;
  } else if (jed?.seen) {
    title = 'IN THE LANTERN LIGHT';
    note = 'DASH TO COVER';
    color = PALETTE.gold;
  }
  const x = 639;
  poly(ctx, [[396, 426], [883, 426], [903, 446], [883, 469], [396, 469], [376, 447]], '#241d2b', '#b383655e', 1);
  label(ctx, title, x, 446, { size: 19, align: 'center', color, weight: 820, spacing: 1.0 });
  label(ctx, note, x, 461.5, { size: 11.5, align: 'center', color: PALETTE.faded, weight: 680, spacing: 1.5 });
}

function shadowBox(ctx, state, muted) {
  const color = state.shadow >= 3 ? PALETTE.mint : PALETTE.sand;
  const x = 1254;
  label(ctx, `SHADOW ×${state.shadow}`, x, 449, { size: 24, align: 'right', color, weight: 840, spacing: 0.65 });
  label(ctx, muted ? 'M  SOUND OFF' : 'UNSEEN DISTANCE BONUS', x, 468, { size: 11.5, align: 'right', color: PALETTE.faded, spacing: 1.3 });
  if (state.flash && state.time - state.flash.time < 2.65) {
    const { label: title, points } = state.flash;
    label(ctx, `${title}  +${points}`, 1249, 408, { size: 17, align: 'right', color: PALETTE.mint, edge: INK, width: 4.5 });
  }
}

export function drawHud(ctx, state, best, muted) {
  rect(ctx, 0, 0, W, 109, linear(ctx, 0, 0, 0, 109, [[0, '#161322'], [0.76, '#201928fb'], [0.83, '#241c2fed'], [1, '#20172800']]));
  stroke(ctx, [[13, 91], [1267, 91]], '#dfab755f', 1);
  scorePanel(ctx, state.score, best);
  distancePanel(ctx, state.player);
  progressTrack(ctx, state);
  const readout = detectionPanel(ctx, state);
  rect(ctx, 0, 419, W, 61, linear(ctx, 0, 412, 0, 480, [[0, '#19152300'], [0.25, '#191523e1'], [1, '#191523']]));
  stroke(ctx, [[13, 476], [1267, 476]], RULE, 1);
  for (const x of [13, 1267]) {
    screw(ctx, x, 91);
    screw(ctx, x, 476);
  }
  dashBox(ctx, state.player);
  floorPrompt(ctx, state);
  shadowBox(ctx, state, muted);
  dangerFrame(ctx, state, readout);
}

export function drawFarmerCue(ctx, jed, camera) {
  if (!jed) return;
  const y = FIELD.ground - 159;
  const x = jed.x;
  const active = jed.meter > 0;
  const tint = TINTS[detectionState(jed)];
  rounded(ctx, x - 43, y - 15, 86, 29, 4, '#201a2bee', `${tint}94`);
  label(ctx, 'JED', x, y + 2, { size: 14, align: 'center', weight: 850, spacing: 2.7 });
  rect(ctx, x - 38, y + 6, 76, 5, '#7c5d6c');
  if (active) rect(ctx, x - 38, y + 6, 76 * jed.meter, 5, tint);
  if (jed.barkTime <= 0) return;
  ctx.font = `710 18px ${SANS}`;
  const w = Math.max(176, ctx.measureText(jed.bark).width + 33);
  const cx = Math.max(camera + w / 2 + 10, Math.min(camera + FIELD.width - w / 2 - 10, x + 4));
  const bubbleY = y - 66;
  if (Math.abs(x - cx) > 154) return;
  const stem = Math.max(cx - w / 2 + 10, Math.min(cx + w / 2 - 24, x - 9));
  poly(ctx, [[stem, bubbleY + 36], [stem + 12, bubbleY + 47], [stem + 18, bubbleY + 36]], tint);
  rounded(ctx, cx - w / 2, bubbleY, w, 37, 5, '#2a2031', tint);
  label(ctx, jed.bark, cx, bubbleY + 25, { size: 18, weight: 710, align: 'center', color: PALETTE.cream });
}
