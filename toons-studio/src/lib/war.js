// The dark, violent look: colour grading, smoke, fire, dust, gunfire and blood.
// Everything is a function of time, so any frame can be drawn on its own.
import {g, setCtx, fill, path} from './draw.js';
import {W, H, lerp, ease} from './fx.js';
import {proj, poly, rnd} from '../sets/village.js';

const TAU = Math.PI * 2;

// A soft round smudge with no outline.
function soft(x, y, r, rgb, a) {
  if (a <= 0 || r <= 0) return;
  const c = g.createRadialGradient(x, y, 0, x, y, r);
  c.addColorStop(0, `rgba(${rgb},${a})`);
  c.addColorStop(0.55, `rgba(${rgb},${a * 0.55})`);
  c.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = c;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}

/* ---- the picture as a whole ---- */
// Slightly cold, drained colour under a clear overcast sky. It must stay easy to see.
// Call it after the scene, before gunfire.
export function grade(dark = 1) {
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'saturation';
  g.globalAlpha = 0.26;
  g.fillStyle = '#808080';
  g.fillRect(0, 0, W, H);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'multiply';
  const c = g.createLinearGradient(0, 0, 0, H);
  const shade = (v) => Math.round(255 - (255 - v) * dark);
  c.addColorStop(0, `rgb(${shade(228)},${shade(231)},${shade(238)})`);
  c.addColorStop(0.5, `rgb(${shade(252)},${shade(249)},${shade(244)})`);
  c.addColorStop(1, `rgb(${shade(238)},${shade(234)},${shade(230)})`);
  g.fillStyle = c;
  g.fillRect(0, 0, W, H);
  g.restore();
}
// Dark corners, drifting ash, film grain. Call it last.
export function finish(t, fade = 0) {
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < 46; i++) {
    const z = 0.4 + rnd(i * 3.3) * 0.9, x = (rnd(i) * 1500 + t * (26 + 40 * z) + Math.sin(t * 1.3 + i) * 18) % 1360 - 40, y = (rnd(i * 7.1) * 800 + t * (22 + 34 * z)) % 780 - 30;
    g.fillStyle = i % 9 ? `rgba(190,188,184,${0.3 * z})` : 'rgba(255,130,50,.75)';
    g.beginPath();
    g.ellipse(x, y, 2.1 * z, 1.2 * z, t * 2 + i, 0, 7);
    g.fill();
  }
  const v = g.createRadialGradient(W / 2, H * 0.52, H * 0.42, W / 2, H * 0.52, W * 0.64);
  v.addColorStop(0, 'rgba(6,6,10,0)');
  v.addColorStop(1, 'rgba(6,6,10,.27)');
  g.fillStyle = v;
  g.fillRect(0, 0, W, H);
  const f = Math.round(t * 24);
  for (let i = 0; i < 420; i++) {
    g.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.1)';
    g.fillRect(rnd(i * 1.7 + f * 0.37) * W, rnd(i * 2.9 + f * 0.73) * H, 2, 2);
  }
  if (fade > 0) { g.fillStyle = `rgba(4,4,6,${fade})`; g.fillRect(0, 0, W, H); }
  g.restore();
}

/* ---- characters ---- */
let layer;
// Draw a character on their own sheet so shading and blood stay inside their outline.
// over() draws on the character only, in the same coordinates. after() draws on top, such as something he holds.
export function actor(draw, over, after) {
  const main = g, m = g.getTransform();
  if (!layer) { layer = document.createElement('canvas'); layer.width = W; layer.height = H; }
  const c = layer.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, W, H);
  c.setTransform(m);
  setCtx(c);
  draw();
  c.globalCompositeOperation = 'source-atop';
  const s = c.createLinearGradient(-80, -330, 90, -40);
  s.addColorStop(0, 'rgba(10,12,20,0)');
  s.addColorStop(0.5, 'rgba(10,12,20,.07)');
  s.addColorStop(1, 'rgba(10,12,20,.28)');
  c.fillStyle = s;
  c.fillRect(-600, -700, 1200, 800);
  if (over) over();
  c.globalCompositeOperation = 'source-over';
  if (after) after();
  setCtx(main);
  main.save();
  main.setTransform(1, 0, 0, 1, 0, 0);
  main.drawImage(layer, 0, 0);
  main.restore();
}
// Draw something faded by mist. a is how much.
export const HAZE_COL = '206,214,208';
export function hazed(draw, a) {
  const main = g, m = g.getTransform();
  if (!layer) { layer = document.createElement('canvas'); layer.width = W; layer.height = H; }
  const c = layer.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, W, H);
  c.setTransform(m);
  setCtx(c);
  draw();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = `rgba(${HAZE_COL},${a})`;
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'source-over';
  setCtx(main);
  main.save();
  main.setTransform(1, 0, 0, 1, 0, 0);
  main.drawImage(layer, 0, 0);
  main.restore();
}
// Blood soaking into cloth: an uneven dark patch with runs below it. k grows from 0 to 1.
export function soak(x, y, r, k, seed = 1) {
  if (k <= 0) return;
  for (const [col, s] of [['#4a0606', 1], ['#7c0b0b', 0.66]]) {
    const pts = [];
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, q = r * k * s * (0.72 + rnd(seed + i * 3.1) * 0.5); pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q * 1.1]); }
    fill(path(pts), col);
  }
  g.strokeStyle = '#5e0808';
  g.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const dx = (rnd(seed * 2 + i) - 0.5) * r * 1.3 * k;
    g.lineWidth = 3 + rnd(seed + i * 5) * 3;
    g.beginPath(); g.moveTo(x + dx, y); g.lineTo(x + dx + 1, y + r * k * (0.9 + rnd(seed * 3 + i) * 1.3)); g.stroke();
  }
}
// Fine spots of blood around a point.
export function flecks(x, y, spread, n, seed = 1) {
  g.fillStyle = '#7c0b0b';
  for (let i = 0; i < n; i++) {
    const a = rnd(seed + i * 1.9) * TAU, d = Math.sqrt(rnd(seed * 2 + i * 2.3)) * spread;
    g.beginPath();
    g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.2 + rnd(seed + i * 4.7) * 3.4, 1 + rnd(seed + i * 6.1) * 2.2, a, 0, 7);
    g.fill();
  }
}

