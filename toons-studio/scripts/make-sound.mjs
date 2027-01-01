// Mixes the cue list into public/<name>.wav. Run with "npm run sound".
import {mkdirSync, writeFileSync} from 'node:fs';
import {RATE, reseed, rand, filter} from '../src/lib/sfx.js';
import {cues, DUR, FOREST_AT} from '../src/shorts/001-ben-vs-santa/sound.js';

const N = DUR * RATE, SIZE = 2 ** Math.ceil(Math.log2(N + 3 * RATE));
const dry = [new Float32Array(N), new Float32Array(N)], sends = [new Float64Array(SIZE), new Float64Array(SIZE)], log = [];
cues((t, x, gain, pan = 0, echo = 0.1) => {
  const o = Math.round(t * RATE), a = (pan * 0.7 + 1) * Math.PI / 4, l = Math.cos(a) * Math.SQRT2 * gain, r = Math.sin(a) * Math.SQRT2 * gain, send = sends[t < FOREST_AT - 0.3 ? 0 : 1];
  log.push([t, gain]);
  for (let i = Math.max(0, -o); i < x.length && o + i < N; i++) { dry[0][o + i] += x[i] * l; dry[1][o + i] += x[i] * r; send[o + i] += x[i] * gain * echo; }
});

// Echo: each space is a burst of fading noise, with a few slaps off houses or trunks.
function fft(re, im, back) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const h = len >> 1, w = (back ? 2 : -2) * Math.PI / len, c = new Float64Array(h), s = new Float64Array(h);
    for (let k = 0; k < h; k++) { c[k] = Math.cos(w * k); s[k] = Math.sin(w * k); }
    for (let i = 0; i < n; i += len) for (let k = 0; k < h; k++) { const a = i + k, b = a + h, xr = re[b] * c[k] - im[b] * s[k], xi = re[b] * s[k] + im[b] * c[k]; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; }
  }
}
function space(len, bright, slaps) {
  let x = new Float32Array(Math.ceil(len * 5 * RATE));
  for (let i = 0; i < x.length; i++) { const t = i / RATE; x[i] = (rand() * 2 - 1) * Math.exp(-t / len) * Math.min(1, t / 0.02); }
  for (const [at, k] of slaps) for (let i = 0; i < 0.03 * RATE; i++) x[Math.round(at * RATE) + i] += (rand() * 2 - 1) * k * Math.exp(-i / RATE / 0.007);
  x = filter(filter(x, 'low', bright), 'high', 110);
  let e = 0; for (const v of x) e += v * v;
  return x.map((v) => v / Math.sqrt(e));
}
reseed(7);
for (const [send, len, bright, slaps] of [[sends[0], 0.42, 2200, [[0.13, 2], [0.24, 1.4], [0.41, 0.9]]], [sends[1], 0.3, 3000, [[0.05, 1.3], [0.085, 1.1], [0.15, 0.8]]]]) {
  // left goes through the real part and right through the imaginary part, so one pass does both
  const im = new Float64Array(SIZE), hr = new Float64Array(SIZE), hi = new Float64Array(SIZE);
  hr.set(space(len, bright, slaps)); hi.set(space(len, bright, slaps));
  fft(send, im); fft(hr, hi);
  for (let i = 0; i < SIZE; i++) { const a = send[i] * hr[i] - im[i] * hi[i]; im[i] = send[i] * hi[i] + im[i] * hr[i]; send[i] = a; }
  fft(send, im, true);
  for (let i = 0; i < N; i++) { dry[0][i] += send[i] / SIZE * 0.9; dry[1][i] += im[i] / SIZE * 0.9; }
}

// Limiter: looks 4 ms ahead, so loud bursts duck smoothly and never clip. Then the fade out.
const PUSH = 1.5, CEIL = 0.84, ahead = Math.round(0.004 * RATE);
const need = new Float32Array(N), out = Buffer.alloc(44 + N * 4);
for (let i = 0; i < N; i++) need[i] = Math.min(1, CEIL / (PUSH * Math.max(Math.abs(dry[0][i]), Math.abs(dry[1][i]), 1e-9)));
const floor = new Float32Array(N), q = [];
let head = 0;
for (let i = N - 1; i >= 0; i--) { while (q.length > head && need[q[q.length - 1]] >= need[i]) q.pop(); q.push(i); if (q[head] > i + ahead) head++; floor[i] = need[q[head]]; }
let g = 1, sum = 0, peak = 0, worst = 1;
const line = new Float32Array(ahead).fill(1);
let total = ahead;
out.write('RIFF', 0); out.writeUInt32LE(36 + N * 4, 4); out.write('WAVEfmt ', 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22);
out.writeUInt32LE(RATE, 24); out.writeUInt32LE(RATE * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  g = Math.min(floor[i], g + (1 - g) / (0.09 * RATE));
  total += g - line[i % ahead]; line[i % ahead] = g;
  const t = i / RATE, k = PUSH * total / ahead * Math.min(1, t / 0.3) * Math.min(1, Math.max(0, (DUR - 0.05 - t) / 1.6));
  worst = Math.min(worst, total / ahead);
  for (const c of [0, 1]) { const v = Math.max(-1, Math.min(1, dry[c][i] * k)); peak = Math.max(peak, Math.abs(v)); sum += v * v; out.writeInt16LE(Math.round(v * 32767), 44 + i * 4 + c * 2); }
}
mkdirSync(new URL('../public/', import.meta.url), {recursive: true});
writeFileSync(new URL('../public/ben-vs-santa.wav', import.meta.url), out);
console.log(`${log.length} sounds, peak ${peak.toFixed(2)}, average ${(10 * Math.log10(sum / N / 2)).toFixed(1)} dB, limiter at most ${(20 * Math.log10(worst)).toFixed(1)} dB`);
if (process.argv.includes('--list')) for (const [t, k] of log.sort((a, b) => a[0] - b[0])) console.log(t.toFixed(3), k.toFixed(3));
