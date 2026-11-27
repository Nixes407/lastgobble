// Room backplates. Light and wear belong to the architecture; props and hazards are separate.
const H = 480;
const FLOOR = 380;
const TAU = Math.PI * 2;

function rect(ctx, x, y, w, h, pigment) {
  ctx.fillStyle = pigment;
  ctx.fillRect(x, y, w, h);
}

function path(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
}

function shape(ctx, points, pigment) {
  path(ctx, points);
  ctx.closePath();
  ctx.fillStyle = pigment;
  ctx.fill();
}

function line(ctx, points, pigment, weight = 1) {
  path(ctx, points);
  ctx.strokeStyle = pigment;
  ctx.lineWidth = weight;
  ctx.stroke();
}

function oval(ctx, x, y, rx, ry, pigment, angle = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, TAU);
  ctx.fillStyle = pigment;
  ctx.fill();
}

function ramp(ctx, x, y, x2, y2, ...colors) {
  const blend = ctx.createLinearGradient(x, y, x2, y2);
  colors.forEach((color, i) => blend.addColorStop(i / (colors.length - 1), color));
  return blend;
}

function wash(ctx, x, y, rx, ry, ...colors) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  const blend = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  colors.forEach((color, i) => blend.addColorStop(i / (colors.length - 1), color));
  rect(ctx, -1, -1, 2, 2, blend);
  ctx.restore();
}

function clipRoom(ctx, width) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, H);
  ctx.clip();
}

function shadeEdges(ctx, width) {
  rect(ctx, 0, 0, width, 108, ramp(ctx, 0, 0, 0, 108, '#100e1ac9', '#100e1a78', '#100e1a00'));
  rect(ctx, 0, 0, width, H, ramp(ctx, 0, 0, width, 0, '#120e1d97', '#120e1d0b', '#120e1d00', '#120e1d0b', '#120e1d85'));
  rect(ctx, 0, 403, width, 77, ramp(ctx, 0, 403, 0, H, '#100e1a00', '#100e1a57', '#100e1acd'));
}

// BARN — split boards, adze-cut beams and light through the mow vent.
const OAK = ['#956541', '#644234', '#221926'];
const SOOT = ['#694737', '#46313a', '#1c1623'];

function boards(ctx, random, left, top, width, height, scale) {
  const stains = ['#21142435', '#d8986513', '#20182a24', '#97624b21'];
  for (let x = left; x < left + width;) {
    const w = Math.min(left + width - x, (28 + random() * 31) * scale);
    rect(ctx, x, top, w, height, stains[Math.floor(random() * stains.length)]);
    line(ctx, [[x, top], [x + 0.8, top + height * .4], [x - 0.4, top + height]], '#160f1cb5', 1.6);
    rect(ctx, x + 1.4, top, 1.2, height, '#d5945c29');
    for (let i = 0; i < 18; i++) {
      const u = x + w * (.11 + random() * .82), y = top + random() * height;
      const end = Math.min(y + 4 + random() ** 2 * 57, top + height);
      line(ctx, [[u, y], [u - .7, (y + end) / 2], [u + .3, end]], i % 3 ? '#2213256a' : '#e5a87639', .55 + random() * .7);
    }
    if (w > 15 && random() < .45) {
      const u = x + w * .56, y = top + height * (.17 + random() * .66);
      oval(ctx, u, y, 2.7, 7, '#201422ac', -.21);
      for (const k of [1, 1.5, 2]) {
        line(ctx, [[u - k * 2, y - k * 8], [u - k * 3, y - k * 2], [u - k * 3, y + k * 3], [u + k, y + k * 10]], '#e6a17027');
      }
    }
    x += w;
  }
}

function timber(ctx, random, x, y, endX, endY, depth, tone = SOOT) {
  const len = Math.hypot(endX - x, endY - y), d = depth / 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(endY - y, endX - x));
  shape(ctx, [[0, -d + 3], [7, -d], [len - 4, -d + 1], [len, -d + 4], [len - 2, d - 2], [4, d], [0, d - 3]],
    ramp(ctx, 0, -d, 0, d, ...tone));
  line(ctx, [[8, -d + 1], [len * .39, -d + 1.4], [len - 5, -d + 2]], '#d69b615e');
  for (let i = 0; i < len / 5; i++) {
    const u = 4 + random() * (len - 13), v = (random() - .5) * (depth - 5);
    const l = Math.min(5 + random() ** 2 * 61, len - u - 2);
    line(ctx, [[u, v], [u + l * .52, v - .45], [u + l, v + .3]], i % 4 ? '#1a111e83' : '#e5a46a4a', .65);
  }
  for (const u of [9, len - 9]) {
    oval(ctx, u, -1, 2.7, 2.2, '#251c26');
    line(ctx, [[u - 2, .9], [u + 1, 1.5]], '#c48b5957');
  }
  ctx.restore();
}

