// The 1280 × 480 playfield, movement and sight tuning, and the property’s room-by-room layout.

export const FIELD = { width: 1280, height: 480, ground: 380 };
export const STEP = 1 / 60;
export const LIVES = 3;
export const BEST_KEY = 'last-gobble.best.v1';
export const PLAYER = { start: 104, speed: 174, acceleration: 1120, friction: 1440, dashSpeed: 470, dashTime: 0.32, cooldown: 2.2, grace: 1.15 };
export const JED = { detectTime: 1.5, loseTime: 2.85, chaseSpeed: 254, searchSpeed: 115, sweepTime: 3.05, grab: 31, reach: 33 };
export const UNITS_PER_YARD = 12;

export const PALETTE = {
  ink: '#151322', night: '#100f19', cream: '#fff0d2', sand: '#e5bf85',
  faded: '#d1bab1', gold: '#ffcb76', red: '#ff937d', mint: '#bce4cd', lilac: '#d6c4ff',
};
export const SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const SERIF = 'Georgia, "Times New Roman", serif';
export const MONO = 'ui-monospace, Consolas, "Liberation Mono", monospace';

export const COVER_NAMES = { bale: 'HAY BALE', crib: 'CORN CRIB', trough: 'WATER TROUGH', stall: 'DARK STALL' };

// Positions in each room are relative to its threshold; the simulation makes one continuous map.
const rooms = [
  {
    name: 'FARM YARD', id: 'yard', length: 1460,
    patrol: { left: 508, right: 1052, start: 887, face: -1, speed: 77, range: 428 },
    cover: [{ x: 309, width: 112, kind: 'bale' }, { x: 979, width: 126, kind: 'crib' }, { x: 1194, width: 144, kind: 'trough' }],
  },
  {
    name: 'BARN', id: 'barn', length: 1360,
    patrol: { left: 445, right: 1140, start: 995, face: -1, speed: 83, range: 436 },
    cover: [{ x: 302, width: 171, kind: 'stall' }, { x: 546, width: 108, kind: 'bale' }, { x: 1086, width: 125, kind: 'bale' }],
    knife: { x: 793, y: 102, length: 225, period: 4.9, warnAt: 2.65, swingAt: 3.53, swingFor: 1.12, offset: 0.21 },
  },
  {
    name: 'KITCHEN', id: 'kitchen', length: 1350,
    patrol: { left: 440, right: 1150, start: 1078, face: -1, speed: 91, range: 456 },
    cover: [{ x: 260, width: 137, kind: 'trough' }, { x: 484, width: 112, kind: 'crib' }, { x: 1163, width: 112, kind: 'crib' }],
    knife: { x: 748, y: 106, length: 223, period: 5.1, warnAt: 2.76, swingAt: 3.61, swingFor: 1.08, offset: 0.82, firstSide: -1 },
    oven: { x: 939, width: 171, period: 5.1, warnAt: 2.89, fireAt: 3.78, fireFor: 1.14, offset: 0.94 },
  },
  { name: 'WOODS', id: 'woods', length: 665, cover: [] },
];

let start = 0;
export const STAGES = rooms.map((room, index) => {
  const end = start + room.length;
  const stage = { ...room, index, start, end };
  start = end;
  return stage;
});
export const FINISH = STAGES.at(-1).end - 72;
export const MAP_END = STAGES.at(-1).end;
