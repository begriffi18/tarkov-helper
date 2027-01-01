// The path from the village into the forest, and a clearing deep in the trees for gunfights.
import {g} from '../lib/draw.js';
import {clamp, lerp} from '../lib/fx.js';
import {cyclesPerSecond, stride} from '../characters/skeleton.js';
import {UNIT, OBJ, pine, tuft, rnd, poly, proj, fogOf, tint} from './village.js';

// The village path, then the gap in the trees.
const ROUTE = [[-6, 5.9], [-3, 8.1], [-0.2, 10.4], [1.5, 13.6], [2, 18], [2.2, 24], [2.3, 30], [1.9, 36], [0.6, 42], [-2.5, 47], [-7, 51], [-13, 54]];

// Evenly spaced points along a smooth curve through the route.
export const PATH = (() => {
  const pts = [], n = ROUTE.length, at = (i) => ROUTE[clamp(i, 0, n - 1)];
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < 40; k++) {
    const t = k / 40, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    pts.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
  }
  let far = 0;
  return pts.map((p, i) => {
    if (i) far += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
    return [far, ...p];
  });
})();
export function place(s) {
  let i = PATH.findIndex((p) => p[0] > s);
  if (i < 1) i = i === 0 ? 1 : PATH.length - 1;
  const a = PATH[i - 1], b = PATH[i], t = (s - a[0]) / (b[0] - a[0]);
  return [lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

// Distance along the path and step position over time, added up so the feet match the ground
// while he changes speed. running(t) is 0 for a walk and 1 for a run. Returns t => [distance, step].
export function makeTrack(running, seconds, from = 0) {
  const T = [[from, 0]];
  for (let i = 1; i <= seconds * 240; i++) {
    const k = running((i - 0.5) / 240), step = lerp(cyclesPerSecond('walk'), cyclesPerSecond('run'), k) / 240;
    const [s, u] = T[i - 1];
    T.push([s + step * lerp(stride('walk'), stride('run'), k) * UNIT, u + step]);
  }
  return (t) => T[clamp(Math.round(t * 240), 0, T.length - 1)];
}

// Extra trees along the path. They are not in OBJ, so the village itself stays as it is.
export const TREES = (() => {
  const from = OBJ.length;
  for (let i = 0; i < 110; i++) {
    const x = -16 + rnd(i * 5.3 + 2) * 32, z = 37 + rnd(i * 3.7 + 1) * 26;
    if (PATH.every((p) => Math.hypot(p[1] - x, p[2] - z) > 2)) pine(x, z, 5 + rnd(i * 2.9) * 5, i + 900);
  }
  return OBJ.splice(from);
})();

// The far fence crosses the path, so leave a gap to run through.
export const notInGap = (o) => !(o.x > 0.8 && o.x < 3.7 && o.z > 20.8 && o.z < 22.2);

// A big trunk that goes up out of the picture. over(p, u) can add damage: p is its foot, u is pixels per unit.
export const trunk = (x, z, r, seed, over) => ({x, z, bias: 0, fn: () => {
  const p = proj([x, 0, z]);
  if (!p || p.x < -r * 3 * p.k || p.x > 1280 + r * 3 * p.k) return;
  const w = r * p.k, top = p.y - 13 * p.k, f = fogOf(p.d), lean = (rnd(seed) - 0.5) * w * 1.6;
  g.beginPath();
  g.moveTo(p.x - w * 1.7, p.y + w * 0.12);
  g.quadraticCurveTo(p.x - w * 1.05, p.y - w * 0.6, p.x - w, p.y - w * 2.4);
  g.lineTo(p.x - w * 0.6 + lean, top);
  g.lineTo(p.x + w * 0.6 + lean, top);
  g.lineTo(p.x + w, p.y - w * 2.4);
  g.quadraticCurveTo(p.x + w * 1.05, p.y - w * 0.6, p.x + w * 1.8, p.y + w * 0.1);
  g.quadraticCurveTo(p.x, p.y + w * 0.4, p.x - w * 1.7, p.y + w * 0.12);
  g.closePath();
  g.fillStyle = tint(['#5a4a3c', '#4f443a', '#61503f'][seed % 3], f);
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = 'rgba(16,14,20,.26)';
  g.fillRect(p.x + w * 0.25, top, w * 3, p.y - top + w);
  g.strokeStyle = tint('#2f261f', f);
  g.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const bx = p.x + (rnd(seed + i * 3.1) - 0.5) * 1.9 * w, by = p.y - rnd(seed + i * 1.7) * 5 * p.k, l = (0.2 + rnd(seed + i * 2.3) * 0.5) * p.k;
    g.lineWidth = Math.max(0.8, (0.012 + rnd(i) * 0.02) * p.k);
    g.beginPath();
    g.moveTo(bx, by);
    g.quadraticCurveTo(bx + w * 0.16, by - l * 0.5, bx + w * 0.02, by - l);
    g.stroke();
  }
  if (over) over(p, p.k);
  g.restore();
  g.lineWidth = clamp(p.k * 0.018, 0.6, 5);
  g.lineJoin = 'round';
  g.strokeStyle = tint('#1c1a1a', f);
  g.stroke();
}});

// A fallen trunk lying away from the camera, with its sawn end toward us.
export const fallenLog = (x, z, r, len) => ({x, z, bias: 0.1, fn: () => {
  const discs = [];
  for (let i = 14; i >= 0; i--) { const p = proj([x + i / 14 * len * 0.22, r, z + i / 14 * len]); if (p) discs.push([p.x, p.y, r * p.k, p.d]); }
  if (!discs.length) return;
  const dot = ([px, py, s], add, col) => { g.beginPath(); g.arc(px, py, s + add, 0, 7); g.fillStyle = col; g.fill(); };
  for (const d of discs) dot(d, 4, '#1c1a1a');
  for (const d of discs) dot(d, 0, tint('#57483a', fogOf(d[3])));
  const [px, py, s] = discs[discs.length - 1];
  dot([px, py, s * 0.86], 0, '#a5815a');
  g.strokeStyle = '#6d5137';
  g.lineWidth = 2.4;
  for (const k of [0.66, 0.46, 0.26, 0.1]) { g.beginPath(); g.ellipse(px + s * 0.05, py + s * 0.04, s * k, s * k * 0.94, 0.3, 0, 7); g.stroke(); }
  g.strokeStyle = '#4d6033';
  g.lineWidth = s * 0.16;
  g.lineCap = 'round';
  g.beginPath(); g.arc(px, py, s * 0.94, 3.6, 5.4); g.stroke();
}});

// The clearing. AX, AZ is its middle. Nothing from the village grows inside it.
export const AX = 34, AZ = 44;
export const outsideArena = (o) => !(o.x > AX - 30 && o.x < AX + 16 && o.z > AZ - 14 && o.z < AZ + 2.4);
// Needles and moss over the field's own colours, and dark undergrowth closing off the back.
const FLOOR = [{x: AX, z: AZ, bias: 300, fn: () => {
  for (let i = 0; i < 16; i++) { const z = AZ - 14 + i * 3; poly([[AX - 60, 0.005, z], [AX + 50, 0.005, z], [AX + 50, 0.005, z + 3.1], [AX - 60, 0.005, z + 3.1]], '#5d6239'); }
  for (let i = 0; i < 90; i++) {
    const x = AX - 32 + rnd(i * 4.7) * 52, z = AZ - 5 + rnd(i * 2.3) * 22, r = 0.35 + rnd(i * 1.9) * 1.1, pts = [];
    for (let k = 0; k < 11; k++) { const a = k / 11 * 6.283, q = r * (0.7 + rnd(i + k * 7.3) * 0.5); pts.push([x + Math.cos(a) * q, 0.008, z + Math.sin(a) * q * 0.6]); }
    poly(pts, ['#6b6540', '#565c36', '#665b3c', '#616a3c'][i % 4]);
  }
}}, {x: AX, z: AZ + 26, bias: 40, fn: () => {
  const pts = [[AX - 60, 0, AZ + 26]];
  for (let i = 0; i <= 80; i++) pts.push([AX - 60 + i * 1.4, 2.6 + rnd(i * 3.3) * 1.3, AZ + 26]);
  poly([...pts, [AX + 52, 0, AZ + 26]], '#33453a', 0, 0.3);
}}];
export const ARENA = (() => {
  const from = OBJ.length, PLANT = (...a) => OBJ.push(trunk(...a));
  for (let i = 0; i < 95; i++) pine(AX - 34 + rnd(i * 5.1 + 4) * 56, AZ + 6 + rnd(i * 2.7 + 8) * 24, 6 + rnd(i * 3.3) * 6, i + 1400);
  for (let i = 0; i < 46; i++) pine(AX - 36 + i * 1.35 + rnd(i * 7.7) * 0.8, AZ + 20 + rnd(i * 3.9) * 4, 11 + rnd(i * 2.6) * 5, i + 1600);
  FLOOR.forEach((o) => OBJ.push(o));
  for (let i = 0; i < 24; i++) PLANT(AX - 28 + i * 1.9 + rnd(i * 4.4) * 1.1, AZ + 2.7 + rnd(i * 6.1) * 4.5, 0.2 + rnd(i * 2.2) * 0.18, i + 5);
  for (const [x, z, r] of [[-22.5, -2.7, 0.2], [-15.5, -2.5, 0.24], [-10.6, -2.8, 0.17]]) PLANT(AX + x, AZ + z, r, Math.round(r * 100));
  for (let i = 0; i < 520; i++) tuft(AX - 30 + rnd(i * 1.7 + 3) * 48, AZ - 3.6 + rnd(i * 2.9 + 6) * 13, 0.12 + rnd(i * 4.1) * (rnd(i * 2.9 + 6) > 0.42 ? 0.5 : 0.12), i * 23 + 3 + i % 11 * 4);
  return OBJ.splice(from);
})();