function loft(ctx, random) {
  rect(ctx, 0, 115, 561, 70, ramp(ctx, 0, 115, 0, 185, '#22192800', '#221928ba', '#1b1424'));
  for (let x = 31; x < 553; x += 47) timber(ctx, random, x, 104, x - 2, 154, 11);
  timber(ctx, random, -9, 109, 557, 113, 13);
  timber(ctx, random, -9, 155, 562, 159, 28, OAK);
  rect(ctx, 0, 171, 563, 39, ramp(ctx, 0, 171, 0, 210, '#170f20ad', '#170f2000'));
}

function mowDoors(ctx, random) {
  shape(ctx, [[582, 371], [583, 211], [624, 174], [954, 174], [998, 207], [1001, 372]], '#221824');
  const panels = [[597, 372], [597, 217], [631, 185], [950, 185], [984, 215], [985, 372]];
  ctx.save();
  path(ctx, panels);
  ctx.closePath();
  ctx.clip();
  rect(ctx, 595, 185, 391, 188, ramp(ctx, 0, 185, 0, 370, '#624337', '#563938', '#2c202d'));
  boards(ctx, random, 595, 185, 391, 188, .62);
  timber(ctx, random, 600, 302, 781, 207, 19);
  timber(ctx, random, 807, 207, 984, 303, 19);
  timber(ctx, random, 598, 323, 985, 325, 16);
  rect(ctx, 788, 186, 9, 188, '#201520cc');
  rect(ctx, 797, 190, 2, 182, '#bd805642');
  ctx.restore();
  line(ctx, [...panels.slice(0, 5), [985, 368]], '#a66d4566', 2);
  for (const x of [600, 946]) {
    for (const y of [223, 313]) {
      shape(ctx, [[x, y], [x + 32, y + 1], [x + 36, y + 5], [x + 3, y + 8]], '#24202a');
      oval(ctx, x + 28, y + 4, 1.6, 1.3, '#b3916365');
    }
  }
}

function mowLight(ctx, random) {
  const shaft = [[887, 136], [986, 166], [925, 370], [628, 381]];
  ctx.save();
  path(ctx, shaft);
  ctx.closePath();
  ctx.clip();
  wash(ctx, 889, 194, 274, 224, '#f0b26658', '#e99b4d2a', '#ce804000');
  shape(ctx, [[913, 142], [954, 157], [825, 376], [726, 376]],
    ramp(ctx, 914, 144, 749, 376, '#edb27633', '#f9b56817', '#e4a36200'));
  for (let i = 0; i < 160; i++) {
    const y = 139 + random() * 221, x = 655 + random() * 336;
    const s = .4 + random() ** 2 * 1.65;
    if (i % 7 === 0) line(ctx, [[x, y], [x - s * 3, y + s * 5]], '#f3bb802c', .65);
    else oval(ctx, x, y, s, s * .43, i % 6 ? '#fbc78841' : '#ffe1a96e', -.67);
  }
  ctx.restore();

  const opening = [[870, 173], [870, 123], [930, 91], [993, 123], [993, 173]];
  shape(ctx, [[860, 183], [860, 119], [930, 82], [1003, 119], [1003, 181]], '#281b27');
  shape(ctx, opening, ramp(ctx, 0, 93, 0, 176, '#744a3a', '#d9a264', '#a86b40'));
  ctx.save();
  path(ctx, opening);
  ctx.closePath();
  ctx.clip();
  for (let y = 101; y < 172; y += 11) {
    shape(ctx, [[867, y], [996, y + 2], [996, y + 8], [867, y + 7]], '#4c3132');
    line(ctx, [[867, y + 7], [931, y + 8], [996, y + 8]], '#e7ad676e');
  }
  rect(ctx, 928, 94, 5, 80, '#604031');
  ctx.restore();
  line(ctx, [opening[0], opening[1], opening[2], opening[3]], '#cf925a66', 2);
  rect(ctx, 854, 173, 155, 7, ramp(ctx, 0, 173, 0, 180, '#bc804f', '#442c30'));
}

