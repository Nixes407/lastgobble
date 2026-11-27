// Composites the scrolling property, actor lighting, HUD, and full-screen posters onto the canvas.
import { drawCover, drawFarmer, drawTurkey } from './actors.js';
import { label, linear, oval, poly, radial, rect, stroke } from './art.js';
import { FIELD, MAP_END, PALETTE, SERIF } from './config.js';
import { drawKnife, drawOven } from './hazard-art.js';
import { drawFarmerCue, drawHud } from './hud.js';
import { clamp, lerp, unit } from './math.js';
import { createScenePainter, vignette } from './scenes.js';
import { drawEnd, drawPause, drawTitle } from './screens.js';
import { fence, trailSign } from './terrain.js';
import { footHeight } from './world.js';

const { width: W, height: H, ground: FLOOR } = FIELD;

// The lantern is the only strong warm light in the frame: keep its core bright
// gold and let it fall off to a readable warm wash at the far end.
const BEAM_STYLE = {
  patrol: {
    band: [[0, '#fff6cde6'], [0.16, '#ffe4a2dd'], [0.46, '#ffc576c2'], [0.76, '#f5a75e96'], [1, '#ec985855']],
    top: '#fff2c4f2', bottom: '#ffd690ee', glow: '#ffbb6b5e', pool: '#ffc58240',
    halo: [[0, '#fff0bcdf'], [0.26, '#ffc477a8'], [0.62, '#ffab5a3d'], [1, '#ff9a4800']],
  },
  chase: {
    band: [[0, '#ffe9c0f7'], [0.16, '#ffb966ec'], [0.46, '#ff8746d2'], [0.76, '#ff5f33a6'], [1, '#e8481f55']],
    top: '#ffd49aff', bottom: '#ff9a55ff', glow: '#ff6a345e', pool: '#ff8a4a47',
    halo: [[0, '#ffe2aeed'], [0.26, '#ff9f52c0'], [0.62, '#ff6a2e4a'], [1, '#ff5a2000']],
  },
};

const COVER_TOP = { bale: 66, crib: 88, trough: 54, stall: 102 };
const alphaHex = (value) => Math.round(clamp(value, 0, 1) * 255).toString(16).padStart(2, '0');

function drawBeam(ctx, beam, time, chase = false) {
  const { x, y, dir, end, block, edge, length } = beam;
  const style = chase ? BEAM_STYLE.chase : BEAM_STYLE.patrol;
  const rate = chase ? 17 : 9.5;
  const shimmer = (chase ? 0.88 : 0.92) + Math.sin(time * rate) * (chase ? 0.12 : 0.08);
  const halo = (chase ? 84 : 64) * shimmer;
  rect(ctx, x - halo, y - halo, halo * 2, halo * 2, radial(ctx, x, y, halo, style.halo));
  if (length < 3) return;
  const high = Math.min(0, Math.max(-32, -length * 0.084));
  const low = FLOOR + 18;
  const shoulder = x + length * dir * 0.62;
  const vertices = [[x, y - 5], [end, y + high], [end + dir * (block || edge ? 0 : 11), FLOOR + 2], [end, low], [x, y + 8]];
  ctx.save();
  ctx.globalAlpha = chase ? 0.92 + 0.08 * Math.sin(time * 17) : 1;
  poly(ctx, vertices, linear(ctx, x, y, end, y, style.band));
  // A soft glow under crisp boundary lines survives even a thumbnail-sized view.
  stroke(ctx, [[x, y - 4], [end, y + high]], style.glow, 5.4);
  stroke(ctx, [[x, y - 4], [end, y + high]], style.top, 2.4);
  stroke(ctx, [[x, y + 7], [end, low]], style.glow, 6);
  stroke(ctx, [[x, y + 7], [end, low]], style.bottom, 2.6);
  stroke(ctx, [[x + 4 * dir, y + 0.5], [shoulder, lerp(y, low, 0.58)], [end, low - 6]], chase ? '#ffd39a4a' : '#fff0af42', 1);
  oval(ctx, end - dir * Math.min(length / 4, 42), FLOOR + 1, Math.min(length * 0.31, 101), 11, style.pool);
  ctx.restore();
}