/* ---- blood in the world ---- */
// Drops thrown from a wound. from is [x, y, z] in the village, dir is +1 or -1 along x.
function drops({from, dir = 1, n = 46, seed = 1, power = 1}) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const back = rnd(seed + i * 5.7) < 0.2 ? -0.45 : 1, v = power * (0.7 + rnd(seed + i * 1.3) * 3.6), up = power * (-0.4 + rnd(seed + i * 2.1) * 2.9);
    out.push({vx: dir * back * v, vy: up, vz: (rnd(seed + i * 3.7) - 0.5) * 1.5 * power, r: 0.006 + rnd(seed + i * 4.3) ** 2 * 0.015, land: (up + Math.sqrt(up * up + 19.6 * from[1])) / 9.8, from});
  }
  return out;
}
// Drops still in the air, and the red mist at the wound.
export function bloodSpray(t, shot) {
  if (t < 0 || t > 1.6) return;
  const [x, y, z] = shot.from, p = proj(shot.from);
  if (p && t < 0.4) for (let i = 0; i < 5; i++) soft(p.x + (shot.dir ?? 1) * (0.05 + t * (0.5 + i * 0.42)) * p.k, p.y + (i % 3 - 1) * t * 0.35 * p.k, (0.07 + t * 0.75) * p.k, '120,8,8', 0.62 * (1 - t / 0.4));
  g.lineCap = 'round';
  for (const d of drops(shot)) {
    if (t >= d.land) continue;
    const at = (s) => proj([x + d.vx * s, y + d.vy * s - 4.9 * s * s, z + d.vz * s]), a = at(t), b = at(Math.max(0, t - 0.028));
    if (!a || !b) continue;
    g.strokeStyle = '#8f0c0c';
    g.lineWidth = Math.max(1.2, d.r * 2 * a.k);
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
  }
}
const flat = (x, z, rx, rz, seed, wobble = 0.35, n = 20) => {
  const pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * TAU, q = 1 - wobble / 2 + rnd(seed + i * 2.7) * wobble; pts.push([x + Math.cos(a) * rx * q, 0.012, z + Math.sin(a) * rz * q]); }
  return pts;
};
// Things lying on the ground are drawn before anything standing on it.
const decal = (x, z, fn) => ({x, z, bias: 80, fn});
export const bloodDrops = (t, shot) => decal(shot.from[0], shot.from[2], () => drops(shot).forEach((d, i) => {
  if (t < d.land) return;
  const x = shot.from[0] + d.vx * d.land, z = shot.from[2] + d.vz * d.land;
  poly(flat(x, z, d.r * 2.6, d.r * 2, i, 0.5, 9), '#5c0707', 0);
}));
// A pool that spreads. k grows from 0 to 1.
export const bloodPool = (x, z, k, size = 0.8, seed = 11) => decal(x, z, () => {
  if (k <= 0) return;
  poly(flat(x, z, size * k, size * 0.55 * k, seed), '#3f0505', 0);
  poly(flat(x + 0.02, z - 0.01, size * 0.9 * k, size * 0.47 * k, seed), '#6b0909', 0);
  poly(flat(x - size * 0.3 * k, z - size * 0.13 * k, size * 0.24 * k, size * 0.05 * k, 5), '#a04a46', 0);
});
// A shell hole in the field.
export const crater = (x, z, r, seed) => decal(x, z, () => {
  poly(flat(x, z, r * 1.35, r * 1.15, seed, 0.6, 26), '#4d4a33', 0);
  poly(flat(x, z, r, r * 0.8, seed + 3, 0.3), '#2e2a22', 0);
  poly(flat(x, z + r * 0.12, r * 0.72, r * 0.5, seed + 5, 0.3), '#1b1815', 0);
});

