// Canvas ink, light and lettering primitives shared by the scene painters.
import { PALETTE, SANS } from './config.js';
import { TAU } from './math.js';

export function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function poly(ctx, points, color, edge, width = 1) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(...points[i]);
  ctx.closePath();
  if (color) {
    ctx.fillStyle = color;
    ctx.fill();
  }
  if (edge) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = width;
    ctx.strokeStyle = edge;
    ctx.stroke();
  }
}

export function stroke(ctx, points, color, width = 1) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(...points[i]);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function oval(ctx, x, y, rx, ry, color, angle = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, TAU);
  ctx.fillStyle = color;
  ctx.fill();
}

export function rounded(ctx, x, y, w, h, radius, color, edge) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  if (color) {
    ctx.fillStyle = color;
    ctx.fill();
  }
  if (edge) {
    ctx.lineWidth = 1;
    ctx.strokeStyle = edge;
    ctx.stroke();
  }
}

function addStops(gradient, stops) {
  for (const [where, color] of stops) gradient.addColorStop(where, color);
  return gradient;
}

export const linear = (ctx, x1, y1, x2, y2, stops) => addStops(ctx.createLinearGradient(x1, y1, x2, y2), stops);
export const radial = (ctx, x, y, r, stops) => addStops(ctx.createRadialGradient(x, y, 0, x, y, r), stops);

export function label(ctx, text, x, y, { size = 16, color = PALETTE.cream, font = SANS, weight = 700, align = 'left', spacing = 0, edge, width = 2 } = {}) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.letterSpacing = `${spacing}px`;
  if (edge) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = width;
    ctx.strokeStyle = edge;
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.letterSpacing = '0px';
}

export function dustGrain(ctx, w, h, random, amount = 3900) {
  for (let i = 0; i < amount; i += 1) {
    const x = random() * w;
    const y = random() * h;
    const flake = 0.35 + random() * 1.6;
    rect(ctx, x, y, flake * 1.8, flake * 0.44, i % 3 === 0 ? '#ffdfb813' : '#100f1e1d');
  }
}