// Drawn after the cover props: the beam itself must stop at the prop's face,
// the prop's silhouette stays dark behind that face, and a brief rim marks where
// the light died. The same cut is used where the beam meets a stage threshold.
function drawBeamCut(ctx, beam, time, chase = false) {
  if (!beam || (!beam.block && !beam.edge)) return;
  const { end, dir, block } = beam;
  const pulse = 0.8 + 0.2 * Math.sin(time * (chase ? 17 : 8.5));
  const hot = chase ? '#ff7a3a' : '#ffbe6a';
  ctx.save();
  if (block) {
    const top = FLOOR - (COVER_TOP[block.kind] ?? 80);
    const from = end + dir * 4;
    // Shadow just behind the lit face: the cover's body reads as a silhouette.
    rect(ctx, dir > 0 ? from : from - 34, top, 34, FLOOR - top + 2,
      linear(ctx, from, 0, from + dir * 34, 0, [[0, '#120b14c4'], [0.45, '#120b1470'], [1, '#120b1400']]));
    const rim = linear(ctx, 0, top, 0, FLOOR + 2, [[0, '#fff4cc00'], [0.14, '#ffefbfa6'], [0.52, '#ffe2a0ea'], [0.9, '#ffd184f7'], [1, '#ffb86200']]);
    stroke(ctx, [[end, top + 6], [end, FLOOR + 2]], `${hot}${alphaHex(0.28 + 0.16 * pulse)}`, 8);
    stroke(ctx, [[end, top + 6], [end, FLOOR + 2]], rim, 2.6);
    oval(ctx, end, FLOOR - 1, 12, 4.6, `${hot}${alphaHex(0.3 + 0.12 * pulse)}`);
  } else {
    const top = FLOOR - 148;
    const rim = linear(ctx, 0, top, 0, FLOOR + 2, [[0, '#fff4cc00'], [0.3, '#ffeac0c0'], [0.85, '#ffd184f0'], [1, '#ffb86200']]);
    stroke(ctx, [[end, top], [end, FLOOR + 2]], `${hot}${alphaHex(0.26 + 0.14 * pulse)}`, 9);
    stroke(ctx, [[end, top], [end, FLOOR + 2]], rim, 2.2);
  }
  ctx.restore();
}

function sprintWake(ctx, player) {
  if (player.dash <= 0) return;
  const fade = Math.min(1, player.dash * 10);
  ctx.save();
  ctx.globalAlpha = fade;
  for (let i = 0; i < 5; i += 1) {
    const y = FLOOR - 40 + i * 10;
    const x = player.x - player.face * (48 + i % 3 * 10);
    stroke(ctx, [[x, y], [x - player.face * (28 + i * 8), y + 2]], i % 2 ? '#ffedd292' : '#ffd28c78', i % 2 ? 2.5 : 1.3);
  }
  ctx.restore();
}

function impactFeathers(ctx, state) {
  if (!state.hit) return;
  const { x, time } = state.hit;
  const age = state.time - time;
  if (age > 0.85) return;
  ctx.save();
  ctx.globalAlpha = 1 - age / 0.85;
  for (let i = 0; i < 12; i += 1) {
    const angle = 2 * Math.PI * i / 12;
    const r = 19 + age * (80 + i * 9);
    const xx = x + Math.cos(angle) * r;
    const y = FLOOR - 49 + age * age * 139 + Math.sin(angle) * r * 0.49;
    oval(ctx, xx, y, 2 + i % 3 * 1.9, 1.3 + i % 2, i % 3 ? '#ebb17b' : '#ffe2b3', angle + age * 2.7);
  }
  ctx.restore();
}

function stump(ctx, x, y) {
  poly(ctx, [[x - 62, y + 4], [x + 49, y], [x + 46, y + 33], [x + 65, y + 54], [x - 83, y + 57], [x - 67, y + 31]],
    linear(ctx, x - 69, y, x + 42, y + 31, [[0, '#292631'], [0.44, '#4b3e42'], [0.86, '#63514b'], [1, '#343139']]), '#2a3034', 2);
  oval(ctx, x - 5, y + 3, 57, 12, '#9e8864');
  oval(ctx, x - 7, y + 3, 44, 8.7, '#6e6852');
  oval(ctx, x - 9, y + 3, 32, 6.2, '#a29a6d');
  oval(ctx, x - 6, y + 3, 21, 4.4, '#62624f');
  for (let i = 0; i < 13; i += 1) {
    const xx = x - 60 + i * 8.4;
    stroke(ctx, [[xx, y + 12 + Math.sin(i) * 2.5], [xx + Math.sin(i) * 5, y + 41]], i % 2 ? '#9881667c' : '#242930', 1.4);
  }
}

function posterMoonlight(ctx, x, y) {
  rect(ctx, x - 230, y - 193, 460, 260, radial(ctx, x, y - 34, 211, [[0, '#e6e8b94e'], [0.48, '#d3ddae32'], [1, '#e6edc000']]));
  oval(ctx, x, y + 26, 176, 12, radial(ctx, x, y + 26, 176, [[0, '#d3d49e3c'], [1, '#ccd29f00']]));
}

