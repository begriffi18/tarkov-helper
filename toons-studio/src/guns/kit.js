// The parts every gun is built from. Coordinates are the gun's own: 0,0 is the top of the pistol grip, the muzzle points
// along +x, +y is down, and one unit is about 3.9 mm, the same as the AKM in ../lib/guns.js.
import {g, path, ink, fill, line} from '../lib/draw.js';

export const C = {METAL: '#3a3c3b', DARK: '#28292a', BLACK: '#303234', STEEL: '#7f8585', EDGE: '#70746f', WOOD: '#8a4f28', WOODD: '#5f351a',
  BAKE: '#8c3f1f', PLUM: '#43303a', TAN: '#a58b62', TAND: '#8a7350', GREEN: '#4e5540', GREY: '#62686a', BRASS: '#b58a3a', GOLD: '#c79a34', SAND: '#8f8468', BLUED: '#33383f'};

// An outlined piece, lighter along its top edge and darker along the bottom.
export function part(pts, col = C.METAL, {w = 4.6, flat} = {}) {
  const p = Array.isArray(pts) ? path(pts) : pts;
  ink(p, w);
  fill(p, col);
  if (flat) return;
  g.save();
  g.clip(p);
  g.lineJoin = 'round';
  for (const [dy, lw, c] of [[-1.6, 4.4, 'rgba(0,0,0,.27)'], [1.2, 2.4, 'rgba(255,255,255,.16)']]) {
    g.save();
    g.translate(0, dy);
    g.lineWidth = lw;
    g.strokeStyle = c;
    g.stroke(p);
    g.restore();
  }
  g.restore();
}
export const box = (x0, y0, x1, y1, col, o) => part([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], col, o);
// A box with its corners cut by c.
export const slab = (x0, y0, x1, y1, col, c = 2, o) => part([[x0 + c, y0], [x1 - c, y0], [x1, y0 + c], [x1, y1 - c], [x1 - c, y1], [x0 + c, y1], [x0, y1 - c], [x0, y0 + c]], col, o);
export const tube = (x0, x1, y, r, col = C.METAL) => box(x0, y - r, x1, y + r, col);
export function disc(x, y, r, col = C.METAL, o) {
  const p = new Path2D();
  p.arc(x, y, r, 0, 7);
  part(p, col, o);
}
// Marks drawn on top of a part: seams, pins, slots.
export const mark = (pts, w = 1.5, col = 'rgba(15,14,14,.75)') => line(pts, w, col);
export const shine = (pts, w = 1.5) => line(pts, w, C.EDGE);
export const pin = (x, y, r = 1.2) => mark([[x, y], [x + 0.01, y]], r * 2);
export const slots = (x0, x1, y0, y1, n, w = 2, lean = 0) => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (n > 1 ? i / (n - 1) : 0); mark([[x, y0], [x + lean, y1]], w); } };
// Open wire or tube shapes, such as skeleton stocks and trigger guards.
export function wire(pts, w = 3, col = C.METAL) { line(pts, w + 4.4); line(pts, w, col); }
export const guard = (x0, x1, y, d = 9) => line([[x0, y], [x0 + 1, y + d, (x0 + x1) / 2, y + d], [x1, y + d, x1, y]], 2.4);
export const trigger = (x, y) => line([[x, y], [x + 2.5, y + 3, x + 0.5, y + 6]], 1.8);

export function rail(x0, x1, y, col = C.DARK) {
  box(x0, y - 2.6, x1, y, col, {w: 3.6, flat: true});
  for (let x = x0 + 2.5; x < x1 - 1; x += 4) line([[x, y - 2.8], [x, y - 1.4]], 1.3, C.EDGE);
}
export const railUnder = (x0, x1, y, col = C.DARK) => { box(x0, y, x1, y + 2.6, col, {w: 3.6, flat: true}); for (let x = x0 + 2.5; x < x1 - 1; x += 4) line([[x, y + 1.4], [x, y + 2.8]], 1.3, C.EDGE); };

// A magazine from x to x + w at its top, len long, its foot pushed dx forward. style: rib, plain, window.
export function mag(x, y, w, len, dx = 0, col = C.METAL, style = 'rib') {
  const a = Math.atan2(dx * 1.6, len), ex = x + w + dx, ey = y + len - w * Math.sin(a) * 0.5;
  const bx = ex - w * Math.cos(a), by = ey + w * Math.sin(a);
  part([[x, y], [x + w, y], [x + w + dx * 0.2, y + len * 0.55, ex, ey], [bx, by], [x + dx * 0.2, y + len * 0.6, x, y]], col);
  const mid = (t) => [[x + w * t, y + 7], [x + w * t + dx * 0.2, y + len * 0.56, bx + (ex - bx) * t - dx * 0.06, by + (ey - by) * t - 5]];
  if (style === 'rib') mark(mid(0.5), 1.5, C.EDGE);
  if (style === 'window') { mark(mid(0.32), 1.4); mark(mid(0.68), 1.4); }
  if (style !== 'bare') mark([[bx - dx * 0.05, by - 4.5], [ex - dx * 0.05, ey - 4.5]], 1.4);
}
export function drum(x, y, r, col = C.METAL) {
  disc(x, y, r, col);
  g.save();
  g.lineWidth = 1.5;
  g.strokeStyle = C.EDGE;
  for (const k of [0.68, 0.22]) { g.beginPath(); g.arc(x, y, r * k, 0, 7); g.stroke(); }
  g.restore();
}

