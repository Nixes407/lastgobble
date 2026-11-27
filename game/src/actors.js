// Hand-painted canvas actors and the four cover silhouettes, including their readable shadows.
import { COVER_NAMES, FIELD, PALETTE, SERIF } from './config.js';
import { label, linear, oval, poly, rect, rounded, stroke } from './art.js';

function tailFeather(ctx, index, dark) {
  const theta = -1.28 + index * 0.249;
  const length = 62 + Math.sin((index + 1) * 0.43) * 14;
  const w = 9 + index * 0.26;
  ctx.save();
  ctx.translate(-15, -27);
  ctx.rotate(theta);
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.bezierCurveTo(-w * 0.61, -length * 0.49, -w * 1.42, -length * 0.89, -w * 0.53, -length * 0.96);
  ctx.quadraticCurveTo(0, -length * 1.05, w * 0.71, -length * 0.98);
  ctx.bezierCurveTo(w * 1.15, -length * 0.9, w * 0.65, -length * 0.48, 0, 2);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  rect(ctx, -w * 2, -length * 1.1, w * 4, length * 1.2, linear(ctx, -w, -length, w, 0, dark
    ? [[0, '#77606a'], [0.33, '#322a3e'], [1, '#171727']]
    : [[0, '#f7b77c'], [0.2, '#b4694c'], [0.51, index % 2 ? '#5b3441' : '#704539'], [1, '#351f2d']]));
  for (let j = 0; j < 4; j += 1) {
    const y = -length * (0.88 - j * 0.14);
    stroke(ctx, [[-w, y - 2], [-2, y + 3], [w, y]], dark ? '#d7a98d53' : '#efad7790', j === 0 ? 3 : 1.25);
    stroke(ctx, [[-w, y + 2], [0, y + 5.7], [w, y + 3]], '#251c2d9e', 1.45);
  }
  stroke(ctx, [[0, -length * 0.92], [1.7, -length * 0.47], [0, -5]], dark ? '#c99a8c4a' : '#dca47a91', 1.04);
  ctx.restore();
  ctx.lineWidth = 1.18;
  ctx.strokeStyle = dark ? '#bb917875' : '#ffe0ae88';
  ctx.stroke();
  ctx.restore();
}

function turkeyLeg(ctx, x, stride, far, shade) {
  const dy = Math.max(0, Math.sin(stride) * 4);
  const dx = Math.cos(stride) * 11;
  const points = [[x, -23], [x + dx * 0.3 - 2, -10], [x + dx, -dy - 2], [x + dx + 10, -dy]];
  stroke(ctx, points, '#2d2232', far ? 4.8 : 5.5);
  stroke(ctx, points, shade ? '#a77b62' : far ? '#ab714c' : '#e1a365', far ? 2 : 2.7);
  stroke(ctx, [[x + dx + 2, -dy - 2], [x + dx + 4, -dy + 1]], shade ? '#a77b62' : '#d99a55', 1.3);
}

