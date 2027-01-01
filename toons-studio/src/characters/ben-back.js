// Ben from behind. He uses the same walk and run as the side view, seen from the back.
import {g, INK, add, sub, norm, perp, seg, path, ink, fill, shape, union, line, OL} from '../lib/draw.js';
import {arm, pin, plaid, bag, santaHat, SKIN, SKIND, HAIR, HAIRL, VEST, VESTD, VESTL, PANTS, PANTSD, BOOT} from './ben.js';
import {akm, gunPoint, AKM} from '../lib/guns.js';
import {clamp, lerp, flash} from '../lib/fx.js';

const TAU = Math.PI * 2;
const mixP = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

// Joints for the back view, from a side-on pose q at cycle position u. Ben's right is on the right.
// aim: 0 carries the gun across his chest, 1 has it on his shoulder pointing left. kick is recoil.
export function backPose(q, u, {pitch = 0.15, running = 1, aim = 0, kick = 0} = {}) {
  const rise = Math.sin(pitch), step = Math.cos(TAU * (u - 0.18));
  const sway = step * lerp(4, 7, running), swing = Math.sin(TAU * (u - 0.05));
  const out = {hip: [sway, q.hip[1]], neck: [sway * 0.5 + kick * 3, q.neck[1] - q.neck[0] * rise]};
  for (const [s, side] of [['N', 1], ['F', -1]]) {
    const h = q['hip' + s];
    // Forward is away from us, so it sits a little higher on screen.
    const at = (j, x) => [x, q[j + s][1] - (q[j + s][0] - h[0]) * rise];
    const hip = [sway + side * 18, q.hip[1] + 8 + side * step * 4];
    const kn = at('kn', sway * 0.7 + side * 20), an = at('an', side * lerp(20, 15, running));
    const foot = sub(q['toe' + s], q['an' + s]);
    an[1] = Math.max(an[1], kn[1] + 16);
    out['leg' + s] = {side, hip, kn, an, tip: Math.atan2(foot[1], foot[0]) - Math.atan2(16, 42), behind: q['an' + s][0] < q['kn' + s][0] - 12};
  }
  const [nx, ny] = out.neck, bounce = swing * lerp(3, 9, running) * (1 - aim);
  const shR = [nx + 51, ny + 27 + swing * 3 * (1 - aim)], shL = [nx - 51, ny + 27 - swing * 3 * (1 - aim)];
  const gun = {
    p: mixP([nx - 8 + bounce, ny + 84 + Math.abs(swing) * 3], [nx - 16 + kick * 9, ny - 13 - kick * 2], aim),
    ang: lerp(-0.42 + swing * 0.07 * running, 0.02 - kick * 0.07, aim), sx: lerp(1, 0.82, aim), left: true,
  };
  const grip = gunPoint(gun, AKM.grip), hold = gunPoint(gun, AKM.handguard);
  return Object.assign(out, {
    gun, shR, shL, aim,
    elR: mixP([nx + 83 + bounce * 0.5, ny + 86], [nx + 98 + kick * 6, ny + 38], aim), wrR: add(grip, [16, -2]),
    elL: mixP([nx - 88 + bounce * 0.6, ny + 90], [nx - 88 + kick * 5, ny + 52], aim), wrL: add(hold, mixP([-10, 12], [-6, 17], aim)),
    hdR: [-1, 0.1], hdL: mixP([0.7, -0.7], [0.35, -1], aim),
    head: [nx + aim * 7 + kick * 2, ny - 46 + (q.head[1] - q.neck[1] + 46) + aim * 5], tilt: aim * 0.13 - step * 0.02 * running,
  });
}

