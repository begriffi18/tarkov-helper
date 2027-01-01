// Poses from a few simple numbers, and smooth movement between them.
// Used for one-off actions such as looting and dying. Walking and running live in skeleton.js.
import {ik2} from './poses.js';
import {clamp} from '../lib/fx.js';
import {AKM, gunPoint} from '../lib/guns.js';
import {gunSpec} from '../guns/index.js';
import {add, sub, norm} from '../lib/draw.js';

const turnBy = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

// k: hip, lean (radians, + is forward), nod (head, + is chin down), anN/anF ankles,
// ftN/ftF foot angles (+ is toes down), hN/hF wrists measured from the shoulder.
export function rig(k) {
  const neck = [k.hip[0] + 134 * Math.sin(k.lean), k.hip[1] - 134 * Math.cos(k.lean)];
  const a = k.lean + k.nod, h = a + 0.29;
  const q = {hip: k.hip, neck, head: [neck[0] + 49 * Math.sin(h), neck[1] - 49 * Math.cos(h)], tilt: a, shadow: k.hip[0], lean: k.lean, cleanKnee: true};
  for (const [s, hx, sx] of [['N', -10, -28], ['F', 12, 24]]) {
    q['hip' + s] = add(k.hip, turnBy([hx, 6], k.lean * 0.5));
    [q['kn' + s], q['an' + s]] = ik2(q['hip' + s], k['an' + s], 98, 96, 1);
    q['toe' + s] = add(q['an' + s], turnBy([42, 16], k['ft' + s]));
    q['sh' + s] = add(neck, turnBy([sx, 30], k.lean));
    [q['el' + s], q['wr' + s]] = ik2(q['sh' + s], add(q['sh' + s], k['h' + s]), 66, 60, -1);
  }
  return q;
}

// Move through keys [time, values] without overshooting. A key only lists what changes.
export function keyed(keys, t) {
  const full = [];
  for (const [at, v] of keys) full.push([at, {...(full.length ? full[full.length - 1][1] : {}), ...v}]);
  const last = full.length - 1;
  t = clamp(t, full[0][0], full[last][0]);
  let i = 0;
  while (i < last - 1 && t >= full[i + 1][0]) i++;
  const one = (get) => {
    const p = (j) => get(full[clamp(j, 0, last)][1]), T = (j) => full[clamp(j, 0, last)][0];
    const slope = (j) => (T(j + 1) > T(j) ? (p(j + 1) - p(j)) / (T(j + 1) - T(j)) : 0);
    const tangent = (j) => {
      const a = slope(j - 1), b = slope(j);
      return j <= 0 || j >= last || a * b <= 0 ? 0 : (2 * a * b) / (a + b);
    };
    const h = T(i + 1) - T(i), x = (t - T(i)) / h, x2 = x * x, x3 = x2 * x;
    return (2 * x3 - 3 * x2 + 1) * p(i) + (x3 - 2 * x2 + x) * h * tangent(i) + (3 * x2 - 2 * x3) * p(i + 1) + (x3 - x2) * h * tangent(i + 1);
  };
  const out = {};
  for (const name in full[0][1]) out[name] = Array.isArray(full[0][1][name]) ? [0, 1].map((j) => one((v) => v[name][j])) : one((v) => v[name]);
  return out;
}

// Put his hands on a gun from src/guns. gun is {id, p, ang, sx}, and without an id it is an AKM.
// The supporting hand slides back toward the grip when the gun is too long to reach.
const REACH = 66 + 60 - 0.5;
export function holdGun(q, gun, hdN = [0.9, 0.35], hdF = [0.95, 0.15]) {
  const spec = gunSpec(gun), hold = (point, dir) => add(gunPoint(gun, point), norm(dir), -14);
  const held = {...q, held: gun, hdN, openN: false};
  [held.elN, held.wrN] = ik2(q.shN, hold(spec.grip, hdN), 66, 60, -1);
  if (spec.hands === 1 || !spec.support) return held;
  const far = (k) => hold([0, 1].map((i) => spec.support[i] + (spec.grip[i] - spec.support[i]) * k), hdF);
  let k = 0;
  if (gun.id) while (k < 0.9 && Math.hypot(...sub(far(k), q.shF)) > REACH) k += 0.05;
  [held.elF, held.wrF] = ik2(q.shF, far(k), 66, 60, -1);
  return {...held, hdF, openF: false};
}
export const holdAkm = holdGun;
// Where a gun sits when he aims along it: butt in the shoulder, or held out in front if it has none (pistols).
export function aimGun(q, id, {kick = 0, tilt = 0} = {}) {
  const spec = gunSpec({id}), x = spec.butt ? clamp(-22 - spec.butt[0], 34, 76) : 98;
  return {id, p: [q.neck[0] + x - kick * 16, q.neck[1] + 30], ang: tilt - 0.04 - kick * 0.2};
}
// Pick a gun up from where it lies. up: 0 has one hand on the handguard, 1 is a normal two-handed hold.
// reach (0 to 1) brings his hand to it first.
export function pickUp(q, from, to, up, reach = 1) {
  const mixP = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const gun = {p: mixP(from.p, to.p, up), ang: from.ang + (to.ang - from.ang) * up}, late = clamp((up - 0.3) / 0.5);
  const near = add(gunPoint(gun, mixP([60, 6], AKM.grip, up)), norm([0.9, 0.35]), -14), far = add(gunPoint(gun, AKM.handguard), norm([0.95, 0.15]), -14);
  const [elN, wrN] = ik2(q.shN, mixP(q.wrN, near, reach), 66, 60, -1), [elF, wrF] = ik2(q.shF, mixP(q.wrF, far, late), 66, 60, -1);
  return {...q, elN, elF, wrN, wrF, hdN: reach > 0.5 ? [0.9, 0.35] : undefined, hdF: late > 0.5 ? [0.95, 0.15] : undefined, openN: reach < 0.95, openF: late < 0.95, ...(up > 0 ? {held: gun} : {})};
}
// Walking with the muzzle low. c is how foreshortened he is, id is the gun.
export function lowReadyGun(q, c = 1, id) {
  const x = gunSpec({id}).butt ? 38 : 58;
  return {...(id && {id}), p: [q.neck[0] + x * c, q.neck[1] + 92], ang: 0.42, sx: c};
}