function barnFrame(ctx, width, random) {
  // Scribed carpenter's wheel, worn into the near wall.
  const cx = 1167, cy = 201;
  ctx.beginPath();
  ctx.arc(cx, cy, 31, 0, TAU);
  for (let i = 0; i < 6; i++) {
    const angle = i * TAU / 6;
    const x = cx + Math.cos(angle) * 15, y = cy + Math.sin(angle) * 15;
    ctx.moveTo(x + Math.cos(angle) * 15, y + Math.sin(angle) * 15);
    ctx.ellipse(x, y, 15, 5.5, angle, 0, TAU);
  }
  ctx.strokeStyle = '#cc88513f';
  ctx.lineWidth = 1.35;
  ctx.stroke();

  timber(ctx, random, -11, 13, 271, 96, 26);
  timber(ctx, random, 372, -9, 566, 93, 19);
  timber(ctx, random, 683, -11, 568, 96, 24);
  timber(ctx, random, 1201, -8, 1022, 95, 25);
  timber(ctx, random, -13, 87, width + 13, 91, 21);
  for (const [x, from, to, depth] of [[78, 156, 377, 24], [565, 91, 376, 37], [1022, 96, 375, 32], [1282, 91, 380, 30]]) {
    timber(ctx, random, x, from, x - 4, to, depth, x === 565 ? OAK : SOOT);
  }
  timber(ctx, random, 88, 170, 168, 251, 18);
  timber(ctx, random, 549, 183, 459, 248, 21);
  timber(ctx, random, 1033, 105, 1095, 167, 20);
  timber(ctx, random, 1266, 110, 1212, 177, 19);
}

function barnFloor(ctx, width, random) {
  rect(ctx, 0, 365, width, H - 365, ramp(ctx, 0, 365, 0, H, '#241c27', '#48302f', '#251b27'));
  wash(ctx, 785, 386, 380, 72, '#d3905156', '#b4744433', '#a9653600');
  for (let x = -850; x < width + 790; x += 112 + random() * 65) {
    const back = 789 + (x - 789) * .47;
    shape(ctx, [[back, 374], [back + 1.4, 374], [x + 5, H], [x, H]], '#1d1421a6');
    line(ctx, [[back + 2, 375], [x + 6, H]], '#d8995946');
  }
  for (let i = 0; i < 420; i++) {
    const x = random() * width, y = 376 + random() * 104, l = 1 + random() ** 2 * 16;
    line(ctx, [[x, y], [x + l * (x - 789) / 193, y + l]], i % 3 ? '#21152268' : '#d48d5e39', .73);
  }
  for (let i = 0; i < 80; i++) {
    const x = random() * width, y = FLOOR + random() * 49;
    line(ctx, [[x, y], [x + 6 + random() * 33, y - .65]], '#1e142569');
  }
  line(ctx, [[0, 369], [width * .49, 370], [width, 368]], '#96614a4c', 2);
}

export function paintBarn(ctx, width, random) {
  clipRoom(ctx, width);
  rect(ctx, 0, 0, width, H, ramp(ctx, 0, 0, 0, 377, '#211927', '#49303a', '#55363a', '#291d2b'));
  wash(ctx, 799, 168, 506, 231, '#a7654d6b', '#a7644a3c', '#9c5e4000');
  wash(ctx, 272, 147, 245, 189, '#ab6a463c', '#aa6a4200');
  boards(ctx, random, 0, 0, width, 376, 1);
  loft(ctx, random);
  mowDoors(ctx, random);
  mowLight(ctx, random);
  barnFrame(ctx, width, random);
  barnFloor(ctx, width, random);
  shadeEdges(ctx, width);
  ctx.restore();
}