export function drawTurkey(ctx, turkey, y, { scale = 1, dark = false, hero = false } = {}) {
  const running = Math.min(1, Math.abs(turkey.vx) / 170);
  const bob = Math.sin(turkey.gait * 2) * 2.1 * running;
  const look = hero ? Math.sin(turkey.gait) * 1.24 : 0;
  ctx.save();
  ctx.translate(turkey.x, y);
  ctx.scale(scale * turkey.face, scale);
  turkeyLeg(ctx, -10, turkey.gait * running, true, dark);
  turkeyLeg(ctx, 9, turkey.gait * running + Math.PI, false, dark);
  ctx.translate(0, bob);
  ctx.rotate(turkey.dash > 0 ? 0.14 : 0.039 * running);
  for (let i = 0; i < 8; i += 1) tailFeather(ctx, i, dark);

  const body = linear(ctx, -21, -52, 11, -8, dark
    ? [[0, '#695060'], [0.24, '#3e3045'], [0.76, '#1a1827'], [1, '#2c2432']]
    : [[0, '#d58b59'], [0.27, '#995b49'], [0.57, '#714139'], [1, '#412739']]);
  oval(ctx, 0, -28, 32, 21, '#1b1727', -0.06);
  oval(ctx, 1, -29, 30.8, 20.5, body, -0.09);
  ctx.beginPath();
  ctx.ellipse(-4, -31, 22, 13, -0.18, -2.83, 1.72);
  ctx.strokeStyle = dark ? '#9774858c' : '#ffc18baf';
  ctx.lineWidth = 1.42;
  ctx.stroke();
  oval(ctx, -8, -29, 20.3, 10.8, dark ? '#534052' : '#a3664c', -0.23);
  for (let i = 0; i < 12; i += 1) {
    const x = -24 + i % 6 * 5.6;
    const yy = -29 + Math.floor(i / 6) * 5 - Math.sin(i % 6) * 2;
    stroke(ctx, [[x - 2, yy], [x, yy + 1.8], [x + 3.6, yy - 0.6]], dark ? '#bb8b7f67' : '#e9a37196', 1.08);
  }

  const neck = linear(ctx, 15, -76, 34, -34, dark
    ? [[0, '#9c7981'], [0.38, '#584758'], [1, '#302738']]
    : [[0, '#b3c0c3'], [0.28, '#8395a7'], [0.68, '#576b89'], [1, '#833b47']]);
  ctx.beginPath();
  ctx.moveTo(15, -29);
  ctx.bezierCurveTo(26, -42, 17, -56, 25, -65 + look);
  ctx.bezierCurveTo(34, -74 + look, 49, -67 + look, 47, -57 + look);
  ctx.bezierCurveTo(46, -52 + look, 40, -51 + look, 36, -50);
  ctx.bezierCurveTo(32, -47, 35, -36, 30, -28);
  ctx.quadraticCurveTo(25, -24, 15, -29);
  ctx.fillStyle = neck;
  ctx.fill();
  ctx.strokeStyle = dark ? '#a57c7aad' : '#d8b69c';
  ctx.lineWidth = 1.1;
  ctx.stroke();
  oval(ctx, 35.7, -46 + look * 0.5, 5.1, 9, dark ? '#997174' : '#ec715f', -0.3);
  oval(ctx, 42.5, -52 + look, 4.9, 3.4, dark ? '#9c6a6a' : '#dc6453', 0.22);
  poly(ctx, [[45, -62 + look], [56.6, -58 + look], [47, -54 + look]], dark ? '#c79972' : '#ffcf7f', '#5f3b45', 0.9);
  oval(ctx, 37.8, -62 + look, 4.4, 4.1, '#ffe9b6');
  oval(ctx, 39.2, -62.2 + look, 2.65, 2.8, '#251e31');
  oval(ctx, 40.1, -63 + look, 0.85, 0.85, '#fff9dc');
  stroke(ctx, [[28, -67 + look], [29, -72 + look], [33, -72 + look]], dark ? '#97737d' : '#df8976', 1.8);
  ctx.restore();
}

function farmerBoot(ctx, x, foot, color, edge) {
  const y = foot < 0 ? -Math.min(8, Math.abs(foot) * 0.32) : 0;
  poly(ctx, [[x - 6, -14 + y], [x + 7, -14 + y], [x + 9, -8 + y], [x + 20, -4 + y], [x + 21, y + 1], [x - 8, y + 1]], color, '#211d2c', 1.6);
  stroke(ctx, [[x - 5, y - 2], [x + 18, y - 2]], edge, 1.2);
}

function farmerLeg(ctx, gait, pace, far) {
  const vx = Math.cos(gait) * (6 + pace * 18);
  const lift = Math.min(0, Math.sin(gait) * pace * 16);
  const knee = vx * 0.45 + 3;
  const x = far ? -8 : 4;
  poly(ctx, [[x - 11, -58], [x + 10, -55], [x + knee + 9, -32 + lift * 0.35], [x + vx + 7, -11 + lift],
    [x + vx - 7, -9 + lift], [x + knee - 7, -29 + lift * 0.3], [x - 12, -47]], far ? '#313741' : '#485665', '#272231', 1.74);
  stroke(ctx, [[x + 7, -49], [x + knee + 5, -32 + lift * 0.34], [x + vx + 4, -16 + lift]], far ? '#6c6676' : '#a4978f', far ? 1 : 1.45);
  farmerBoot(ctx, x + vx, lift * 2.4, far ? '#372b31' : '#544038', '#c29b72');
}