function boot([x, y], tip) {
  const down = Math.max(0, Math.sin(tip)), b = 18 * Math.max(0.3, Math.cos(tip)) + 50 * down;
  union([[path([[x - 15, y - 20], [x + 15, y - 20], [x + 16, y + 4], [x + 17, y + b - 9], [x + 16, y + b + 3, x, y + b + 3], [x - 16, y + b + 3, x - 17, y + b - 9], [x - 16, y + 4]]), BOOT, '#161413']]);
  if (down > 0.3) { // the foot is kicked back, so we see the sole
    const top = y + b - 62 * down, len = 62 * down;
    const sole = path([[x - 11, top + 4], [x, top - 5, x + 11, top + 4], [x + 10, top + len * 0.4], [x + 16, top + len * 0.7], [x + 14, top + len, x, top + len], [x - 14, top + len, x - 16, top + len * 0.7], [x - 10, top + len * 0.4]]);
    fill(sole, '#4d4742');
    ink(sole, 2);
    for (const k of [0.14, 0.27, 0.6, 0.73, 0.86]) line([[x - 8, top + len * k], [x + 8, top + len * k]], 2.4, '#2a2624');
  } else {
    line([[x - 15, y + b - 5], [x + 15, y + b - 5]], 3, '#4a4440');
    line([[x, y - 16], [x, y + 2]], 2, '#4a4440');
  }
}

function leg({side, hip, kn, an, tip, behind}) {
  const thigh = [seg(hip, kn, 27, 26, 19), PANTS, PANTSD], shin = [seg(kn, an, 19, 20, 14), PANTS, PANTSD];
  if (!behind) boot(an, tip);
  union(behind ? [thigh, shin] : [shin, thigh]);
  if (behind) shape(shin[0], PANTS);
  else line([add(kn, [-12, -2]), [...add(kn, [0, 5]), ...add(kn, [12, -2])]], 2);
  // cargo pocket on the outside of the thigh
  const d = norm(sub(kn, hip)), n = perp(d);
  const o = -side, a = add(hip, d, Math.hypot(...sub(kn, hip)) * 0.42);
  if (Math.hypot(...sub(kn, hip)) > 55) shape(path([add(a, n, o * 10), add(a, n, o * 26), add(add(a, n, o * 24), d, 28), add(add(a, n, o * 10), d, 30)]), PANTS);
  if (behind) boot(an, tip);
}

function torso(neck, hip, sack) {
  const d = norm(sub(hip, neck)), n = perp(d), L = Math.hypot(...sub(hip, neck)), P = (t, x) => add(add(neck, d, t * L), n, -x);
  // seat of the pants, belt, flannel tail
  shape(path([P(0.9, -37), P(0.9, 37), [...P(1.06, 45), ...P(1.2, 41)], [...P(1.26, 20), ...P(1.25, 0)], [...P(1.26, -20), ...P(1.2, -41)], [...P(1.06, -45), ...P(0.9, -37)]]), PANTS);
  line([P(1.0, 0), P(1.22, 0)], 2.2);
  for (const x of [-22, 22]) shape(path([P(1.04, x - 11), P(1.04, x + 11), P(1.15, x + 10), P(1.18, x), P(1.15, x - 10)]), PANTSD);
  shape(path([P(0.93, -38), P(0.93, 38), P(1.01, 38), P(1.01, -38)]), '#1d1d20');
  pin(g.__pl, neck, hip);
  shape(path([P(0.7, -40), P(0.7, 40), P(0.94, 41), [...P(0.99, 0), ...P(0.94, -41)]]), g.__pl);
  // quilted vest
  const vest = path([P(-0.05, -20), [...P(0.0, -46), ...P(0.12, -55)], [...P(0.28, -47), ...P(0.45, -47)], P(0.84, -42), [...P(0.9, 0), ...P(0.84, 42)], P(0.45, 47), [...P(0.28, 47), ...P(0.12, 55)], [...P(0.0, 46), ...P(-0.05, 20)]]);
  union([[vest, VEST, VESTD]]);
  g.save();
  g.clip(vest);
  for (let i = 1; i < 7; i++) {
    const t = i * 0.13;
    line([P(t, -60), [...P(t + 0.05, 0), ...P(t, 60)]], 2.6, '#141417');
    line([P(t - 0.045, -40), [...P(t, 0), ...P(t - 0.045, 40)]], 3, VESTL);
  }
  g.restore();
  ink(vest, OL);
  if (sack) return bag(neck[0] + 9, neck[1] + 86, 0.98, Math.atan2(neck[0] - hip[0], hip[1] - neck[1]), true);
  // olive backpack
  const pack = path([P(0.13, -29), [...P(0.06, 0), ...P(0.13, 29)], [...P(0.4, 39), ...P(0.74, 35)], [...P(0.82, 0), ...P(0.74, -35)], [...P(0.4, -39), ...P(0.13, -29)]]);
  for (const x of [-1, 1]) line([P(0.0, x * 27), P(0.16, x * 25)], 9, INK), line([P(0.0, x * 27), P(0.16, x * 25)], 5, '#544b33');
  union([[pack, '#6f6444', '#544b33']]);
  shape(path([P(0.45, -25), P(0.45, 25), [...P(0.62, 28), ...P(0.72, 24)], [...P(0.76, 0), ...P(0.72, -24)], [...P(0.62, -28), ...P(0.45, -25)]]), '#6f6444');
  shape(path([P(0.12, -31), [...P(0.04, 0), ...P(0.12, 31)], P(0.33, 34), [...P(0.4, 0), ...P(0.33, -34)]]), '#7b7050');
  for (const x of [-15, 15]) line([P(0.26, x), P(0.5, x)], 6, INK), line([P(0.26, x), P(0.49, x)], 3, '#544b33'), shape(path([P(0.4, x - 5), P(0.4, x + 5), P(0.46, x + 5), P(0.46, x - 5)]), '#8b8d92');
  line([P(0.06, -8), [...P(-0.02, 0), ...P(0.06, 8)]], 4);
}