// KITCHEN — aged glaze, moon through leaded glass, tarnished copper over iron.
function tileWall(ctx, width, random) {
  rect(ctx, 0, 0, width, H, ramp(ctx, 0, 0, 0, 373, '#1d2029', '#3f4845', '#424c45', '#252d30'));
  wash(ctx, 242, 196, 338, 198, '#a7bbb56e', '#8bada538', '#8bada500');
  wash(ctx, 696, 184, 243, 143, '#9caa8d42', '#acb49900');
  const tint = ['#90937016', '#485b4c32', '#93978613', '#15253030'];
  for (let row = 0; row < 7; row++) {
    const y = 142 + row * 32;
    for (let x = -(row % 2) * 36; x < width; x += 72) {
      rect(ctx, x + 1, y, 70, 30, tint[Math.floor(random() * tint.length)]);
      line(ctx, [[x + 2, y + 29], [x + 2, y + 1], [x + 43, y + 1], [x + 68, y + 2]], '#c3c9ae2d');
      line(ctx, [[x + 1, y + 31], [x + 71, y + 31], [x + 71, y + 1]], '#1e2229a8', 1.3);
      const u = x + 6 + random() * 53, v = y + 19 + random() * 8;
      for (let j = 0; j < 5; j++) {
        line(ctx, [[u + j * 2, v], [u + j * 2 - 3, v - 2 - random() * 6]], '#1c24282e', .6);
      }
      if (random() < .13) line(ctx, [[x + 17, y + 1], [x + 25, y + 9], [x + 24, y + 16], [x + 35, y + 25]], '#20282a4b', .75);
    }
  }
  rect(ctx, 0, 75, width, 15, ramp(ctx, 0, 75, 0, 90, '#28282f', '#444641', '#22232b'));
  line(ctx, [[0, 140], [width, 140]], '#a0a28c4a', 2);
  for (let i = 0; i < 320; i++) {
    const x = random() * width, y = 70 + random() * 302;
    rect(ctx, x, y, 1 + random() * 2.4, .6 + random() * .8, i % 3 ? '#2226293e' : '#c5c9b130');
  }
}

function arch(ctx, x, y, w, h) {
  const brow = w * .30;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.ellipse(x + w / 2, y + brow, w / 2, brow, 0, Math.PI, TAU);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function moonWindow(ctx, random) {
  arch(ctx, 105, 88, 236, 167);
  ctx.fillStyle = '#25252fbb';
  ctx.fill();
  arch(ctx, 110, 90, 220, 156);
  ctx.fillStyle = ramp(ctx, 122, 93, 334, 246, '#7e8173', '#545c55', '#2a3336');
  ctx.fill();
  arch(ctx, 119, 99, 202, 147);
  ctx.fillStyle = '#242c33';
  ctx.fill();
  // Radial joints pick out the narrow masonry ring in the moonlight.
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI + i * Math.PI / 10, u = Math.cos(a), v = Math.sin(a);
    line(ctx, [[220 + 109 * u, 156 + 65 * v], [220 + 101 * u, 159.6 + 60.6 * v]], '#30393bdd', 1.4);
    line(ctx, [[220.9 + 108 * u, 156.5 + 65 * v], [220.9 + 102 * u, 158.5 + 60 * v]], '#bec2a646', .75);
  }
  ctx.save();
  arch(ctx, 126, 107, 188, 134);
  ctx.clip();
  rect(ctx, 122, 105, 198, 140, ramp(ctx, 0, 106, 0, 241, '#5b757c', '#92a398', '#51636b'));
  wash(ctx, 174, 148, 49, 34, '#ddd7b15d', '#d2d5b000');
  oval(ctx, 174, 147, 15, 14, '#d4d5b6af');
  shape(ctx, [[124, 199], [149, 194], [178, 202], [218, 192], [263, 196], [290, 186], [317, 189], [317, 245], [122, 245]], '#556f73b3');
  shape(ctx, [[122, 214], [162, 207], [184, 212], [218, 219], [252, 211], [282, 213], [314, 200], [317, 244], [122, 244]], '#33494f');
  line(ctx, [[273, 242], [285, 216], [293, 192], [306, 177]], '#384a4d', 2.8);
  line(ctx, [[288, 208], [278, 190], [277, 182]], '#394d50', 1.2);
  line(ctx, [[291, 200], [302, 194], [313, 192]], '#38494c', 1.3);
  for (let i = 0; i < 210; i++) {
    const x = 125 + random() * 190, y = 106 + random() * 134;
    line(ctx, [[x, y], [x + 1 + random() ** 2 * 14, y - .7]], i % 3 ? '#e1e1ba32' : '#33494d51', .72);
  }
  rect(ctx, 217, 106, 8, 139, '#36464a');
  rect(ctx, 217, 106, 1.4, 139, '#b3beaa96');
  rect(ctx, 126, 179, 188, 7, '#36464b');
  rect(ctx, 126, 179, 188, 1.4, '#bac2ac8c');
  ctx.restore();
  shape(ctx, [[107, 240], [329, 240], [338, 247], [103, 247]], '#869187');
  rect(ctx, 103, 247, 235, 8, ramp(ctx, 0, 247, 0, 255, '#586666', '#293439'));
  shape(ctx, [[132, 255], [314, 255], [462, 320], [313, 344]],
    ramp(ctx, 198, 246, 387, 330, '#b2c7ba27', '#a6c3bb13', '#a6c3bb00'));
}

