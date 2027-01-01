// Ordinary scavs. They share Ben's body and movement but have their own clothes and heads.
import {g, add, sub, norm, perp, path, fill, shape, union, line} from '../lib/draw.js';
import {drawBen, BENPAL, pal} from './ben.js';
import {soak, flecks} from '../lib/war.js';

const SKIN = '#dcae8c', SKIND = '#b98767';

function face(f, {stubble = true} = {}) {
  const shapeOf = path([[-26, -20], [-30, -46, 4, -47], [31, -47, 32, -18], [34, -4], [35, 8, 33, 16], [31, 30, 20, 38], [12, 44, 2, 41], [-13, 36, -20, 20], [-28, 6]]);
  shape(shapeOf, SKIN);
  g.save();
  g.clip(shapeOf);
  fill(path([[-34, -48], [-13, -30], [-15, 0, -14, 8], [-10, 28, 8, 44], [-34, 46]]), SKIND);
  fill(path([[-34, -50], [6, -58, 38, -46], [30, -34, 6, -36], [-10, -34, -14, -8], [-34, 0]]), 'rgba(50,36,28,.55)');
  if (stubble) fill(path([[-22, 8], [-4, 12, 8, 14], [20, 10, 36, 16], [32, 46], [-10, 46]]), 'rgba(52,38,30,.42)');
  fill(path([[-7, -1], [4, 8, 13, 0], [4, 3, -7, -1]]), 'rgba(60,30,40,.4)');
  g.restore();
  shape(path([[-13, -7], [-24, -14, -25, 0], [-25, 14, -12, 13]]), SKIN);
  eyes(f);
  line([[18, -8], [25, 2, 30, 11], [19, 14]], 2.4);
  if (f.dead) { shape(path([[9, 24], [18, 20, 27, 24], [23, 34, 12, 33]]), '#3d1414'); }
  else if (f.wide) { shape(path([[8, 21], [18, 17, 28, 21], [25, 37, 14, 36]]), '#4b1716'); fill(path([[11, 22], [18, 20, 26, 22], [24, 25], [13, 25]]), '#c9bfa6'); }
  else { shape(path([[8, 21], [18, 18, 28, 20], [27, 27], [18, 29, 9, 28]]), '#c9bfa6'); line([[9, 24.5], [18, 22, 28, 24]], 1.6); }
}
function eyes(f) {
  for (const [x, w] of [[3, 7.6], [22, 6]]) {
    const o = f.wide ? 4 : 0;
    shape(path([[x - w, -5], [x, -9 - o, x + w, -6], [x, 1 + o * 0.5, x - w, -5]]), f.dead ? '#b9b0a4' : '#d8d2c6');
    if (f.dead) fill(path([[x - 1, -8], [x + 2.6, -7, x, -4], [x - 3, -5, x - 1, -8]]), '#6b6f70');
    else fill(path([[x + 1, -7], [x + 4.4, -5, x + 1, -1], [x - 2.4, -5, x + 1, -7]]), '#1f1c1a');
    line([[x - w - 1, -5], [x, -10 - o, x + w + 1, -6.5]], 3);
  }
  const u = f.wide ? 5 : 0;
  line([[-3, -18 - u], [4, -17 - u, 11, -12 - u]], 5, '#33241b');
  line([[18, -12 - u], [23, -16 - u, 29, -18 - u]], 4.4, '#33241b');
}

// Hats are separate so they can be shot off. Drawn in head coordinates.
const HATS = {
  beanie() {
    union([[path([[-31, -16], [-38, -44, -18, -58], [4, -70, 26, -56], [40, -44, 35, -18], [2, -30, -31, -16]]), '#3e4538', '#2c3228']]);
    shape(path([[-34, -12], [-36, -26, -28, -28], [2, -42, 34, -30], [40, -24, 37, -14], [2, -28, -34, -12]]), '#4d5545');
    for (const x of [-22, -10, 3, 16, 28]) line([[x, -34 - (x > -15 && x < 20 ? 2 : 0)], [x + 1, -24]], 1.6, '#2c3228');
  },
  ushanka() {
    shape(path([[-30, -20], [-34, -56, 2, -60], [36, -58, 36, -24]]), '#4a3d30');
    union([[path([[-36, -22], [-42, -50, -20, -48], [4, -56, 30, -46], [44, -44, 40, -20], [4, -30, -14, -22], [-6, 6, -12, 26], [-22, 32, -31, 22], [-34, 4, -36, -22]]), '#7b6a53', '#5a4c3a']]);
    for (const [x, y] of [[-28, -10], [-22, 4], [-24, 16], [-14, -38], [2, -42], [18, -38], [30, -32]]) line([[x, y], [x + 4, y + 6]], 2, '#4a3d30');
  },
};
export const scavHat = (kind) => HATS[SCAVS[kind].hat]?.();