function head(c, tilt, hat) {
  g.save();
  g.translate(...c);
  g.rotate(tilt);
  // ears and the back of the neck, then his thick hair with the quiff showing over the top
  for (const s of [-1, 1]) {
    shape(path([[s * 27, -8], [s * 40, -14, s * 38, 0], [s * 36, 13, s * 27, 11]]), SKIN);
    line([[s * 32, -5], [s * 35, 0, s * 31, 6]], 1.8);
  }
  shape(path([[-25, 2], [-24, 26, -17, 40], [17, 40], [24, 26, 25, 2]]), SKIND);
  const hair = path([[-29, 6], [-38, -24, -30, -42], [-22, -60, 0, -60], [14, -70, 30, -58], [42, -48, 34, -32], [36, -10, 29, 6], [25, 20, 15, 23], [9, 18, 5, 26], [0, 19, -5, 26], [-10, 18, -16, 23], [-25, 20, -29, 6]]);
  shape(hair, HAIR);
  g.save();
  g.clip(hair);
  fill(path([[-14, -56], [10, -70, 34, -52], [14, -56, -4, -46]]), HAIRL);
  g.restore();
  for (const l of [[[-20, -40], [-26, -12, -17, 10]], [[-8, -46], [-12, -14, -6, 14]], [[6, -46], [8, -14, 5, 14]], [[20, -42], [26, -12, 17, 10]], [[-12, -52], [8, -60, 28, -48]]]) line(l, 2.2, '#3f2616');
  if (hat) santaHat(-3, -30, 0.98, true);
  g.restore();
}

export function drawBenBack(b, {flashK = 0, hat, sack, stain} = {}) {
  g.save();
  g.__pl = plaid();
  g.fillStyle = 'rgba(0,0,0,.16)';
  g.beginPath();
  g.ellipse(b.hip[0], 4, 74, 13, 0, 0, 7);
  g.fill();
  // The gun and his hands are in front of him, so his body covers them.
  if (flashK > 0) flash(...gunPoint(b.gun, [150, -3]), flashK);
  akm(b.gun);
  arm(b.shR, b.elR, b.wrR, false, {hand: b.hdR});
  arm(b.shL, b.elL, b.wrL, false, {hand: b.hdL, watch: true});
  if (stain) { // blood on his hands, which his body may cover
    g.save();
    g.globalCompositeOperation = 'source-atop';
    stain();
    g.restore();
  }
  // Draw the leg that is further from us first.
  const legs = [b.legN, b.legF].sort((p, q) => p.behind - q.behind);
  legs.forEach(leg);
  shape(seg(add(b.neck, [0, 12]), add(b.head, [0, 24]), 21, 20, 18), '#17191d');
  if (!sack) torso(b.neck, b.hip);
  shape(path([add(b.neck, [-23, -2]), [...add(b.neck, [0, -14]), ...add(b.neck, [23, -2])], add(b.neck, [20, 13]), [...add(b.neck, [0, 6]), ...add(b.neck, [-20, 13])]]), VEST);
  if (sack) torso(b.neck, b.hip, true);
  head(b.head, b.tilt, hat);
  g.restore();
}
