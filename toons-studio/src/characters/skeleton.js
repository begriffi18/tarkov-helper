// Ben's skeleton: bone lengths plus walk and run cycles.
// u is the position in one cycle (0 to 1). One cycle is two steps.
// The output is a set of joints that drawBen() already knows how to draw.
import {ik2} from './poses.js';

const BONE = {thigh: 98, shin: 96, torso: 134, upperArm: 66, foreArm: 60};
const TAU = Math.PI * 2;
const wrap = (u) => ((u % 1) + 1) % 1;

// Smooth curve through looping keys [u, value].
function curve(keys, u) {
  const n = keys.length;
  u = wrap(u);
  let i = n - 1;
  for (let k = 0; k < n; k++) if (keys[k][0] <= u) i = k;
  const at = (k) => {
    const j = ((k % n) + n) % n;
    return [keys[j][0] + Math.floor(k / n), keys[j][1]];
  };
  const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  if (u < p1[0]) u += 1;
  const h = p2[0] - p1[0], t = (u - p1[0]) / h;
  const m1 = ((p2[1] - p0[1]) / (p2[0] - p0[0])) * h;
  const m2 = ((p3[1] - p1[1]) / (p3[0] - p1[0])) * h;
  const t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * m2;
}

// The planted part of each step moves at a steady speed, so the feet don't skate.
const GAITS = {
  walk: {
    stance: 0.6, front: 52, back: -66, lean: 0.04, hip: -216, bob: 4, low: 0.02,
    swingX: [[0.6, -66], [0.7, -46], [0.82, 14], [0.92, 54]],
    lift: [[0.6, 0], [0.7, 26], [0.82, 18], [0.92, 9]],
    foot: [[0, -0.32], [0.1, 0], [0.42, 0], [0.6, 0.7], [0.72, 0.45], [0.86, -0.1]],
    arm: 0.5, elbow: 0.3, elbowSwing: 0.35, perSecond: 1.95,
  },
  run: {
    stance: 0.36, front: 46, back: -74, lean: 0.33, hip: -200, bob: 14, low: 0.17,
    swingX: [[0.36, -74], [0.48, -112], [0.62, -44], [0.76, 62], [0.88, 82]],
    lift: [[0.36, 8], [0.48, 70], [0.62, 94], [0.76, 70], [0.88, 24]],
    foot: [[0, -0.15], [0.1, 0], [0.24, 0.15], [0.36, 0.95], [0.5, 1.35], [0.68, 0.45], [0.86, -0.2]],
    arm: 1.05, elbow: 1.5, elbowSwing: 0.3, perSecond: 2.7,
  },
};

function footAt(g, u) {
  u = wrap(u);
  const planted = u < g.stance;
  const x = planted ? g.front + (g.back - g.front) * (u / g.stance)
    : curve([[0, g.front], [g.stance - 0.001, g.back], ...g.swingX], u);
  const lift = planted ? 0 : Math.max(0, curve([[0, 0], [g.stance - 0.001, 0], ...g.lift], u));
  return {x, lift, angle: curve(g.foot, u)};
}

export function pose(kind, u) {
  const g = GAITS[kind];
  const hipY = g.hip + g.bob * Math.cos(2 * TAU * (u - g.low));
  const neck = [BONE.torso * Math.sin(g.lean), hipY - BONE.torso * Math.cos(g.lean)];
  // The head settles a beat after the hips.
  const nod = 2.5 * Math.cos(2 * TAU * (u - g.low - 0.09)) - g.bob * 0.25 * Math.cos(2 * TAU * (u - g.low));
  const q = {hip: [0, hipY], neck, head: [neck[0] + 13 + g.lean * 24, neck[1] - 46 + nod], tilt: g.lean * 0.22, shadow: 4, cleanKnee: true};

  for (const [side, offset] of [['N', 0], ['F', 0.5]]) {
    const hip = [side === 'N' ? -10 : 12, hipY + 6];
    const f = footAt(g, u + offset);
    const c = Math.cos(f.angle), s = Math.sin(f.angle);
    // Raise the ankle when the foot tips, so the toe or heel stays on the ground.
    const sink = Math.max(16 * c + 42 * s, 16 * c - 16 * s) - 16;
    const [knee, ankle] = ik2(hip, [f.x, -22 - sink - f.lift], BONE.thigh, BONE.shin, 1);
    q['hip' + side] = hip;
    q['kn' + side] = knee;
    q['an' + side] = ankle;
    q['toe' + side] = [ankle[0] + 42 * c - 16 * s, ankle[1] + 42 * s + 16 * c];

    // Arms swing against the leg on the same side, trailing slightly.
    const swing = -Math.cos(TAU * (u + offset - 0.04));
    const a = swing * g.arm + g.lean * 0.3;
    const b = a + g.elbow + g.elbowSwing * swing;
    const shoulder = [neck[0] + (side === 'N' ? -28 : 24), neck[1] + 30];
    const elbow = [shoulder[0] + Math.sin(a) * BONE.upperArm, shoulder[1] + Math.cos(a) * BONE.upperArm];
    q['sh' + side] = shoulder;
    q['el' + side] = elbow;
    q['wr' + side] = [elbow[0] + Math.sin(b) * BONE.foreArm, elbow[1] + Math.cos(b) * BONE.foreArm];
    q['open' + side] = kind === 'walk';
  }
  return q;
}

export const walk = (u) => pose('walk', u);
export const run = (u) => pose('run', u);
export const cyclesPerSecond = (kind) => GAITS[kind].perSecond;
// How far Ben travels in one cycle, in character pixels.
export const stride = (kind) => (GAITS[kind].front - GAITS[kind].back) / GAITS[kind].stance;

// Turn a side-on pose part way toward or away from the camera.
// angle: 0 is side-on, positive heads into the distance. pitch is the camera's tilt.
export function turn(q, angle, pitch = 0) {
  const c = Math.cos(angle), rise = Math.sin(angle) * Math.sin(pitch);
  const out = {...q, neck: [q.neck[0] * c, q.neck[1]]};
  const shift = out.neck[0] - q.neck[0];
  out.head = [q.head[0] + shift, q.head[1]];
  for (const s of ['N', 'F']) {
    const hip = q['hip' + s], sh = q['sh' + s];
    for (const j of ['kn', 'an', 'toe']) {
      const [x, y] = q[j + s], along = x - hip[0];
      out[j + s] = [hip[0] + along * c, y - along * rise];
    }
    out['sh' + s] = [sh[0] + shift, sh[1]];
    for (const j of ['el', 'wr']) out[j + s] = [sh[0] + shift + (q[j + s][0] - sh[0]) * c, q[j + s][1]];
  }
  return out;
}
