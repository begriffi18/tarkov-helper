// The shared body seen from behind. It uses the same walk and run as the side view, and wears the same looks.
import {g, add, sub, norm, perp, seg, path, ink, fill, shape, union, line} from '../lib/draw.js';
import {arm, along} from './body.js';
import {C, wear, pin} from '../outfits/cloth.js';
import {bag as sack} from '../outfits/packs.js';
import {santaHat} from '../outfits/headwear.js';
import {gunPoint} from '../lib/guns.js';
import {drawGun, gunSpec} from '../guns/index.js';
import {lerp, flash} from '../lib/fx.js';

const TAU = Math.PI * 2;
const mixP = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

// Joints for the back view, from a side-on pose q at cycle position u. Ben's right is on the right.
// aim: 0 carries the gun across his chest, 1 has it on his shoulder pointing left. kick is recoil, id the gun he holds.
export function backPose(q, u, {pitch = 0.15, running = 1, aim = 0, kick = 0, id} = {}) {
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
  // A gun with no butt (a pistol) is held out past his head, or we wouldn't see it.
  const spec = gunSpec({id}), reach = spec.butt ? 0 : aim;
  const gun = {...(id && {id}),
    p: mixP([nx - 8 + bounce, ny + 84 + Math.abs(swing) * 3], [nx - 16 - reach * 52 + kick * 9, ny - 13 - kick * 2], aim),
    ang: lerp(-0.42 + swing * 0.07 * running, 0.02 - kick * 0.07, aim), sx: lerp(1, 0.82, aim), left: true,
  };
  const grip = gunPoint(gun, spec.grip), [sx, sy] = spec.support || spec.grip, hold = gunPoint(gun, [Math.min(sx, 72), sy]);
  return Object.assign(out, {
    gun, shR, shL, aim,
    elR: mixP([nx + 83 + bounce * 0.5, ny + 86], [nx + 98 - reach * 36 + kick * 6, ny + 38], aim), wrR: add(grip, [16, -2]),
    elL: mixP([nx - 88 + bounce * 0.6, ny + 90], [nx - 88 + kick * 5, ny + 52], aim), wrL: add(hold, mixP([-10, 12], [-6, 17], aim)),
    hdR: [-1, 0.1], hdL: mixP([0.7, -0.7], [0.35, -1], aim),
    head: [nx + aim * 7 + kick * 2, ny - 46 + (q.head[1] - q.neck[1] + 46) + aim * 5], tilt: aim * 0.13 - step * 0.02 * running,
  });
}

function boot([x, y], tip) {
  const down = Math.max(0, Math.sin(tip)), b = 18 * Math.max(0.3, Math.cos(tip)) + 50 * down;
  union([[path([[x - 15, y - 20], [x + 15, y - 20], [x + 16, y + 4], [x + 17, y + b - 9], [x + 16, y + b + 3, x, y + b + 3], [x - 16, y + b + 3, x - 17, y + b - 9], [x - 16, y + 4]]), C.BOOT, '#161413']]);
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
  const up = () => pin(C.PANTS, hip, kn), low = () => pin(C.PANTS, kn, an);
  const thigh = [seg(hip, kn, 27, 26, 19), C.PANTS, C.PANTSH, up], shin = [seg(kn, an, 19, 20, 14), C.PANTS, C.PANTSH, low];
  if (!behind) boot(an, tip);
  union(behind ? [thigh, shin] : [shin, thigh]);
  if (behind) low(), shape(shin[0], C.PANTS);
  else line([add(kn, [-12, -2]), [...add(kn, [0, 5]), ...add(kn, [12, -2])]], 2);
  // cargo pocket on the outside of the thigh
  const d = norm(sub(kn, hip)), n = perp(d);
  const o = -side, a = add(hip, d, Math.hypot(...sub(kn, hip)) * 0.42);
  if (Math.hypot(...sub(kn, hip)) > 55) up(), shape(path([add(a, n, o * 10), add(a, n, o * 26), add(add(a, n, o * 24), d, 28), add(add(a, n, o * 10), d, 30)]), C.PANTS);
  if (behind) boot(an, tip);
}

function torso(look, {neck, hip}, noPack) {
  const P = along(neck, hip);
  pin(C.PANTS, neck, hip);
  // seat of the pants, belt, flannel tail
  shape(path([P(0.9, -37), P(0.9, 37), [...P(1.06, 45), ...P(1.2, 41)], [...P(1.26, 20), ...P(1.25, 0)], [...P(1.26, -20), ...P(1.2, -41)], [...P(1.06, -45), ...P(0.9, -37)]]), C.PANTS);
  line([P(1.0, 0), P(1.22, 0)], 2.2);
  for (const x of [-22, 22]) shape(path([P(1.04, x - 11), P(1.04, x + 11), P(1.15, x + 10), P(1.18, x), P(1.15, x - 10)]), C.PANTSD);
  shape(path([P(0.93, -38), P(0.93, 38), P(1.01, 38), P(1.01, -38)]), '#1d1d20');
  pin(C.CLOTH, neck, hip);
  look.top.shirtBack?.(P);
  pin(C.VEST, neck, hip);
  look.top.back(P);
  look.rig?.back(P);
  if (!noPack) look.pack?.back(P);
}

function head(look, {head: c, tilt}, f) {
  const hat = !f.hatOff && !f.hat && look.headwear;
  g.save();
  g.translate(...c);
  g.rotate(tilt);
  look.head.back({covered: !!hat});
  if (hat) hat.back();
  if (f.hat) santaHat(-3, -30, 0.98, true);
  g.restore();
}

// b comes from backPose(). hat and bag put Santa's hat and sack on, hatOff and noPack take his own things off,
// flashK is the muzzle flash and stain draws blood on his hands.
export function drawBodyBack(look, b, {flashK = 0, hat, hatOff, bag, noPack, stain} = {}) {
  const long = look.top.long, s = look.scale;
  wear(look.colors);
  g.save();
  g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,.16)';
  g.beginPath();
  g.ellipse(b.hip[0], 4, 74, 13, 0, 0, 7);
  g.fill();
  // The gun and his hands are in front of him, so his body covers them.
  if (flashK > 0) flash(...gunPoint(b.gun, [gunSpec(b.gun).muzzle[0] + 14, gunSpec(b.gun).muzzle[1]]), flashK);
  drawGun(b.gun);
  arm(b.shR, b.elR, b.wrR, false, {hand: b.hdR, long, band: look.band});
  arm(b.shL, b.elL, b.wrL, false, {hand: b.hdL, watch: look.watch, long});
  if (stain) { // blood on his hands, which his body may cover
    g.save();
    g.globalCompositeOperation = 'source-atop';
    stain();
    g.restore();
  }
  // Draw the leg that is further from us first.
  const legs = [b.legN, b.legF].sort((p, q) => p.behind - q.behind);
  legs.forEach(leg);
  shape(seg(add(b.neck, [0, 12]), add(b.head, [0, 24]), 21, 20, 18), C.NECK);
  if (!bag) torso(look, b, noPack);
  shape(path([add(b.neck, [-23, -2]), [...add(b.neck, [0, -14]), ...add(b.neck, [23, -2])], add(b.neck, [20, 13]), [...add(b.neck, [0, 6]), ...add(b.neck, [-20, 13])]]), look.top.collar?.() || C.VEST);
  if (bag) torso(look, b, true), sack(b.neck[0] + 9, b.neck[1] + 86, 0.98, Math.atan2(b.neck[0] - b.hip[0], b.hip[1] - b.neck[1]), true);
  head(look, b, {hat, hatOff});
  g.restore();
}