function lantern(ctx, x, y, bright) {
  stroke(ctx, [[x - 4, y - 8], [x - 4.5, y - 15], [x + 4, y - 15], [x + 4.4, y - 8]], '#b79f7c', 2.2);
  rounded(ctx, x - 8, y - 9, 16, 21, 3, bright ? '#ffd184' : '#c4965b', '#4c3237');
  rect(ctx, x - 4, y - 6, 8, 14, '#fff8c1');
  poly(ctx, [[x - 11, y - 8], [x - 6, y - 13], [x + 6, y - 13], [x + 10, y - 8]], '#835542', '#f1bf7d', 1.15);
  stroke(ctx, [[x - 7, y - 7], [x - 5, y + 11], [x + 7, y + 11], [x + 7, y - 7]], '#9b633f', 2.23);
  stroke(ctx, [[x, y - 8], [x, y + 11]], '#c9884d', 0.88);
}

export function drawFarmer(ctx, jed, bulb, y = FIELD.ground, scale = 1, dark = false) {
  const pace = Math.min(1, jed.speed / 166);
  const chase = jed.mode === 'chase';
  const bounce = Math.sin(jed.gait * 2) * pace * 2;
  const tilt = (chase ? 6 : 0) + 2 * Math.sin(jed.gait) * pace;
  const lightX = (bulb.x - jed.x) * jed.face / scale;
  const lightY = (bulb.y - y) / scale;
  ctx.save();
  ctx.translate(jed.x, y);
  ctx.scale(jed.face * scale, scale);
  farmerLeg(ctx, jed.gait + Math.PI, pace, true);
  ctx.save();
  ctx.translate(tilt, bounce);
  stroke(ctx, [[-8, -83], [-22 - Math.sin(jed.gait) * 11 * pace, -62], [-19, -57]], dark ? '#363246' : '#5f464d', 13);
  poly(ctx, [[-17, -87], [-10, -96], [10, -101], [22, -81], [19, -66], [15, -50], [-15, -52], [-19, -66]],
    linear(ctx, -19, -94, 21, -46, dark
      ? [[0, '#3c3145'], [0.76, '#271f31'], [1, '#695059']]
      : [[0, '#624958'], [0.55, '#774f47'], [1, '#ab6e4a']]), '#2b2434', 2.1);
  poly(ctx, [[-12, -89], [9, -90], [17, -71], [15, -50], [-16, -52], [-17, -67]],
    dark ? '#3c3547' : '#455967', '#201e2e', 1.65);
  stroke(ctx, [[-12, -92], [-10, -77], [11, -78], [10, -93]], dark ? '#9b776d' : '#a59380', 2.7);
  rounded(ctx, -10, -73, 18, 13, 3, dark ? '#504558' : '#596974', '#887c74');
  oval(ctx, 8, -78, 2, 2, '#e9bb78');
  oval(ctx, -9, -78, 2, 2, '#bb9b73');
  for (let i = 0; i < 4; i += 1) stroke(ctx, [[-10, -67 + i * 3], [-5 + i, -68 + i * 3]], '#dfd0bc37', 1);
  ctx.restore();
  farmerLeg(ctx, jed.gait, pace, false);
  ctx.translate(tilt, bounce);

  // Profile in lantern light: brim, jutting nose and a bright moustache read at small sizes.
  poly(ctx, [[3, -93], [-1, -104], [7, -109], [16, -107], [18, -93], [12, -87]], dark ? '#614755' : '#986151');
  poly(ctx, [[-5, -110], [-7, -120], [17, -124], [23, -114], [23, -109], [30, -106], [29, -103], [23, -102], [24, -96], [18, -94], [11, -95], [5, -101], [-1, -103]],
    dark ? '#96705f' : '#d8a578', '#342939', 1.2);
  oval(ctx, 21.8, -110.2, 1.9, 2.5, '#271e30');
  stroke(ctx, [[18, chase ? -116 : -114], [24, -113]], '#513c38', 1.9);
  poly(ctx, [[15, -103], [23, -105], [30, -101], [23, -97], [14, -99]], dark ? '#4d3841' : '#715044');
  stroke(ctx, [[17, -101], [23, -102], [27, -101]], dark ? '#c79576' : '#edc396', 1);
  oval(ctx, 4, -108, 4.4, 5.1, dark ? '#a37465' : '#cf916b');
  stroke(ctx, [[3, -110], [6, -106], [3, -106]], '#764c48', 1.25);
  const hat = dark ? '#3f3145' : '#725044';
  poly(ctx, [[-20, -120], [-14, -124], [-11, -137], [-6, -142], [4, -137], [15, -141], [22, -138], [23, -125], [40, -121], [35, -116], [-16, -116]], hat, '#332536', 1.65);
  stroke(ctx, [[-18, -120], [-4, -119], [17, -119], [39, -121]], dark ? '#bc9175' : '#eab87b', 1.85);
  poly(ctx, [[-13, -125], [0, -127], [25, -125], [25, -120], [-14, -121]], dark ? '#79565d' : '#a16c4c');
  for (let i = -9; i < 21; i += 5) stroke(ctx, [[i, -124], [i + 1.9, -124.4]], '#efc18c9d', 0.8);

  const handX = lightX - tilt;
  const handY = lightY - bounce - 16;
  stroke(ctx, [[15, -83], [21, -68], [handX - 2, handY]], '#2b2534', 11.5);
  stroke(ctx, [[15, -83], [21, -68], [handX - 2, handY]], dark ? '#55445a' : '#967057', 8.2);
  stroke(ctx, [[15, -84], [21, -72], [handX - 3, handY - 2]], '#e0ae785e', 1.4);
  oval(ctx, handX, handY, 4.9, 4.1, dark ? '#ac7c65' : '#efb281');
  lantern(ctx, handX, handY + 16, chase);
  ctx.restore();
}