export function createRenderer(canvas, seed) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const view = { x: 0, y: 0, scale: 1, camera: null };
  const scenes = createScenePainter(seed);
  let last = null;

  function resize() {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width === width && canvas.height === height && last) return;
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / W, height / H);
    view.x = (width - W * view.scale) / 2;
    view.y = (height - H * view.scale) / 2;
    if (last) draw(...last, 0);
  }

  function playfield(state, frameTime) {
    const p = state.player;
    const recovery = p.grace > 0 ? unit((state.time - state.hit.time) / 0.42) : 1;
    const drawX = recovery < 1 ? lerp(state.hit.x, p.x, 1 - (1 - recovery) ** 3) : p.x;
    const aim = clamp(drawX - 610 + clamp(p.vx * 0.24, -85, 85), 0, MAP_END - W);
    view.camera = view.camera === null ? aim : lerp(view.camera, aim, 1 - Math.exp(-frameTime * 8.3));
    const camera = view.camera;
    ctx.save();
    ctx.translate(-camera, 0);
    scenes.paintRooms(ctx, camera);
    drawOven(ctx, state.hazards.oven, state.time);
    if (state.beam) drawBeam(ctx, state.beam, state.time, state.jed.mode === 'chase');
    for (const room of state.stages) {
      for (const prop of room.cover) {
        if (prop.right < camera - 20 || prop.left > camera + W + 20) continue;
        drawCover(ctx, prop, prop === p.cover);
      }
    }
    if (state.beam) drawBeamCut(ctx, state.beam, state.time, state.jed.mode === 'chase');
    if (state.jed && state.jed.x > camera - 120 && state.jed.x < camera + W + 120) {
      oval(ctx, state.jed.x - state.jed.face * 7, FLOOR + 4, 42, 8, '#1815227e');
      drawFarmer(ctx, state.jed, state.beam);
    }
    oval(ctx, drawX - 10 * p.face, FLOOR + 3, 41, 8, '#2216268a');
    sprintWake(ctx, p);
    ctx.save();
    ctx.globalAlpha = p.cover ? 0.79 : p.grace > 0 && Math.sin(state.time * 34) > 0 ? 0.59 : 1;
    drawTurkey(ctx, drawX === p.x ? p : { ...p, x: drawX, face: -1 }, footHeight(state), p.cover ? { dark: true, scale: 0.83 } : undefined);
    ctx.restore();
    drawKnife(ctx, state.hazards.knife, state.time);
    impactFeathers(ctx, state);
    if (!state.outcome) drawFarmerCue(ctx, state.jed, camera);
    ctx.restore();
    const indoor = state.stage.id === 'barn' || state.stage.id === 'kitchen';
    scenes.particles(ctx, state.time, camera, indoor);
    if (!indoor) scenes.grass(ctx, camera, 430, state.time, state.stage.id === 'woods');
    vignette(ctx, 0.43);
  }

  function titleView(state) {
    scenes.poster(ctx, false);
    const moved = (state.jed?.x ?? 775) - 775;
    const x = 1158 + moved * 0.19;
    const y = 388;
    const beam = { x: x - 36, y: y - 61, end: x - 335, dir: -1, length: 299 };
    drawBeam(ctx, beam, state.time);
    oval(ctx, x, y + 2, 48, 10, '#20182c80');
    const jed = { x, face: -1, mode: 'patrol', speed: 76, gait: state.time * 2.8 };
    drawFarmer(ctx, jed, beam, y, 1.11, true);
    fence(ctx, 633, 1284, 346, 149, '#292132', '#c885689d');
    drawTurkey(ctx, { x: 876, face: 1, vx: 0, gait: state.time, dash: 0 }, 348, { scale: 2.25, dark: true, hero: true });
    scenes.particles(ctx, state.time, 0, false, true);
    scenes.grass(ctx, 0, 456, state.time, false, true);
    vignette(ctx, 0.85);
  }

  function woodsView(state) {
    scenes.poster(ctx, true);
    posterMoonlight(ctx, 924, 356);
    trailSign(ctx, 1105, 390, 1.08, 'HARVEST WOODS', 'FREE RANGE');
    stump(ctx, 943, 365);
    drawTurkey(ctx, { ...state.player, x: 943, vx: 0, dash: 0 }, 370, { scale: 2.38, hero: true });
    scenes.particles(ctx, state.time, 0, false, true);
    scenes.grass(ctx, 0, 462, state.time, true, true);
    vignette(ctx, 0.75);
    label(ctx, 'H A R V E S T   W O O D S', 1232, 442, { size: 13, font: SERIF, color: PALETTE.mint, align: 'right', edge: '#1b2b2b', width: 3 });
  }

  function draw(state, screen, best, muted, frameTime = 0) {
    last = [state, screen, best, muted];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    rect(ctx, 0, 0, canvas.width, canvas.height, '#14111e');
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.clip();
    if (screen === 'title') {
      titleView(state);
      drawTitle(ctx, muted);
    } else if (screen === 'end' && state.outcome === 'escaped') {
      woodsView(state);
      drawEnd(ctx, state, best);
    } else {
      playfield(state, screen === 'paused' ? 0 : frameTime);
      if (screen === 'end') drawEnd(ctx, state, best);
      else drawHud(ctx, state, best, muted);
      if (screen === 'paused') drawPause(ctx, muted);
    }
    ctx.restore();
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, snap: () => { view.camera = null; } };
}