function builtIn(ctx, x, y, w, h, doors, upper = false) {
  rect(ctx, x + 5, y + 6, w, h + 3, '#171b22a6');
  rect(ctx, x, y, w, h, ramp(ctx, 0, y, 0, y + h, '#4b5047', '#383d38', '#23282c'));
  const step = (w - 16) / doors;
  for (let i = 0; i < doors; i++) {
    const u = x + 9 + step * i, inset = !upper && i % 3 === 0 ? 31 : 14;
    rect(ctx, u, y + inset, step - 4, h - inset - 9, '#252c30');
    rect(ctx, u + 3, y + inset + 2, step - 10, h - inset - 13,
      ramp(ctx, 0, y + inset + 2, 0, y + h - 12, '#434b44', '#2d3637'));
    line(ctx, [[u + 1, y + h - 10], [u + step - 5, y + h - 10], [u + step - 5, y + inset]], '#a6a48a26');
    if (inset === 31) {
      rect(ctx, u, y + 12, step - 4, 13, '#323a39');
      rect(ctx, u + 3, y + 25, step - 9, 1, '#b3ac8a39');
    }
    const pull = upper ? u + step * (i === 0 ? .77 : .23) : u + step * .5;
    const pullY = upper ? h * .62 : inset === 31 ? 18 : 26;
    oval(ctx, pull, y + pullY, upper ? 2.4 : 6, 1.8, '#86786184');
  }
  shape(ctx, [[x - 5, y + 1], [x, y - 5], [x + w - 1, y - 5], [x + w + 5, y + 1]], '#797d6b');
  rect(ctx, x - 5, y + 1, w + 10, 5, ramp(ctx, 0, y + 1, 0, y + 6, '#52594e', '#2b3133'));
  rect(ctx, x, y + h - 6, w, 6, '#20252b');
}

function panRack(ctx, random, left, right, railY, pans) {
  rect(ctx, left, railY + 2, right - left, 7, '#1d23299a');
  rect(ctx, left, railY, right - left, 4, ramp(ctx, 0, railY, 0, railY + 4, '#888075', '#3a3a3a'));
  for (const x of [left + 7, right - 7]) oval(ctx, x, railY + 2, 2.3, 2.3, '#383334');
  for (const [x, y, rx, ry, tilt, brass] of pans) {
    line(ctx, [[x + 2, railY], [x - 1, railY + 6], [x + 1, y - ry + 6]], '#353338', 3);
    line(ctx, [[x + 2, railY + 2], [x + .5, y - ry]], '#a68b6c83');
    oval(ctx, x + 5, y + 6, rx + 1, ry + 2, '#20232ba5', tilt);
    oval(ctx, x, y, rx, ry, ramp(ctx, x - rx, y - ry, x + rx, y + ry,
      brass ? '#ae9f71' : '#aa8868', brass ? '#71634b' : '#735442', '#352d31'), tilt);
    oval(ctx, x, y + 1, rx * .81, ry * .79, ramp(ctx, x - rx, y + ry, x + rx, y - ry,
      brass ? '#8b7c55' : '#856048', '#4d443a', brass ? '#5e604c' : '#654a3a'), tilt);
    ctx.beginPath();
    ctx.ellipse(x, y, rx - 2, ry - 2, tilt, 3.39, 4.94);
    ctx.strokeStyle = '#d2a77f84';
    ctx.lineWidth = 1.25;
    ctx.stroke();
    oval(ctx, x, y - ry + 6, 1.9, 1.5, '#c9a078');
    for (let i = 0; i < 65; i++) {
      const t = random() * TAU, r = Math.sqrt(random()) * .74;
      oval(ctx, x + Math.cos(t) * r * rx, y + Math.sin(t) * r * ry, .5 + random(), .5,
        i % 2 ? '#211c284e' : '#c79a7044', -.3);
    }
  }
}