function bale(ctx, w) {
  poly(ctx, [[-w / 2, -5], [-w / 2, -53], [-w / 2 + 10, -67], [w / 2 - 10, -68], [w / 2, -55], [w / 2 - 1, -4], [w / 2 - 6, 0], [-w / 2 + 5, 0]],
    linear(ctx, 0, -68, 0, 0, [[0, '#dca870'], [0.25, '#b38250'], [0.61, '#866344'], [1, '#64423a']]), '#3b2b3a', 2);
  poly(ctx, [[-w / 2 + 1, -52], [-w / 2 + 10, -67], [w / 2 - 10, -68], [w / 2 - 1, -54]], '#d5a26c');
  for (let i = 0; i < 132; i += 1) {
    const t = (i * 0.61803) % 1;
    const u = (i * 0.361803) % 1;
    const x = (t - 0.5) * (w - 7);
    const y = -5 - u * 58;
    const len = Math.min(w / 2 - x - 0.7, 5 + (i % 11) * 2);
    stroke(ctx, [[x, y], [x + len * 0.49, y - Math.sin(i * 2) * 2.4], [x + len, y - Math.cos(i) * 1.2]],
      i % 3 ? '#f0be785e' : '#573d3b9d', 0.75 + (i % 3) * 0.6);
  }
  for (const x of [-w * 0.26, w * 0.29]) {
    stroke(ctx, [[x - 8, -67], [x + 1, -54], [x + 3, -20], [x + 1, 0]], '#4f3a38', 4);
    stroke(ctx, [[x - 8, -67], [x + 1, -54], [x + 3, -20], [x + 1, 0]], '#e6ba877d', 1.2);
    stroke(ctx, [[x + 2, -32], [x - 4, -35], [x - 6, -32], [x + 4, -30], [x + 7, -25]], '#d6a76f', 1.4);
  }
}

function crib(ctx, w) {
  rect(ctx, -w / 2 + 2, -86, w - 4, 82, '#382e39');
  for (let i = 0; i < w / 12; i += 1) {
    const x = -w / 2 + 6 + i * 11.7;
    oval(ctx, x, -66 + (i % 3) * 7, 5, 15, i % 2 ? '#c99262' : '#9c684c', i % 2 ? 0.27 : -0.16);
    for (let j = 0; j < 6; j += 1) oval(ctx, x + (j % 2) * 1.7, -72 + j * 2.8 + (i % 3) * 7, 0.9, 0.9, '#f3c28485');
  }
  for (let x = -w / 2 + 2; x < w / 2 - 6; x += 13) {
    const color = Math.round(x) % 2 ? '#916754' : '#765348';
    poly(ctx, [[x, -90], [x + 8, -90], [x + 9, -3], [x, 0]], color, '#47313a', 1.25);
    stroke(ctx, [[x + 1.6, -87], [x + 4, -36], [x + 3, -9]], '#cba07b6d');
  }
  for (const y of [-88, -25]) {
    poly(ctx, [[-w / 2, y], [w / 2, y - 4], [w / 2, y + 8], [-w / 2, y + 12]], '#9c6a54', '#4d343b', 1.2);
    stroke(ctx, [[-w / 2 + 2, y + 2], [w / 2 - 3, y - 2]], '#d2a37c', 1.2);
    for (const x of [-w / 2 + 8, w / 2 - 8]) oval(ctx, x, y + 4, 1.75, 2.1, '#332833');
  }
}