/* ---- fire and smoke ---- */
export const smoke = (x, y, z, t, {size = 1, seed = 0, dark = 0.5, bias = -0.5} = {}) => ({x, z, bias, fn: () => {
  for (let i = 15; i >= 0; i--) {
    const a = (i / 16 + t * 0.055 + seed) % 1, p = proj([x + (a * a * 7 + Math.sin(a * 9 + seed * 7 + t * 0.5) * 0.35) * size, y + a * 13 * size, z]);
    if (p) soft(p.x, p.y, (0.45 + a * 2.7) * size * p.k, '34,33,36', dark * Math.min(1, a * 9) * (1 - a));
  }
}});
export const fire = (x, y, z, t, size = 1, bias = -0.6) => ({x, z, bias, fn: () => {
  const p = proj([x, y, z]);
  if (!p) return;
  const s = size * p.k;
  for (const [col, k] of [['#b5330c', 1], ['#ef7a17', 0.7], ['#ffd061', 0.38]]) for (let i = -2; i <= 2; i++) {
    const h = s * k * (0.75 + 0.35 * Math.sin(t * (9 + i) + i * 2.4) + 0.2 * Math.sin(t * 17 + i)) * (1 - Math.abs(i) * 0.2), w = s * 0.2 * k, cx = p.x + i * s * 0.2, sway = Math.sin(t * 6 + i) * w * 0.7;
    fill(path([[cx - w, p.y], [cx - w * 1.2, p.y - h * 0.45, cx + sway, p.y - h], [cx + w * 1.2, p.y - h * 0.45, cx + w, p.y]]), col);
  }
}});
// Firelight, drawn over the graded picture so it glows.
export function glow(x, y, z, t, size = 1, a = 0.5) {
  const p = proj([x, y, z]);
  if (!p) return;
  g.save();
  g.globalCompositeOperation = 'screen';
  soft(p.x, p.y, size * p.k * (1 + 0.06 * Math.sin(t * 13)), '255,110,30', a * (0.9 + 0.1 * Math.sin(t * 19)));
  g.restore();
}

/* ---- gunfire ---- */
// Dirt thrown up by a bullet. p runs from 0 to 1.
export function dust(x, y, p, s = 1, seed = 1) {
  if (p <= 0 || p >= 1) return;
  const o = ease(p);
  for (let i = 0; i < 6; i++) soft(x + (i - 2.5) * 11 * o * s, y - (14 + (i * 37 % 40)) * o * s, (12 + 34 * o) * s, i % 2 ? '96,86,72' : '66,59,50', 0.7 * (1 - p));
  g.fillStyle = '#2b2620';
  for (let i = 0; i < 9; i++) {
    const vx = (rnd(seed + i * 1.7) - 0.5) * 190, vy = 90 + rnd(seed + i * 2.9) * 190, r = (1.4 + rnd(seed + i) * 2.6) * s;
    g.fillRect(x + vx * p * s, y - (vy * p - 260 * p * p) * s, r, r);
  }
}
// A bullet streak.
export function streak(a, b, p) {
  if (p <= 0 || p >= 1) return;
  const s = Math.max(0, p - 0.3), u = [lerp(a[0], b[0], s), lerp(a[1], b[1], s)], v = [lerp(a[0], b[0], p), lerp(a[1], b[1], p)];
  g.save();
  g.globalCompositeOperation = 'screen';
  g.lineCap = 'round';
  for (const [w, c] of [[9, 'rgba(255,120,30,.3)'], [4, 'rgba(255,190,90,.8)'], [1.6, '#fff6dc']]) {
    g.lineWidth = w; g.strokeStyle = c;
    g.beginPath(); g.moveTo(...u); g.lineTo(...v); g.stroke();
  }
  g.restore();
}
// Muzzle flash. It lights up the air around it for a moment.
export function muzzle(x, y, k, s = 1, seed = 1) {
  if (k <= 0.25) return;
  g.save();
  g.globalCompositeOperation = 'screen';
  soft(x, y, 270 * s * k, '255,150,60', 0.42 * k);
  soft(x + 16 * s, y, 58 * s * k, '255,225,160', 1);
  for (let i = 0; i < 7; i++) {
    const a = (rnd(seed + i * 1.7) - 0.5) * (i < 4 ? 0.7 : 2.6), d = (i < 4 ? 62 + rnd(seed + i) * 50 : 24 + rnd(seed + i) * 20) * s * k, n = a + Math.PI / 2, w = 6.5 * s * k;
    fill(path([[x + Math.cos(n) * w, y + Math.sin(n) * w], [x + Math.cos(a) * d, y + Math.sin(a) * d], [x - Math.cos(n) * w, y - Math.sin(n) * w]]), i % 2 ? '#ffb347' : '#fff0c2');
  }
  g.restore();
}
