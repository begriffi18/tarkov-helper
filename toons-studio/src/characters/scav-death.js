// How a scav dies when shot from the front. He faces +x and falls backward.
// Works for any character drawn with drawBen(). Seconds count from the hit.
import {rig, keyed} from './rig.js';
import {mixQ} from './poses.js';
import {clamp, ease} from '../lib/fx.js';

export const DEATH = {impact: 0.06, sit: 0.86, still: 1.55};

const KEYS = [
  // the bullet knocks him back
  [0, {hip: [0, -205], lean: 0.1, nod: 0, anN: [-60, -22], anF: [62, -22], ftN: 0, ftF: 0, hN: [26, 60], hF: [62, 12]}],
  [0.07, {hip: [-10, -204], lean: -0.26, nod: -0.4, hN: [70, -50], hF: [96, -40]}],
  // a stumble backward, one hand on the wound
  [0.24, {hip: [-34, -196], lean: -0.12, nod: 0.3, anF: [4, -40], ftF: -0.3, hN: [58, 34], hF: [70, 60]}],
  [0.42, {hip: [-52, -182], lean: 0.1, nod: 0.45, anN: [-60, -22], anF: [-88, -22], ftF: 0.1, hN: [54, 30], hF: [30, 92]}],
  // his knees give out
  [0.64, {hip: [-78, -128], lean: 0.02, nod: 0.05, anN: [-34, -22], anF: [-70, -24], ftF: 0.3, hN: [62, 6], hF: [84, -10]}],
  // he lands sitting, and everything jolts
  [0.86, {hip: [-112, -40], lean: -0.26, nod: -0.32, anN: [30, -24], anF: [8, -24], ftN: -0.35, ftF: -0.2, hN: [70, -58], hF: [88, -44]}],
  [0.98, {hip: [-116, -46], lean: -0.42, nod: -0.34, anN: [52, -30], anF: [30, -26], hN: [44, 30], hF: [60, 40]}],
  // arms drop, legs slide out, chin sinks to his chest
  [1.18, {hip: [-116, -34], lean: -0.4, nod: 0.5, anN: [66, -21], anF: [50, -21], ftN: -0.8, ftF: -0.6, hN: [8, 98], hF: [52, 88]}],
  [1.55, {hip: [-116, -34], lean: -0.44, nod: 0.72, anN: [72, -20], anF: [58, -20], ftN: -1.0, ftF: -0.75, hN: [2, 100], hF: [44, 92]}],
];
// Flat on his back, for a scav with nothing behind him to lean on.
const FLAT = {hip: [-116, -30], lean: -1.5, nod: -0.08, anN: [72, -20], anF: [58, -20], ftN: -1.05, ftF: -0.8, hN: [112, 6], hF: [-92, 8]};

// from: the pose he was in when hit. flat: 0 leans on his pack, 1 lies on the ground.
// breath moves his chest, limp lets his head hang further.
export function scavDeath(t, {from, flat = 0, breath = 0, limp = 0} = {}) {
  const k = keyed(KEYS, t);
  k.lean += breath * 0.035;
  k.nod += breath * 0.05 + limp * 0.3;
  if (flat > 0) for (const name in k) k[name] = Array.isArray(k[name]) ? k[name].map((v, i) => v + (FLAT[name][i] - v) * flat) : k[name] + (FLAT[name] - k[name]) * flat;
  const q = rig(k);
  q.openN = q.openF = true;
  // The pack turns with his back but can't sink into the ground.
  const c = Math.cos(k.lean), s = Math.sin(k.lean);
  q.bagAt = [q.neck[0] - 72 * c - 58 * s, Math.min(q.neck[1] - 72 * s + 58 * c, 6 - 1.12 * (104 * c - 40 * s)), k.lean + 0.05];
  return from && t < DEATH.impact ? {...mixQ(from, q, ease(clamp(t / DEATH.impact))), bagAt: q.bagAt} : q;
}