function mask(f) {
  shape(path([[-28, -14], [-34, -48, 4, -50], [37, -50, 36, -16], [38, 4, 34, 24], [26, 45, 6, 45], [-20, 40, -26, 12]]), '#303236');
  line([[-20, -30], [-10, -44, 8, -45]], 2.4, '#4a4d52');
  for (const y of [20, 29, 38]) line([[-16, y], [2, y + 5, 12, y + 3]], 1.8, '#1f2023');
  shape(path([[-7, -13], [12, -24, 32, -14], [34, -4], [14, 5, -7, -1]]), SKIN);
  eyes(f);
  line([[20, 1], [27, 5, 30, 11]], 2.2, '#17181a');
  shape(path([[9, 22], [18, 18, 28, 21], [26, f.wide || f.dead ? 35 : 28, 12, f.wide || f.dead ? 34 : 28]]), f.wide || f.dead ? '#4b1716' : '#c9bfa6');
}

// Pouches across the chest.
function chestRig(col, dark) {
  return (q) => {
    const d = norm(sub(q.hip, q.neck)), n = perp(d), L = Math.hypot(...sub(q.hip, q.neck)), P = (t, x) => add(add(q.neck, d, t * L), n, -x);
    line([P(0.02, -26), P(0.46, -10)], 13); line([P(0.02, -26), P(0.46, -10)], 8, dark);
    line([P(0.02, 20), P(0.46, 26)], 13); line([P(0.02, 20), P(0.46, 26)], 8, dark);
    for (const x of [-32, -8, 16]) {
      shape(path([P(0.42, x), P(0.42, x + 22), P(0.74, x + 22), P(0.74, x)]), col);
      shape(path([P(0.4, x - 1), P(0.4, x + 23), P(0.51, x + 22), P(0.51, x)]), dark);
    }
  };
}

const SCAVS = {
  // green beanie, brown work jacket
  worker: {hat: 'beanie', coat: '#6b5038', chest: chestRig('#5d6143', '#474a33'), pal: {VEST: '#77593d', VESTD: '#573f2a', VESTL: '#8d6e4f', PANTS: '#4a4f57', PANTSD: '#353a41', GLOVE: '#4a4038', GLOVED: '#372f29'}, scale: 1},
  // black balaclava, blue tracksuit
  masked: {coat: '#2f3e58', chest: chestRig('#3a3b3d', '#28292b'), pal: {VEST: '#364766', VESTD: '#253248', VESTL: '#4d6186', PANTS: '#2f3e58', PANTSD: '#212c40', GLOVE: '#2d2e31', GLOVED: '#1f2022'}, scale: 0.99},
  // fur hat, grey-green army coat, carries an axe
  butcher: {hat: 'ushanka', coat: '#5b614e', pal: {VEST: '#676d57', VESTD: '#4a4f3e', VESTL: '#7d846b', PANTS: '#544a3c', PANTSD: '#3d352b', GLOVE: '#8a6a4c', GLOVED: '#694f38'}, scale: 1.05},
};
export const scavScale = (kind) => SCAVS[kind].scale;

// f: hatOff, dead, wide. extra: flip (face left), item.
export function drawScav(kind, q, f = {}, extra = {}) {
  const s = SCAVS[kind];
  pal({...BENPAL, ...s.pal});
  drawBen(0, 0, s.scale, q, {...f, noPack: true, drawHead: (c, tilt) => {
    g.save();
    g.translate(...c);
    g.rotate(tilt || 0);
    if (kind === 'masked') mask(f); else face(f);
    if (s.hat && !f.hatOff) HATS[s.hat]();
    g.restore();
  }}, {coat: s.coat, chest: s.chest, ...extra});
  pal(BENPAL);
}

export function axe(p, ang) {
  g.save();
  g.translate(...p);
  g.rotate(ang);
  shape(path([[-5, 34], [-4, -78], [5, -78], [6, 34]]), '#8a6238');
  shape(path([[-9, -84], [10, -86], [40, -96], [46, -72, 38, -50], [10, -62], [-9, -62]]), '#7d8285');
  fill(path([[36, -93], [44, -72, 35, -53], [38, -72, 36, -93]]), '#c9cdcc');
  fill(path([[22, -88], [43, -92], [44, -70, 34, -56], [30, -72, 22, -88]]), 'rgba(110,10,10,.75)');
  g.restore();
}

// Bullet wounds on a drawn character. Call inside actor()'s over(). m is -1 if he faces left, s is his size.
// hits: [time after the first hit, how far down the body, how far forward, size].
export const THREE = [[0, 0.45, 12, 24], [0.09, 0.26, -6, 19], [0.2, 0.72, 4, 22]];
export function wounds(q, since, m = 1, s = 1, hits = THREE) {
  if (since < 0) return;
  const d = [q.hip[0] - q.neck[0], q.hip[1] - q.neck[1]], L = Math.hypot(...d), spread = 0.45 + 0.55 * Math.min(1, Math.max(0, (since - 0.2) / 2.8));
  hits.forEach(([at, t, x, r], i) => soak(m * s * (q.neck[0] + d[0] * t + d[1] / L * x), s * (q.neck[1] + d[1] * t - d[0] / L * x), r, Math.min(1, Math.max(0, (since - at) / 0.12)) * spread, 3 + i * 5));
  flecks(m * s * q.head[0], s * q.head[1] + 16, 34, since > 0.1 ? 12 : 0, 5);
  flecks(m * s * q.wrN[0], s * q.wrN[1], 22, since > 0.5 ? 14 : 0, 9);
}
