// A test of Ben's back view and how he handles an AKM. Not a short.
// He walks up the village path side-on, then we cut behind him as he runs. At the trees he
// shoulders the gun, fires two bursts, and runs on into the forest.
import {g} from '../lib/draw.js';
import {drawBen, mixQ} from '../characters/ben.js';
import {backPose, drawBenBack} from '../characters/ben-back.js';
import {holdAkm, lowReadyGun} from '../characters/rig.js';
import {AKM, gunPoint} from '../lib/guns.js';
import {walk, run, turn} from '../characters/skeleton.js';
import {W, H, clamp, lerp, ease, tracer, puff} from '../lib/fx.js';
import {ground, scene, setCam, setNow, scrOf} from '../sets/village.js';
import {place, makeTrack, TREES, notInGap} from '../sets/forest.js';

export const DUR = 15.5;
const RUN_AT = 3.2, CUT = 3.4, SLOW_AT = 9, GO_AT = 11.4, BLEND = 0.4;
// Two three-round bursts at the AKM's 600 rounds a minute.
const SHOTS = [9.9, 10, 10.1, 10.6, 10.7, 10.8];

// Distance and step position, added up so the feet match the ground while he speeds up.
const ramp = (t, at, len = BLEND) => ease(clamp((t - at) / len));
const running = (t) => ramp(t, RUN_AT) - ramp(t, SLOW_AT) + ramp(t, GO_AT);
const track = makeTrack(running, DUR);

// Side view, walking with the muzzle low.
const lowReady = (q, c = 1) => holdAkm(q, lowReadyGun(q, c));

const stepPose = (u, k) => (k <= 0 ? walk(u) : k >= 1 ? run(u) : mixQ(walk(u), run(u), k));

export function draw(t) {
  setNow(t);
  g.save();
  const [s, u] = track(t), [x, z] = place(s), k = running(t), pose = stepPose(u, k);
  if (t < CUT) {
    const [ax, az] = place(s - 0.8), [bx, bz] = place(s + 0.8), heading = Math.atan2(bz - az, bx - ax);
    // -0.65 has him coming toward us, 0 is side-on.
    const angle = lerp(-0.65, 0.15, ease(clamp((t - 0.4) / 3)));
    setCam(x + 0.2, 1.05, z, lerp(5.2, 4.6, clamp(t / CUT)), 0.08, angle - heading);
    scene([...TREES, ground(x, z, () => drawBen(0, 0, 1, lowReady(turn(pose, angle, 0.08), Math.cos(angle)), {}))], notInGap);
  } else {
    // The camera follows along the path, then hangs back and lets him go.
    const left = track(GO_AT + 0.3)[0], behind = s - 4.3 - 0.72 * Math.max(0, s - left);
    const [cx, cz] = place(behind), yaw = Math.atan2(x - cx, z - cz), dist = Math.hypot(x - cx, z - cz), pitch = 0.15;
    setCam(x - 0.25 * Math.cos(yaw), 1.12, z + 0.25 * Math.sin(yaw), dist, pitch, yaw);
    const aim = ramp(t, SLOW_AT + 0.25, 0.45) - ramp(t, GO_AT - 0.25, 0.4);
    const last = SHOTS.filter((at) => at <= t).pop() ?? -9, kick = clamp(1 - (t - last) / 0.09);
    const b = backPose(pose, u, {pitch, running: k, aim, kick});
    scene([...TREES, ground(x, z, () => drawBenBack(b, {flashK: kick}))], notInGap);
    const from = scrOf(x, z, ...gunPoint(b.gun, AKM.muzzle));
    SHOTS.forEach((at, i) => {
      const hit = [90 + (i * 53) % 110, 250 + (i * 37) % 70];
      tracer(from, hit, (t - at) / 0.1);
      puff(...hit, (t - at - 0.08) / 0.4);
    });
  }
  g.restore();
}

// Back view run, back view aiming, and the side view, for checking poses.
export function backPoses() {
  g.save();
  g.fillStyle = '#a9a79f';
  g.fillRect(0, 0, W, H);
  const at = (x, y, size, fn) => { g.save(); g.translate(x, y); g.scale(size, size); fn(); g.restore(); };
  for (let i = 0; i < 8; i++) at(80 + i * 160, 300, 0.62, () => drawBenBack(backPose(run(i / 8), i / 8)));
  [0, 0.5, 1].forEach((aim, i) => at(130 + i * 230, 680, 0.8, () => drawBenBack(backPose(walk(0.2), 0.2, {running: 0, aim}))));
  at(830, 680, 0.8, () => drawBenBack(backPose(walk(0.2), 0.2, {running: 0, aim: 1, kick: 1}), {flashK: 1}));
  at(1100, 680, 0.8, () => drawBen(0, 0, 1, lowReady(walk(0.05)), {}));
  g.restore();
}