// Shot while charging: his legs go and he pitches onto his face. Lands at about 0.85 s.
const PITCH = [
  [0, {hip: [0, -196], lean: 0.3, nod: 0, anN: [-60, -30], anF: [50, -22], ftN: 0.3, ftF: 0, hN: [40, -40], hF: [70, 0]}],
  [0.09, {hip: [4, -194], lean: -0.1, nod: -0.4, hN: [74, -46], hF: [92, -24]}],
  [0.3, {hip: [24, -156], lean: 0.32, nod: 0.25, anN: [-70, -28], anF: [22, -22], hN: [54, 50], hF: [76, 40]}],
  [0.55, {hip: [42, -98], lean: 0.6, nod: 0.3, anN: [-60, -22], anF: [-30, -22], ftN: 1, ftF: 0.9, hN: [52, 80], hF: [80, 62]}],
  [0.85, {hip: [66, -30], lean: 1.42, nod: -0.25, anN: [-112, -20], anF: [-98, -18], ftN: 2.5, ftF: 2.45, hN: [84, 48], hF: [98, 2]}],
  [0.95, {hip: [68, -38], lean: 1.4, nod: -0.1, hN: [86, 44], hF: [100, 0]}],
  [1.15, {hip: [68, -28], lean: 1.49, nod: 0.06, hN: [80, 54], hF: [100, 4]}],
];
export function scavPitch(t, {from} = {}) {
  const q = rig(keyed(PITCH, t));
  q.openN = q.openF = true;
  return from && t < 0.06 ? mixQ(from, q, ease(clamp(t / 0.06))) : q;
}
// Dragging himself along the ground on his elbows. u counts pulls; up is how far he lifts his head.
export function scavCrawl(u, up = 1) {
  const s = Math.sin(u * Math.PI * 2), q = rig({hip: [68, -29 - 3 * Math.abs(s)], lean: 1.49 - 0.1 * up, nod: 0.06 - 0.6 * up, anN: [-108 + 14 * s, -20], anF: [-96 - 12 * s, -18], ftN: 2.5, ftF: 2.45, hN: [78 + 30 * s, 54], hF: [88 - 20 * s, 10]});
  q.openN = q.openF = true;
  return q;
}
// Hit with a tree at his back: he slams into it and slides down to sit.
const SLIDE = [
  [0, {hip: [0, -205], lean: 0.05, nod: 0, anN: [-34, -22], anF: [56, -22], ftN: 0, ftF: 0, hN: [60, 20], hF: [92, 0]}],
  [0.07, {hip: [-12, -204], lean: -0.14, nod: -0.35, hN: [66, -44], hF: [92, -40]}],
  [0.3, {hip: [-20, -196], lean: -0.1, nod: 0.12, anN: [-10, -22], hN: [40, -10], hF: [52, 0]}],
  [0.55, {hip: [-20, -192], lean: -0.08, nod: -0.1, hN: [40, -26], hF: [46, -20]}],
  [0.8, {hip: [-20, -178], nod: 0.25, anN: [16, -22], anF: [70, -22]}],
  [1.45, {hip: [-22, -60], lean: -0.1, nod: 0.3, anN: [70, -22], anF: [104, -22], ftN: -0.3, ftF: -0.4, hN: [34, 30], hF: [50, 60]}],
  [1.62, {hip: [-22, -34], lean: -0.14, nod: 0.62, anN: [116, -20], anF: [132, -20], ftN: -0.8, ftF: -0.7, hN: [16, 92], hF: [50, 88]}],
  [2.1, {lean: -0.02, nod: 0.78, ftN: -1, ftF: -0.85, hN: [6, 98]}],
];
export function scavSlide(t, {from} = {}) {
  const q = rig(keyed(SLIDE, t));
  q.openN = q.openF = t > 0.75;
  return from && t < 0.06 ? mixQ(from, q, ease(clamp(t / 0.06))) : q;
}
