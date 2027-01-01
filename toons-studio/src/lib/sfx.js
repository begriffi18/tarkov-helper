// Sound effects made in code, the same way the pictures are. Every function returns mono samples at RATE.
export const RATE = 48000;
const TAU = Math.PI * 2;
let seed = 1;
export const reseed = (s) => { seed = s >>> 0 || 1; };
export const rand = () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const between = (a, b) => a + rand() * (b - a);
const buf = (s) => new Float32Array(Math.ceil(s * RATE));
// fn gets the time in seconds
const make = (s, fn) => { const b = buf(s); for (let i = 0; i < b.length; i++) b[i] = fn(i / RATE); return b; };
const hiss = (s, env = () => 1) => make(s, (t) => (rand() * 2 - 1) * env(t));
const decay = (len, attack = 0.0005) => (t) => Math.min(1, t / attack) * Math.exp(-t / len);
const hump = (s, p = 1) => (t) => Math.sin(Math.PI * Math.min(1, t / s)) ** p;

// Two-pole filter. f may be a number or a function of time.
export function filter(x, type, f, q = 0.7) {
  const y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0, b0, b1, b2, a1, a2;
  for (let i = 0; i < x.length; i++) {
    if (i === 0 || (typeof f === 'function' && i % 32 === 0)) {
      const w = TAU * Math.min(21000, typeof f === 'function' ? f(i / RATE) : f) / RATE, c = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al;
      [b0, b1, b2] = type === 'low' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : type === 'high' ? [(1 + c) / 2, -1 - c, (1 + c) / 2] : [al, 0, -al];
      b0 /= a0; b1 /= a0; b2 /= a0; a1 = -2 * c / a0; a2 = (1 - al) / a0;
    }
    const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
const low = (x, f, q) => filter(x, 'low', f, q), high = (x, f, q) => filter(x, 'high', f, q), band = (x, f, q) => filter(x, 'band', f, q);
// Layers sounds: [samples, gain, start]
export function layer(...parts) {
  const out = new Float32Array(Math.max(...parts.map(([x, , at = 0]) => Math.ceil(at * RATE) + x.length)));
  for (const [x, k, at = 0] of parts) { const o = Math.round(at * RATE); for (let i = 0; i < x.length; i++) out[o + i] += x[i] * k; }
  return out;
}
const drive = (x, k) => x.map((v) => Math.tanh(v * k));
// Every one-shot peaks at 1, so the cue list alone sets the loudness.
const level = (x) => { let m = 1e-9; for (const v of x) m = Math.max(m, Math.abs(v)); return x.map((v) => v / m); };
const thump = (from, to, len, s = len * 6) => { let p = 0; return make(s, (t) => { p += TAU * (to + (from - to) * Math.exp(-t / (len * 0.35))) / RATE; return Math.sin(p) * Math.min(1, t / 0.0015) * Math.exp(-t / len); }); };
// Struck things ring at a few unrelated pitches.
const ring = (freqs, len, s = len * 7) => { const ph = freqs.map(() => rand() * TAU); return make(s, (t) => freqs.reduce((a, f, i) => a + Math.sin(TAU * f * t + ph[i]) * Math.exp(-t / (len / (1 + i * 0.35))) / (1 + i * 0.4), 0) * Math.min(1, t / 0.0004)); };
// Many tiny clicks: dirt, leaves, splinters, embers.
function grains(s, n, lo, hi, env = () => 1) {
  const out = buf(s + 0.02);
  for (let k = 0; k < n; k++) {
    const at = rand() * s, a = env(at) * between(0.2, 1), f = between(lo, hi), len = between(0.0006, 0.004), o = Math.floor(at * RATE);
    for (let i = 0; i < len * 6 * RATE && o + i < out.length; i++) out[o + i] += a * Math.sin(TAU * f * i / RATE) * Math.exp(-i / RATE / len);
  }
  return out;
}

/* ---- guns ---- */
export const shot = () => {
  const v = between(0.94, 1.06);
  return level(layer(
    [high(hiss(0.02, decay(0.0022, 0.0001)), 1800), 1.1],
    [drive(low(hiss(0.4, decay(0.045)), (t) => 500 + 7500 * v * Math.exp(-t / 0.03)), 3.2), 0.85],
    [drive(thump(190 * v, 48, 0.075), 2), 0.95],
    [band(hiss(0.5, decay(0.13)), 420 * v, 0.6), 0.6],
    [ring([2350 * v, 3620, 5180], 0.012), 0.07, 0.035]));
};
// Someone else's rifle, far off: no crack, mostly the boom.
export const farShot = () => level(layer([low(hiss(0.7, decay(0.1, 0.004)), (t) => 320 + 1500 * Math.exp(-t / 0.05)), 1.4], [thump(120, 50, 0.1), 0.6]));
// A round going past: the snap, then the air closing behind it.
export const flyby = () => level(layer([high(hiss(0.012, decay(0.0016, 0.0001)), 2500), 1], [band(hiss(0.26, decay(0.06, 0.004)), (t) => 900 + 4200 * Math.exp(-t / 0.07), 2.2), 1.3]));
export const metal = (pitch = 1, len = 0.016) => level(layer([ring([1480 * pitch, 2310 * pitch, 3890 * pitch, 5570 * pitch], len), 0.5], [band(hiss(0.05, decay(0.004)), 3000 * pitch, 0.8), 1.1], [thump(330, 190, 0.012), 0.35]));
export const boltBack = () => level(layer([band(hiss(0.13, hump(0.13)), (t) => 1500 + 9000 * t, 1.2), 0.5], [metal(0.9), 0.9, 0.1]));
export const boltSlam = () => level(layer([metal(0.72, 0.022), 1], [metal(1.1), 0.5, 0.022], [thump(210, 120, 0.02), 0.6]));
export const rattle = (n = 4, s = 0.22) => level(layer(...Array.from({length: n}, () => [metal(between(0.75, 1.5), 0.009), between(0.2, 0.7), rand() * s]), [cloth(s), 0.35]));
export const casing = () => level(ring([between(3900, 4700), 6900, 9300], 0.02));

/* ---- hits ---- */
export const dirtHit = () => level(layer([thump(150, 60, 0.04), 0.9], [low(hiss(0.3, decay(0.05)), 1500), 1.1], [grains(0.5, 90, 900, 4500, (t) => Math.exp(-t / 0.14)), 0.3, 0.03]));
export const woodHit = () => { const v = between(0.85, 1.2); return level(layer([high(hiss(0.02, decay(0.002)), 1500), 0.7], [ring([310 * v, 540 * v, 890 * v, 1420 * v], 0.03), 0.6], [band(hiss(0.2, decay(0.03)), 1100, 0.7), 0.9], [grains(0.45, 50, 1400, 5200, (t) => Math.exp(-t / 0.12)), 0.35, 0.03])); };
export const fleshHit = () => level(layer([thump(170, 62, 0.045), 1], [low(hiss(0.16, decay(0.026)), 950), 1.5], [band(hiss(0.24, (t) => decay(0.055, 0.008)(t) * (0.55 + 0.45 * Math.sin(TAU * 42 * t))), (t) => 1500 - 3200 * t, 2), 0.8, 0.012]));
export const bodyFall = (weight = 1) => level(layer([thump(105, 42, 0.075 * weight), 1], [low(hiss(0.35, decay(0.06, 0.003)), 480), 1.6], [cloth(0.3), 0.3], [thump(85, 45, 0.05), 0.5, 0.11], [grains(0.35, 40, 700, 2600, (t) => Math.exp(-t / 0.12)), 0.12]));
export const boxDrop = () => level(layer([ring([142, 238, 391], 0.035), 0.9], [low(hiss(0.15, decay(0.02)), 1300), 0.9], [band(hiss(0.2, decay(0.05)), 2600, 0.8), 0.14]));
export const splinters = () => level(grains(0.5, 70, 1200, 5000, (t) => Math.exp(-t / 0.15)));

/* ---- moving about ---- */
export function cloth(s = 0.3) { const f = between(4, 9), p = rand() * 9; return level(band(hiss(s, (t) => hump(s)(t) * (0.45 + 0.55 * Math.abs(Math.sin(TAU * f * t + p)))), between(1500, 2600), 0.7)); }
// Heel, then toe, in grass or needles.
export const step = (heavy = 0) => {
  const gap = heavy ? 0.035 : between(0.06, 0.085);
  return level(layer([thump(heavy ? 125 : 95, 55, 0.022 + 0.014 * heavy), 0.55 + heavy * 0.45], [band(hiss(0.09, decay(0.018, 0.003)), between(480, 800), 0.7), 1],
    [band(hiss(0.13, hump(0.13, 2)), between(1300, 2200), 0.7), 0.42, gap], [grains(0.16, 26, 1500, 5200, hump(0.16)), 0.2, 0.02]));
};
export const scrape = (s = 0.6) => level(layer([band(hiss(s, (t) => Math.min(1, t / 0.04) * (1 - t / s) ** 1.3 * (0.75 + 0.25 * Math.sin(TAU * 23 * t))), (t) => 1300 - 700 * t / s, 0.6), 1], [grains(s, 140 * s, 900, 3800, (t) => 1 - t / s), 0.3], [low(hiss(s, hump(s)), 220), 1]));
export const whoosh = (s = 0.35, from = 350, to = 1500) => level(band(hiss(s, hump(s, 2)), (t) => from + (to - from) * Math.sin(Math.PI * t / s), 1.3));
export const rip = (s = 0.16) => level(layer([high(hiss(s, (t) => hump(s, 0.6)(t) * (rand() < 0.5 ? 1 : 0.15)), 1200), 1], [cloth(s + 0.1), 0.4]));
export const rummage = (s = 0.5) => level(layer([cloth(s), 0.3], ...Array.from({length: 5}, () => [ring([between(190, 300), between(420, 700), between(900, 1300)], 0.014), between(0.3, 0.9), rand() * s]), ...Array.from({length: 3}, () => [metal(between(0.8, 1.8), 0.02), between(0.12, 0.4), rand() * s])));
export const breath = (s = 0.35, out = true) => { const env = hump(s, 1.3), x = hiss(s, (t) => env(t) * (0.8 + 0.2 * Math.sin(TAU * 31 * t))); return level(layer([band(x, out ? 620 : 980, 2.2), 1], [band(x, out ? 1350 : 2100, 3), 0.55], [band(x, 2900, 2), 0.15])); };
export const wet = (s = 0.3) => level(band(hiss(s, (t) => hump(s)(t) * Math.max(0, Math.sin(TAU * 17 * t + 5 * Math.sin(t * 31))) ** 2), (t) => 650 + 500 * Math.sin(t * 40), 3));
export const drip = () => { let p = 0; return level(make(0.06, (t) => { p += TAU * (900 + 9000 * t) / RATE; return Math.sin(p) * decay(0.009)(t); })); };
export const boom = () => level(layer([low(hiss(3.2, (t) => Math.min(1, t / 0.05) * Math.exp(-t / 0.75)), 130), 1], [thump(62, 30, 0.45, 2.4), 0.25]));

/* ---- beds that run under a whole scene ---- */
export const wind = (s, pitch = 420, gust = 0.6) => { const a = rand() * 9, b = rand() * 9, lfo = (t) => 0.5 + 0.28 * Math.sin(t * 0.9 + a) + 0.22 * Math.sin(t * 2.17 + b); return level(layer([band(hiss(s, (t) => 1 - gust + gust * lfo(t)), (t) => pitch * (0.7 + 0.7 * lfo(t)), 0.8), 1], [low(hiss(s), 160), 0.7])); };
export const fire = (s) => level(layer([low(hiss(s, (t) => 0.7 + 0.3 * Math.sin(t * 7 + 2 * Math.sin(t * 3.1))), 300), 0.9], [grains(s, s * 16, 700, 4200, () => rand() ** 3), 0.9], [band(hiss(s), 900, 0.5), 0.07]));
// Loudness shape over time: [[seconds, gain], ...]
export const shape = (x, keys) => { let k = 0; return x.map((v, i) => { const t = i / RATE; while (k < keys.length - 2 && t > keys[k + 1][0]) k++; const [a, b] = [keys[k], keys[k + 1]], p = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))); return v * (a[1] + (b[1] - a[1]) * p); }); };