function trough(ctx, w) {
  for (const x of [-w * 0.34, w * 0.34]) poly(ctx, [[x - 8, -24], [x + 7, -24], [x + 11, 0], [x - 10, 1]], '#514950', '#342c38', 2);
  poly(ctx, [[-w / 2, -45], [-w / 2 + 11, -56], [w / 2 - 14, -56], [w / 2, -45], [w * 0.4, -10], [-w * 0.41, -10]],
    linear(ctx, 0, -55, 0, -9, [[0, '#878593'], [0.42, '#61737b'], [1, '#3b4656']]), '#302936', 2);
  oval(ctx, 0, -46, w * 0.49, 10, '#a2a0a0');
  oval(ctx, 0, -46, w * 0.44, 6.5, '#253c48');
  oval(ctx, 2, -46, w * 0.37, 4.4, '#6a9b9a');
  for (let i = 0; i < 6; i += 1) stroke(ctx, [[-w * 0.34 + i * 15, -46 + i % 3], [-w * 0.34 + i * 15 + 11, -46 + i % 3]], '#c3d3b0b8');
  stroke(ctx, [[-w / 2 + 7, -31], [-w * 0.23, -29], [w * 0.24, -29], [w / 2 - 8, -32]], '#a1a1aa85', 1.1);
}

function stall(ctx, w) {
  const l = -w / 2 + 5;
  const r = w / 2 - 5;
  ctx.beginPath();
  ctx.moveTo(l, 0);
  ctx.lineTo(l, -90);
  ctx.quadraticCurveTo(l, -134, 0, -134);
  ctx.quadraticCurveTo(r, -134, r, -90);
  ctx.lineTo(r, 0);
  ctx.fillStyle = linear(ctx, 0, -136, 0, 0, [[0, '#453142'], [0.36, '#171824'], [0.89, '#1f1e2b'], [1, '#282130']]);
  ctx.fill();
  ctx.strokeStyle = '#a37862';
  ctx.lineWidth = 4;
  ctx.stroke();
  for (const x of [l, r]) {
    rect(ctx, x - 5, -101, 10, 104, '#674c47');
    stroke(ctx, [[x - 2, -99], [x - 3, -53], [x - 1, -2]], '#c08d6c83', 1.6);
    rect(ctx, x - 6, -34, 12, 10, '#3b343d');
  }
  poly(ctx, [[l - 3, -47], [l + 43, -37], [l + 43, -27], [l - 3, -35]], '#553e41', '#8c6c61', 1.2);
  stroke(ctx, [[r - 37, -6], [r - 34, -26], [r, -30]], '#655651', 3);
}

const COVER_PAINTERS = { bale, crib, trough, stall };
const TAG_Y = { bale: -25, crib: -48, trough: -25, stall: -108 };

export function drawCover(ctx, prop, occupied) {
  ctx.save();
  ctx.translate(prop.x, FIELD.ground);
  oval(ctx, 2, 2, prop.width * 0.61, 9, '#20182582');
  COVER_PAINTERS[prop.kind](ctx, prop.width);
  const y = TAG_Y[prop.kind];
  const w = prop.kind === 'trough' ? 103 : prop.kind === 'crib' ? 85 : 81;
  rounded(ctx, -w / 2, y - 16, w, 20, 3, '#302634', '#e1b07b78');
  label(ctx, COVER_NAMES[prop.kind], 0, y - 2, { font: SERIF, size: prop.kind === 'trough' ? 11 : 12, align: 'center', spacing: 0.3, color: '#f8ddb1' });
  if (occupied) {
    const left = -prop.width / 2;
    const right = -left;
    stroke(ctx, [[left - 6, -13], [left - 6, 7], [left + 10, 7]], PALETTE.mint, 2);
    stroke(ctx, [[right + 6, -13], [right + 6, 7], [right - 10, 7]], PALETTE.mint, 2);
  }
  ctx.restore();
}