// Grips. All start at 0,0.
export const gripAk = (col = C.BLACK, y = 6) => { part([[-9, y], [7, y], [1, y + 28], [-13, y + 26]], col); mark([[-6, y + 9], [-9, y + 22]], 1.4); };
export const gripAr = (col = C.BLACK, y = 6) => { part([[-8, y], [7, y], [5, y + 10, 1, y + 27], [-14, y + 25], [-10, y + 10, -11, y + 3]], col); slots(-6, -8, y + 9, y + 9, 1); mark([[-5, y + 9], [-9, y + 21]], 1.3); mark([[-1, y + 9], [-5, y + 22]], 1.3); };

// Buttstocks. x is where they join the receiver, y the bore line, end the butt plate.
export const stock = {
  ar(x, y, end, col = C.BLACK) { // collapsing carbine stock
    tube(end + 14, x, y, 3.4, C.METAL);
    part([[end, y - 5], [x - 18, y - 5], [x - 18, y + 5], [end + 20, y + 8], [end + 9, y + 25], [end, y + 25]], col);
    mark([[end + 6, y + 3], [x - 24, y + 3]]); mark([[end + 5, y + 4], [end + 5, y + 20]]);
  },
  a2(x, y, end, col = C.BLACK) { part([[x, y - 5], [end, y - 5], [end, y + 27], [end + 7, y + 27], [x, y + 7]], col); mark([[end + 4, y - 3], [end + 4, y + 24]]); },
  akFixed(x, y, end, col = C.BLACK) { part([[x, y - 4], [(x + end) / 2, y - 3], [end + 2, y + 2], [end, y + 31], [end + 6, y + 32], [(x + end) / 2, y + 17], [x, y + 13]], col); mark([[end + 6, y + 5], [end + 4, y + 29]]); },
  // grip and butt in one piece, with a hole for the thumb
  thumbhole(x, y, end, col = C.WOOD) { part([[x + 20, y + 12], [7, 6], [2, 32], [-11, 34], [-44, 26], [end + 8, y + 37], [end, y + 36], [end + 3, y + 4], [x, y - 2]], col); part([[-24, 11], [-14, 11], [-18, 22], [-34, 20]], 'rgba(20,18,18,.9)', {w: 2, flat: true}); mark([[end + 7, y + 7], [end + 5, y + 33]]); },
  skeleton(x, y, end, col = C.METAL) { wire([[x, y + 2], [end + 2, y + 4], [end, y + 32], [x, y + 10]], 4, col); wire([[end + 1, y + 3], [end - 1, y + 33]], 4, col); },
  under(x, y, end, col = C.METAL) { wire([[x + 8, y + 7], [end + 4, y + 9]], 4, col); part([[end, y + 2], [end + 6, y + 1], [end + 6, y + 30], [end, y + 32]], col); },
  // skeleton polymer stock on a folding hinge
  folder(x, y, end, col = C.BLACK) {
    box(x - 7, y - 4, x, y + 8, C.METAL);
    part([[x - 7, y - 4], [end, y - 4], [end, y + 27], [end + 7, y + 27], [end + 14, y + 12], [x - 7, y + 8]], col);
    mark([[end + 14, y + 4], [x - 14, y + 3]], 3); mark([[end + 4, y - 2], [end + 4, y + 24]]);
  },
  wireSide(x, y, end, col = C.METAL) { wire([[x, y], [end, y], [end, y + 24]], 3, col); wire([[x, y + 7], [end, y + 24]], 2.4, col); },
};
// A wooden or plastic stock in one piece with its own grip, for hunting rifles and shotguns. 0,0 is the wrist.
export function sporter(x, y, end, col = C.WOOD, {drop = 8, h = 32, comb = 0, pad = C.BLACK, tip = 15} = {}) {
  part([[x, y], [6, y], [-8, y + 2, -18, y + drop * 0.5], [-30, y + drop - comb, end + 30, y + drop - comb], [end, y + drop], [end - 2, y + drop + h], [end + 14, y + drop + h - 2], [-22, y + 27], [-6, y + 24, 8, y + 16], ...(x > 60 ? [[46, y + 15], [x - 4, y + tip]] : [[x, y + 15]])], col);
  part([[end - 4, y + drop], [end, y + drop], [end - 2, y + drop + h], [end - 6, y + drop + h]], pad, {flat: true});
}

