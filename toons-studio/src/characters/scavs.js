// The scavs of Ben vs Santa, their axe and everyone's bullet wounds. Their clothes are in src/outfits/index.js.
import {g, path, fill, shape} from '../lib/draw.js';
import {drawCharacter, scaleOf, OUTFITS} from '../outfits/index.js';
import {HEADWEAR} from '../outfits/headwear.js';
import {wear} from '../outfits/cloth.js';
import {soak, flecks} from '../lib/war.js';

// kind is any outfit. f: hatOff, dead, wide. extra: flip (face left), item.
export const drawScav = drawCharacter, scavScale = scaleOf;
// His hat on its own, for when it is shot off.
export function scavHat(kind) {
  wear(OUTFITS[kind].colors);
  HEADWEAR[OUTFITS[kind].headwear]?.side();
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