function rangeHood(ctx, random) {
  wash(ctx, 941, 234, 158, 167, '#201a23da', '#231d2782', '#211c2500');
  wash(ctx, 940, 244, 182, 93, '#c57a3e58', '#aa643328', '#ae673600');
  rect(ctx, 896, 39, 88, 126, ramp(ctx, 896, 0, 984, 0, '#22272d', '#4a4640', '#302c30', '#1b1d26'));
  line(ctx, [[906, 46], [905, 125], [902, 149]], '#a17c584b', 2);
  const shell = [[895, 127], [983, 128], [997, 156], [1034, 191], [1038, 210], [840, 210], [845, 191], [880, 156]];
  shape(ctx, shell, ramp(ctx, 856, 145, 1024, 205, '#5e5346', '#5d4b3c', '#473a35', '#27272c'));
  shape(ctx, [[895, 130], [909, 132], [885, 194], [846, 193]], '#c18f611c');
  shape(ctx, [[971, 133], [983, 129], [998, 155], [1034, 194], [996, 194]], '#251f2961');
  ctx.save();
  path(ctx, shell);
  ctx.closePath();
  ctx.clip();
  for (let i = 0; i < 170; i++) {
    const x = 845 + random() * 188, y = 127 + random() * 65;
    const drag = 2 + random() ** 2 * 14;
    line(ctx, [[x, y], [x + drag * (x - 939) / 133, y + drag]], i % 4 ? '#211b254e' : '#c7a57f4b', .65);
  }
  ctx.restore();
  line(ctx, [[903, 132], [891, 161], [872, 194]], '#be936558', 1.25);
  rect(ctx, 839, 193, 200, 19, ramp(ctx, 0, 193, 0, 212, '#9a785e', '#54433d', '#322b2f', '#241e28'));
  for (let x = 848; x < 1036; x += 15) {
    oval(ctx, x, 201, 1.9, 1.6, '#261f27');
    rect(ctx, x - .7, 201.8, 1.4, 1, '#bd996a90');
  }
}

function kitchenFloor(ctx, width, random) {
  rect(ctx, 0, 367, width, H - 367, ramp(ctx, 0, 367, 0, H, '#22282e', '#414842', '#293138'));
  const rows = [374, 388, 408, 437, 478, 491];
  const color = ['#b7ad8421', '#141d271e', '#92978b18', '#10192433'];
  const foot = (x, y) => 697 + (x - 697) * (.68 + (y - FLOOR) / 270);
  rows.slice(1).forEach((bottom, row) => {
    const top = rows[row];
    for (let x = -450 - (row % 2) * 68; x < width + 440; x += 136) {
      const a = foot(x, top), b = foot(x + 136, top), c = foot(x, bottom), d = foot(x + 136, bottom);
      shape(ctx, [[a, top], [b - 1, top], [d - 1, bottom - 1], [c, bottom - 1]], color[Math.floor(random() * color.length)]);
      line(ctx, [[a + 2, top + 1], [b - 4, top + 1]], '#9d9f8a3b');
      line(ctx, [[b, top], [d, bottom], [c, bottom]], '#141b257a', 1.3);
    }
  });
  wash(ctx, 312, 390, 249, 55, '#b6c9be40', '#9ebfb02b', '#9abbb100');
  wash(ctx, 941, 381, 204, 48, '#d49c5856', '#b779441b', '#b7794400');
  for (let i = 0; i < 380; i++) {
    const x = random() * width, y = 374 + random() * 104;
    line(ctx, [[x, y], [x + random() ** 2 * 18, y + .55]], i % 3 ? '#17212865' : '#b6b59b48', .7);
  }
  rect(ctx, 0, 367, width, 7, ramp(ctx, 0, 367, 0, 374, '#20242b', '#313b3a', '#22262e'));
}

export function paintKitchen(ctx, width, random) {
  clipRoom(ctx, width);
  tileWall(ctx, width, random);
  moonWindow(ctx, random);
  builtIn(ctx, 376, 110, 134, 105, 2, true);
  panRack(ctx, random, 533, 650, 146, [[554, 198, 18, 23, -.14], [595, 226, 25, 21, .11, true], [633, 191, 15, 18, .2]]);
  panRack(ctx, random, 1080, 1282, 145, [[1114, 201, 23, 24, -.14], [1178, 189, 18, 17, .03, true], [1243, 218, 26, 22, .15]]);
  builtIn(ctx, -11, 283, 817, 87, 6);
  builtIn(ctx, 1058, 280, 298, 91, 3);
  rangeHood(ctx, random);
  kitchenFloor(ctx, width, random);
  shadeEdges(ctx, width);
  ctx.restore();
}