// Muzzles. Each returns where the barrel ends.
export const muzzle = {
  cage(x, y) { tube(x, x + 11, y, 3.3, C.DARK); mark([[x + 3, y - 1], [x + 9, y - 1]], 1.3, C.EDGE); return x + 11; },
  ak74(x, y) { tube(x, x + 20, y, 4.4, C.DARK); mark([[x + 11, y - 2.6], [x + 11, y + 2.6]], 2.4, C.EDGE); mark([[x + 15.5, y - 2.6], [x + 15.5, y + 2.6]], 2.4, C.EDGE); return x + 20; },
  slant(x, y) { part([[x, y - 4], [x + 8, y - 4], [x + 13, y + 4.5], [x, y + 4.5]], C.DARK); return x + 12; },
  cone(x, y) { part([[x, y - 4.5], [x + 9, y - 4.5], [x + 16, y - 6], [x + 16, y + 6], [x + 9, y + 4.5], [x, y + 4.5]], C.DARK); return x + 16; },
  brake(x, y, r = 5, n = 3, l = 18) { tube(x, x + l, y, r, C.DARK); slots(x + 5, x + l - 4, y - r + 2, y + r - 2, n, 2); return x + l; },
  flash(x, y) { part([[x, y - 3], [x + 8, y - 4], [x + 22, y - 3.6], [x + 22, y + 3.6], [x + 8, y + 4], [x, y + 3]], C.DARK); mark([[x + 9, y], [x + 20, y]], 1.6, C.EDGE); return x + 22; },
  can(x, y, l = 48, r = 7, col = C.BLACK) { slab(x, y - r, x + l, y + r, col, 2); mark([[x + 6, y - r + 1], [x + 6, y + r - 1]]); mark([[x + l - 6, y - r + 1], [x + l - 6, y + r - 1]]); return x + l; },
  none(x) { return x; },
};
// Front sight posts and flip-up sights. y is the surface they stand on.
export const post = (x, y, h = 14, col = C.METAL) => part([[x - 5, y], [x - 1.8, y - h], [x + 1.8, y - h], [x + 5, y]], col);
export const flip = (x, y, h = 8) => part([[x - 3, y], [x - 2, y - h], [x + 2, y - h], [x + 3, y]], C.DARK, {flat: true});
// A telescopic sight with its rings. y is the surface it sits on.
export function scope(x0, x1, y, {r = 4.2, bell = 7, col = C.DARK, high = 9} = {}) {
  const c = y - high;
  for (const x of [x0 + (x1 - x0) * 0.3, x0 + (x1 - x0) * 0.68]) box(x - 3, c, x + 3, y, C.METAL, {flat: true});
  part([[x0, c - 5.6], [x0 + 11, c - 5.6], [x0 + 15, c - r], [x1 - 21, c - r], [x1 - 15, c - bell], [x1, c - bell], [x1, c + bell], [x1 - 15, c + bell], [x1 - 21, c + r], [x0 + 15, c + r], [x0 + 11, c + 5.6], [x0, c + 5.6]], col);
  const m = (x0 + x1) / 2 - 2;
  box(m - 4, c - r - 5, m + 4, c - r + 1, C.METAL, {flat: true});
  mark([[x1 - 3, c - bell + 2], [x1 - 3, c + bell - 2]], 2, '#7f97a0');
}
export function bipod(x, y, len = 46, lean = -14) { wire([[x, y], [x + lean, y + len]], 2.4); wire([[x + 2, y], [x + lean + 9, y + len - 1]], 2.4); wire([[x + lean - 3, y + len], [x + lean + 4, y + len]], 1.6); }

// Turn a list of parts into an entry for GUNS. paint(k) draws the gun; k.left tells which side is showing.
// loose draws the magazine where it sits in the gun, and at is its middle.
export function gun({paint, loose, at, magOver, ...rest}) {
  const draw = (pose) => {
    const {p, ang, sx = 1, left} = pose;
    g.save();
    g.translate(...p);
    g.scale(left ? -sx : sx, 1);
    g.rotate(ang);
    if (loose && !magOver && !pose.noMag) loose();
    paint(pose);
    if (loose && magOver && !pose.noMag) loose();
    g.restore();
  };
  const loosed = loose && ((p, ang = 0) => { g.save(); g.translate(...p); g.rotate(ang); g.translate(-at[0], -at[1]); loose(); g.restore(); });
  return {hands: 2, ...rest, draw, ...(loosed ? {mag: loosed} : {})};
}
