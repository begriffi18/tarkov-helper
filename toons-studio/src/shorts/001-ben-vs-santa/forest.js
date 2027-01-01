// The second half: Ben runs for the forest in Santa's gear and meets three more scavs.
import {g} from '../../lib/draw.js';
import {mixQ, ik2} from '../../characters/ben.js';
import {backPose, drawBenBack} from '../../characters/ben-back.js';
import {walk, run} from '../../characters/skeleton.js';
import {rig, keyed, holdAkm, lowReadyGun} from '../../characters/rig.js';
import {scavDeath, scavPitch, scavCrawl, scavSlide} from '../../characters/scav-death.js';
import {drawScav, scavHat, scavScale, axe, wounds} from '../../characters/scavs.js';
import {akm, akmMag, gunPoint, AKM} from '../../lib/guns.js';
import {clamp, lerp, sg, ease} from '../../lib/fx.js';
import {actor, bloodSpray, bloodDrops, bloodPool, dust, streak, muzzle, smoke, soak, flecks, hazed} from '../../lib/war.js';
import {setCam, scene, ground, scrOf, proj, rnd} from '../../sets/village.js';
import {place, makeTrack, TREES, notInGap, trunk, fallenLog, ARENA, outsideArena, AX, AZ} from '../../sets/forest.js';
import {RUN, WALK, benRun, benWalk, shooting, soldier, casing, backBlood} from './cast.js';

// When each scene starts, counted from the moment he leaves the village.
const TREES_AT = 6.2, COVER = TREES_AT + 4.1, DUEL = COVER + 4.7, RUSH = DUEL + 3.4, OUT = RUSH + 6.8;
const GEAR = {hat: true, beard: true, bag: true, bloody: true};

// The sack turns with his back.
const packed = (q, lean = q.lean || 0) => {
  const c = Math.cos(lean), s = Math.sin(lean);
  return {...q, bagAt: [q.neck[0] - 72 * c - 58 * s, q.neck[1] - 72 * s + 58 * c, lean * 0.9 + 0.05]};
};
const ben = (q, extra, f) => soldier(q, {...GEAR, ...f}, extra, 2);
const since = (t, times) => t - (times.filter((a) => a <= t).pop() ?? -9);
const kickAt = (t, times, len = 0.1) => clamp(1 - since(t, times) / len);
// A scav in the world, with his bullet wounds. hitAt is seconds since he was hit.
function scav(kind, q, {hit = -1, left = false, hatOff, wide, item, hits, dead = hit > 1.1, headHit = 0} = {}) {
  actor(() => drawScav(kind, q, {hatOff, wide, dead}, {flip: left, item}), () => {
    wounds(q, hit, left ? -1 : 1, scavScale(kind), hits);
    if (headHit > 0) { const k = scavScale(kind); soak(k * (q.head[0] - 6), k * (q.head[1] - 14), 19 * headHit, 1, 77); flecks(k * q.head[0], k * q.head[1], 30, 18 * headHit, 78); }
  });
}
// A hat that has been shot off. from and to are [x, y, z], age runs in seconds.
const flyingHat = (kind, from, to, age) => {
  const p = clamp(age / 0.75), x = lerp(from[0], to[0], p), z = lerp(from[2], to[2], p);
  return {x, z, bias: -0.3, fn: () => {
    const at = proj([x, lerp(from[1], 0.1, p * p) + Math.sin(p * Math.PI) * 0.3, z]);
    if (!at) return;
    const s = at.k * 1.8 / 420;
    g.save(); g.translate(at.x, at.y); g.scale(s, s); g.rotate(p * Math.PI * 2); g.translate(0, 20);
    scavHat(kind);
    g.restore();
  }};
};
// The rounds that hit someone standing at [x, z]. dir is the way they push him.
const rounds = (x, z, dir, times, seed) => times.map((at, i) => ({at, shot: {from: [x + dir * 0.05, [1.12, 1.28, 1.42, 1.0][i % 4], z - 0.08], dir, n: 44, seed: seed + i * 17, power: 1}}));
const landed = (t, list) => list.map((r) => bloodDrops(t - r.at, r.shot));
const spraying = (t, list) => { for (const r of list) bloodSpray(t - r.at, r.shot); };

/* ---- 1. Up the path, seen from behind ---- */
const pathTrack = makeTrack((t) => 1 - ease(sg(t, 2.5, 2.9)) + ease(sg(t, 4.55, 5)), TREES_AT, 1);
const S1 = [-0.55, 18.5], S1_HIT = 3.75, S1_SHOTS = [3.12, 3.22, 3.32], PATH_SHOTS = [3.5, 3.6, 3.7, 4.05, 4.15, 4.25], S1_HITS = rounds(...S1, -1, [S1_HIT, 4.2, 4.3], 71);
// by the later rounds he is already going down
[[0.05, 1.15], [-0.3, 0.95], [-0.36, 0.8]].forEach(([dx, y], i) => { S1_HITS[i].shot.from = [S1[0] + dx, y, S1[1] - 0.08]; });
function upThePath(u, W3) {
  const [s, step] = pathTrack(u), [x, z] = place(s), k = 1 - ease(sg(u, 2.5, 2.9)) + ease(sg(u, 4.55, 5));
  const pose = k <= 0 ? walk(step) : k >= 1 ? run(step) : mixQ(walk(step), run(step), k);
  const [cx, cz] = place(s - 4.5), yaw = Math.atan2(x - cx, z - cz) - 0.06, kick = kickAt(u, PATH_SHOTS), aim = ease(sg(u, 2.8, 3.2)) - ease(sg(u, 4.4, 4.8));
  setCam(x - 0.3 * Math.cos(yaw) + kick * 0.02, 1.15, z + 0.3 * Math.sin(yaw), Math.hypot(x - cx, z - cz), 0.13, yaw);
  const b = backPose(pose, step, {pitch: 0.13, running: clamp(k), aim, kick});
  // the scav runs out from behind the house and opens fire
  const hit = u - S1_HIT, sx = S1[0] - Math.max(0, 2.9 - u) * RUN, sk = kickAt(u, S1_SHOTS), raise = ease(sg(u, 2.8, 3.05));
  let q = raise < 1 ? mixQ(benRun(u + 0.2), shooting(), raise) : shooting(sk);
  q = raise < 1 ? holdAkm(q, {p: [lerp(q.neck[0] + 38, 78, raise), lerp(q.neck[1] + 92, -274, raise)], ang: lerp(0.42, -0.04, raise)}) : q;
  if (hit > 0) { q = scavDeath(hit, {from: q, flat: ease(sg(hit, 0.8, 1.15))}); delete q.held; }
  const gunDrop = sg(hit, 0, 0.45);
  scene([...W3, ...TREES, ...landed(u, S1_HITS), bloodPool(S1[0] - 0.75, S1[1] - 0.12, Math.pow(sg(hit, 0.9, 5), 0.6), 0.85, 23),
    ...(u > 1.2 ? [ground(sx, S1[1], () => scav('worker', q, {hit, wide: hit > 0, hatOff: hit > 0.05}))] : []),
    ...(hit > 0.05 ? [flyingHat('worker', [S1[0], 1.75, S1[1]], [S1[0] - 1.9, 0, S1[1] - 0.5], hit - 0.05)] : []),
    ...(hit > 0 ? [ground(S1[0] + 0.3 + gunDrop * 0.3, S1[1] - 0.35, () => actor(() => akm({p: [0, lerp(-260, -16, gunDrop * gunDrop)], ang: Math.sin(gunDrop * Math.PI) * 0.8 + 0.04})))] : []),
    ground(x, z, () => actor(() => drawBenBack(b, {hat: true, sack: true, stain: backBlood(b)})))], (o) => notInGap(o) && !(o.z > 12.5 && o.z < S1[1] + 0.2 && Math.abs(o.x - lerp(1.1, S1[0], (o.z - 12.5) / 6)) < 1.5));
  spraying(u, S1_HITS);
  const from = scrOf(x, z, ...gunPoint(b.gun, AKM.muzzle)), sm = scrOf(S1[0], S1[1], 210, -280), chest = scrOf(S1[0], S1[1], 0, -270);
  const near = place(pathTrack(3.2)[0]), own = [[-0.7, -0.4], [0.75, -0.2], [-0.95, 0.5]].map(([dx, dz]) => scrOf(near[0] + dx, near[1] + dz, 0, 0));
  S1_SHOTS.forEach((at, i) => dust(...own[i], sg(u, at + 0.08, at + 0.7), 1.3, i * 5));
  PATH_SHOTS.forEach((at, i) => { if (i < 2 || i === 3) dust(chest[0] - 70 - i * 26, chest[1] + 88 - i * 12, sg(u, at + 0.06, at + 0.6), 0.6, i); });
  return () => {
    S1_SHOTS.forEach((at, i) => streak(sm, own[i], (u - at) / 0.12));
    PATH_SHOTS.forEach((at, i) => streak(from, i === 2 ? chest : i > 3 ? scrAt(...S1_HITS[i - 3].shot.from) : [chest[0] - 70 - i * 26, chest[1] + 80], (u - at) / 0.05));
    muzzle(...sm, hit < 0 ? sk : 0, 0.42, 3);
    if (kick > 0.25) { g.save(); g.translate(from[0] * 2, 0); g.scale(-1, 1); muzzle(...from, kick, 0.9, Math.round(u * 60)); g.restore(); }
  };
}

const scrAt = (x, y, z) => { const p = proj([x, y, z]); return p ? [p.x, p.y] : [-999, -999]; };

/* ---- 2. Through the trees under fire, then a slide into cover ---- */
const LOG = AX - 4, COVX = LOG - 1.2, SLIDE_AT = 3.25, GRAZE = 2.35;
const log = () => fallenLog(LOG, AZ - 0.55, 0.5, 4.2);
const CROUCH = {hip: [-26, -118], lean: 0.36, nod: 0.02, anN: [-100, -22], anF: [40, -22], ftN: 0.55, ftF: 0, hN: [60, 60], hF: [90, 40]};
// pale mist between the trees, so whoever stands in front of it reads clearly
const mist = {x: AX, z: AZ + 2.55, bias: 0, fn: () => {
  const c = g.createLinearGradient(0, 0, 0, 470);
  c.addColorStop(0, 'rgba(196,206,204,.2)');
  c.addColorStop(0.62, 'rgba(206,214,208,.36)');
  c.addColorStop(1, 'rgba(206,214,208,0)');
  g.fillStyle = c;
  g.fillRect(0, 0, 1280, 470);
}};
const base = (W3) => [...W3, ...ARENA, mist, log(), smoke(AX - 17, 1, AZ + 24, 2, {size: 1.3, seed: 0.4, dark: 0.35})];
// near misses: time, how far ahead of him, height, how far behind him
const NEAR = [[0.35, 0, 2.25, 1], [0.8, 0.9, 0, -0.7], [1.25, 0, 2.05, 1], [1.7, 1.1, 0, -0.9], [2.85, 0, 2.2, 1], [3.3, 0.7, 0, -0.8]];
// the hit costs him a step
const stumble = (u) => u - 0.17 * ease(sg(u, GRAZE, GRAZE + 0.42));
const benShot = [{at: GRAZE, shot: {from: [0, 1.16, AZ - 0.32], dir: 1, n: 40, seed: 141, power: 0.6}}, {at: GRAZE, shot: {from: [0, 1.2, AZ - 0.32], dir: -1, n: 30, seed: 171, power: 0.9}}];
function throughTrees(u, W3) {
  const glide = 0.6, v = clamp(u - SLIDE_AT, 0, glide), start = COVX - RUN * (stumble(SLIDE_AT) + glide / 2), at = (a) => start + RUN * stumble(Math.min(a, SLIDE_AT));
  const x = at(u) + RUN * (v - v * v / (2 * glide)), down = ease(sg(u, SLIDE_AT - 0.05, SLIDE_AT + 0.3));
  // the graze throws his shoulder back, and he runs on
  const hurt = clamp((u - GRAZE) / 0.07) * (1 - ease(sg(u, GRAZE + 0.16, GRAZE + 0.75)));
  let q = benRun(stumble(u));
  q.neck = [q.neck[0] - 52 * hurt, q.neck[1] + 16 * hurt];
  q.head = [q.head[0] - 82 * hurt, q.head[1] + 28 * hurt];
  q.tilt -= 0.62 * hurt;
  for (const j of ['shN', 'shF']) q[j] = [q[j][0] - 52 * hurt, q[j][1] + 16 * hurt];
  let lean = lerp(0.33, -0.04, hurt);
  if (down > 0) { q = mixQ(q, rig(CROUCH), down); lean = lerp(0.33, CROUCH.lean, down); }
  const low = lowReadyGun(q);
  q = packed(holdAkm(q, {p: [low.p[0] + 8, low.p[1] - 14], ang: lerp(lerp(0.2, -0.45, hurt), -0.2, down)}), lean);
  const jolt = kickAt(u, [GRAZE], 0.22) * Math.sin(u * 90) * 0.05;
  setCam(x + lerp(1.1, 0.7, down) + jolt, 1.12 + jolt * 0.6, AZ, lerp(5.4, 4.7, sg(u, 1, 3.9)), 0.075, 0);
  for (const s of benShot) s.shot.from[0] = at(GRAZE) + 0.02;
  scene([...base(W3), ...landed(u, benShot), ground(x, AZ, () => ben(q, {hurt: 0.75 * sg(u, GRAZE, GRAZE + 0.05) + 0.25 * sg(u, GRAZE, GRAZE + 0.8)}, {wide: hurt > 0.5, grit: hurt > 0}))], outsideArena);
  spraying(u, benShot);
  const marks = NEAR.map(([a, dx, h, dz]) => [a, h, ...(scrAt(at(a) + dx, h, AZ + dz))]);
  for (const [a, h, mx, my] of marks) if (!h) dust(mx, my, sg(u, a + 0.1, a + 0.75), h ? 0.8 : 1.3, a * 13);
  if (u > SLIDE_AT) for (let i = 0; i < 4; i++) { const p = scrOf(at(9) + i * 0.32, AZ, 40, 0); dust(p[0], p[1], sg(u, SLIDE_AT + 0.08 + i * 0.09, SLIDE_AT + 0.8 + i * 0.09), 0.9, i); }
  return () => {
    for (const [a, h, mx, my] of marks) streak([1330, h ? my + 26 : 300], h ? [-90, my - 14] : [mx, my], sg(u, a, a + (h ? 0.17 : 0.13)));
    streak([1330, 270], scrOf(at(u), AZ, -10, -290), sg(u, GRAZE - 0.08, GRAZE + 0.02));
  };
}

/* ---- 3. Behind the log: bullets chew the wood while he reloads ---- */
const CHIPS = [0.15, 0.27, 0.39, 1.35, 1.47, 2.5, 2.62, 2.74], COVER_SHOTS = [3.72, 3.82, 3.92, 4.3, 4.4, 4.5];
const RELOAD = {
  // where the far hand goes: the gun's magazine, then his belt, then back
  off: 0.95, out: 1.2, belt: 1.6, back: 2.02, seat: 2.12, rack: 2.4, slam: 2.62, done: 2.85,
};
function reloading(u) {
  const R = RELOAD, flinch = kickAt(u, CHIPS, 0.22), q = rig({...CROUCH, nod: 0.06 + flinch * 0.22, lean: CROUCH.lean + flinch * 0.05 + 0.012 * Math.sin(u * 7)});
  const bump = kickAt(u, [R.out, R.seat, R.slam], 0.14);
  const gun = {p: [q.neck[0] + 50, q.neck[1] + 74 - bump * 7], ang: lerp(-0.2, -0.42, ease(sg(u, 0.6, 0.95)) - ease(sg(u, 2.7, 3))) + bump * 0.05, noMag: u > R.out && u < R.back + 0.04};
  const mag = gunPoint(gun, [36, 46]), hold = gunPoint(gun, [64, 20]), belt = [q.hip[0] + 34, q.hip[1] - 4];
  const hand = keyed([[0, {p: hold}], [0.7, {p: hold}], [R.off, {p: mag}], [R.out, {p: [mag[0] + 14, mag[1] + 34]}], [R.belt, {p: belt}], [R.belt + 0.12, {p: belt}], [R.back, {p: [mag[0] + 4, mag[1] + 14]}], [R.seat, {p: mag}], [R.rack, {p: hold}]], u).p;
  const grip = gunPoint(gun, [-8, 26]), bolt = gunPoint(gun, [26, -10]), pulled = gunPoint(gun, [-4, -12]);
  const near = keyed([[0, {p: grip}], [R.seat + 0.06, {p: grip}], [R.rack, {p: bolt}], [R.rack + 0.13, {p: pulled}], [R.slam, {p: bolt}], [R.done, {p: grip}]], u).p;
  [q.elF, q.wrF] = ik2(q.shF, hand, 66, 60, -1);
  [q.elN, q.wrN] = ik2(q.shN, [near[0] - 10, near[1]], 66, 60, -1);
  Object.assign(q, {held: gun, hdF: [0.6, -1], hdN: [1, -0.1], openN: false, openF: false});
  const item = () => {
    if (u > R.out) { // the empty one drops and stays on the ground
      const a = u - R.out, y = Math.min(mag[1] + 20 + 900 * a * a, -8);
      akmMag([mag[0] + 12 + Math.min(a, 0.45) * 40, y], Math.min(a, 0.45) * 3.3);
    }
    if (u > R.belt + 0.05 && u < R.back + 0.04) akmMag([q.wrF[0] + 6, q.wrF[1] - 16], gun.ang + 0.1);
  };
  return {q, item};
}
function inCover(u, W3) {
  const up = ease(sg(u, 3.15, 3.55)), kick = kickAt(u, COVER_SHOTS);
  setCam(lerp(COVX + 0.55, COVX + 1, up) + kick * 0.03, lerp(0.86, 1.1, up), AZ, lerp(3.5, 4.4, up), 0.07, 0.03 * u / 4.7);
  const r = reloading(u);
  let q = r.q;
  if (up > 0) {
    const s = shooting(kick), raised = mixQ(q, s, up);
    q = holdAkm(raised, {p: [lerp(q.held.p[0], s.held.p[0], up), lerp(q.held.p[1], s.held.p[1], up)], ang: lerp(q.held.ang, s.held.ang, up)}, [1, -0.1], [1, -0.1]);
  }
  q = packed(q, lerp(CROUCH.lean, 0.2, up));
  scene([...base(W3), ground(COVX, AZ, () => ben(q, {hurt: 1, item: r.item}, {grit: u > 3.2 || kickAt(u, CHIPS, 0.25) > 0, angry: u > 3}))], outsideArena);
  CHIPS.forEach((at, i) => {
    const p = proj([LOG + 0.34, 0.62 + (i % 3) * 0.16, AZ - 0.5]), a = u - at;
    if (!p) return;
    dust(p.x, p.y, a / 0.55, 0.9, i * 3);
    if (a > 0 && a < 0.6) for (let j = 0; j < 9; j++) { // splinters
      g.save(); g.translate(p.x + (rnd(i * 9 + j) - 0.62) * 520 * a, p.y - (120 + rnd(i * 5 + j * 3) * 330) * a + 780 * a * a); g.rotate(a * 15 + j);
      g.fillStyle = j % 2 ? '#c49a68' : '#7d5c3c'; g.fillRect(-7, -1.6, 14, 3.2); g.restore();
    }
  });
  COVER_SHOTS.forEach((at, i) => casing(COVX, AZ, u - at, 1, i));
  const m = scrOf(COVX, AZ, ...gunPoint(q.held, AKM.muzzle));
  return () => {
    CHIPS.forEach((at, i) => { const p = proj([LOG + 0.34, 0.62 + (i % 3) * 0.16, AZ - 0.5]); if (p) streak([1330, 180 + i * 12], [p.x, p.y], sg(u, at - 0.09, at + 0.02)); });
    COVER_SHOTS.forEach((at, i) => streak(m, [1340, m[1] - 14 + i * 6], (u - at) / 0.09));
    muzzle(...m, kick, 1, Math.round(u * 60));
  };
}

// Blood thrown against something upright: a dense middle, thinning drops, and a few runs.
function splatter(x, y, r, k, seed) {
  if (k <= 0) return;
  for (let i = 0; i < 46; i++) {
    const a = rnd(seed + i * 1.3) * 6.283, d = rnd(seed + i * 2.7) ** 1.7 * r * k, s = r * (0.05 + 0.2 * (1 - d / r) * rnd(seed + i * 3.9));
    g.fillStyle = i % 4 ? '#6a0c0c' : '#8a1212';
    g.beginPath(); g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d * 1.15, s * 1.4, s, a, 0, 7); g.fill();
  }
  g.strokeStyle = '#5c0a0a'; g.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const dx = (rnd(seed + i * 8.3) - 0.5) * r; g.lineWidth = r * (0.04 + rnd(i + seed) * 0.05); g.beginPath(); g.moveTo(x + dx, y); g.lineTo(x + dx, y + r * k * (0.5 + rnd(seed + i * 5.9) * 1.1)); g.stroke(); }
}

/* ---- 4. The masked scav at his tree ---- */
const MX = AX + 5, MZ = AZ + 0.1, TREE = MX + 0.46, M_SHOTS = [0.22, 0.32, 0.42, 0.52], M_HITS = rounds(MX, MZ, 1, [0.95, 1.05, 1.3], 211);
function atTheTree(u, W3) {
  const hit = u - 0.95, kick = hit < 0 ? kickAt(u, M_SHOTS) : 0, thud = kickAt(u, [0.99, 0.95 + 1.62], 0.1);
  setCam(MX - lerp(0.35, 0.1, ease(sg(u, 0, 3.4))) + thud * 0.03, lerp(1.12, 0.78, ease(sg(u, 1.6, 2.9))), AZ, lerp(4.3, 3.4, ease(sg(u, 0.9, 3.2))), 0.06, 0.04);
  const from = shooting(kick, Math.sin(u * 9) * 0.3), q = hit > 0 ? scavSlide(hit, {from}) : from;
  // blood thrown on the bark, and the smear he leaves as he slides
  const back = -(q.neck[1] + 34) * 1.8 / 420 - 0.3, tree = [];
  tree.push(trunk(TREE, AZ + 0.34, 0.36, 7, (p, k) => {
    if (hit < 0) return;
    const y = (h) => p.y - h * k;
    M_HITS.forEach((r, i) => splatter(p.x - (0.1 - i * 0.06) * k, y(1.4 - i * 0.13), 0.24 * k, sg(u, r.at, r.at + 0.06), 31 + i * 40));
    if (back < 0.85) for (let i = 0; i < 13; i++) { // the smear: many thin streaks that start and stop unevenly
      const x0 = p.x + (-0.19 + i * 0.019 + rnd(i * 3.1) * 0.012) * k, top = 1.34 - rnd(i * 1.7) * 0.2, low = Math.min(top - 0.05, back + rnd(i * 2.9) * 0.28);
      g.strokeStyle = i % 3 ? 'rgba(86,8,8,.62)' : 'rgba(56,5,5,.72)'; g.lineCap = 'round'; g.lineWidth = (0.012 + rnd(i * 4.3) * 0.026) * k;
      g.beginPath(); g.moveTo(x0, y(top)); g.quadraticCurveTo(x0 + (rnd(i) - 0.5) * 0.05 * k, y((top + low) / 2), x0 + 0.01 * k, y(low)); g.stroke();
    }
  }));
  const gunDrop = sg(hit, 0.06, 0.5);
  scene([...base(W3), ...tree, ...landed(u, M_HITS), bloodPool(MX + 0.1, MZ - 0.16, Math.pow(sg(hit, 1.5, 6), 0.55), 0.8, 37),
    ground(MX, MZ, () => scav('masked', q, {hit, left: true, wide: hit > 0, hits: [[0, 0.42, 10, 24], [0.1, 0.2, 8, 20], [0.35, 0.02, 6, 22]]})),
    ...(hit > 0.06 ? [ground(MX - 0.35 - gunDrop * 0.35, MZ - 0.3, () => actor(() => { g.scale(-1, 1); akm({p: [0, lerp(-250, -16, gunDrop * gunDrop)], ang: lerp(0, 0.05, gunDrop) + Math.sin(gunDrop * Math.PI) * 0.7}); }))] : [])], outsideArena);
  spraying(u, M_HITS);
  const m = scrOf(MX, MZ, -215 * 0.99, -279), chest = scrOf(MX, MZ, 0, -285);
  M_SHOTS.forEach((at, i) => { if (hit < 0) casing(MX, MZ, u - at, -1, i); });
  dust(chest[0] + 150, chest[1] - 120, sg(u, 0.72, 1.2), 0.9, 4);
  return () => {
    M_SHOTS.forEach((at, i) => streak(m, [-60, m[1] + 20 + i * 8], (u - at) / 0.09));
    streak([-60, chest[1] - 60], [chest[0] + 150, chest[1] - 120], sg(u, 0.64, 0.74));
    for (const r of M_HITS) streak([-60, chest[1] + 10], chest, sg(u, r.at - 0.08, r.at));
    if (kick > 0.25) { g.save(); g.translate(m[0] * 2, 0); g.scale(-1, 1); muzzle(...m, kick, 1, Math.round(u * 60)); g.restore(); }
  };
}

/* ---- 5. The axe man ---- */
const BX5 = COVX - 0.5, BACK = 0.35, CX = BX5 - 2.65, TURN = 1.0, STRUCK = 1.34, R_SHOTS = [1.31, 1.41, 1.52, 1.65];
const CRAWL = 0.92, SLIDES = 0.42, PULLS = 4, REACH = 4.45, LAST = 5.05, SIZE = scavScale('butcher') * 1.8 / 420;
// each round leaves him where his body is when it lands
const C_HITS = rounds(0, 0, -1, [1.34, 1.44, 1.68], 307);
[[0.08, 1.16], [0.14, 1.2], [0.42, 0.92]].forEach(([dx, y], i) => { C_HITS[i].shot.from = [CX + dx, y, AZ - 0.1]; });
// a pull, a rest, a pull
const crawled = (hit) => { const n = clamp((hit - 1.35) / 1.95) * PULLS, i = Math.floor(n); return (i + ease(clamp((n - i) / 0.7))) / PULLS; };
const smear = (cx) => { const out = []; for (let i = 0; i < 19; i++) { const px = CX + 0.62 + i * 0.075; if (px < cx + 0.62) out.push(bloodPool(px, AZ - 0.12 + (rnd(i) - 0.5) * 0.09, 1, 0.17 + rnd(i * 3) * 0.13, 50 + i)); } return out; };
const bodyAt = CX + SLIDES + CRAWL, corpse = scavCrawl(0, 0), HEAD = [bodyAt + corpse.head[0] * SIZE, -corpse.head[1] * SIZE, AZ - 0.08];
const headPool = (k) => bloodPool(HEAD[0] - 0.08, AZ - 0.1, k, 0.8, 61);
function theAxeMan(u, W3) {
  const hit = u - STRUCK, kick = Math.max(kickAt(u, R_SHOTS), kickAt(u, [LAST], 0.14)), dead = u >= LAST, crawl = crawled(hit);
  const cx = CX - Math.max(0, -hit) * RUN + SLIDES * ease(sg(hit, 0, 0.7)) + CRAWL * crawl;
  // Ben gives ground while the man falls, one step back
  const back = ease(sg(u, 2.3, 2.75)), bx = BX5 + BACK * back;
  setCam(lerp(BX5 - 1.05, BX5 - 0.8, ease(sg(u, 0, 2))) + kick * 0.03, lerp(1.1, 0.82, ease(sg(u, 2.4, 4))), AZ, lerp(5.6, 4.1, ease(sg(u, 0.4, 4.6))), 0.08, lerp(0.05, -0.05, sg(u, 0, 7.4)));
  // the scav
  const raise = ease(sg(u, 0.75, 1.1)), charging = (a) => {
    const r = benRun(a + 0.1);
    [r.elN, r.wrN] = ik2(r.shN, [r.shN[0] + lerp(48, 14, raise), r.shN[1] + lerp(-34, -108, raise)], 66, 60, -1); // axe goes up over his head
    r.openN = false;
    return r;
  };
  let q;
  if (hit < 0) q = charging(u);
  else if (hit < 1.35) q = scavPitch(hit, {from: charging(STRUCK)});
  else {
    const lift = dead ? 1 - ease(sg(u, LAST, LAST + 0.09)) : ease(sg(hit, 1.25, 1.6));
    q = scavCrawl(crawl * PULLS, lift);
    if (hit < 1.6) q = mixQ(scavPitch(1.35), q, ease(sg(hit, 1.35, 1.6)));
    if (crawl >= 1) { // his hand closes on Ben's boot, then goes slack
      const r = ease(sg(u, REACH, REACH + 0.25)) * (1 - ease(sg(u, LAST, LAST + 0.2)));
      const foot = [(bx - 0.36 - cx) / SIZE, -20];
      [q.elN, q.wrN] = ik2(q.shN, [lerp(q.shN[0] + 78, foot[0], r), lerp(q.shN[1] + 54, foot[1], r)], 66, 60, -1);
      q.hdN = [1, 0.12];
      q.openN = r < 0.95;
    }
    const jolt = kickAt(u, [LAST], 0.12);
    q.head = [q.head[0] + jolt * 10, q.head[1] + jolt * 9];
  }
  const held = charging(Math.min(u, STRUCK)), axeAt = [held.wrN[0] + 8, held.wrN[1] - 6], axeAng = lerp(0.5, -0.5, raise);
  // Ben spins round, fires, steps back, then finishes it
  const side = Math.cos(clamp((u - TURN) / 0.12) * Math.PI), done = ease(sg(u, 5.95, 6.35)), aimDown = ease(sg(u, 3.7, 4.35)) * (1 - ease(sg(u, 5.6, 6)));
  const settle = ease(sg(u, 2.25, 2.75));
  // he scans the trees, hears him, and his head comes round before his body does
  const idle = 1 - ease(sg(u, TURN - 0.2, TURN)), hears = ease(sg(u, TURN - 0.24, TURN - 0.06)) * (1 - ease(sg(u, TURN, TURN + 0.12)));
  let b = mixQ(shooting(u < 3 ? kick : 0), benWalk(0.06 + BACK / WALK * (1 - back)), settle);
  for (const k of ['held', 'hdN', 'hdF']) delete b[k];
  const low = lowReadyGun(b), high = ease(sg(u, TURN - 0.1, TURN + 0.1)), hip = {p: [70 - kick * 14, lerp(-290, -264, high)], ang: 0.02 - kick * 0.14 + 0.09 * Math.sin(u * 3.2) * idle};
  const p = [b.neck[0] + 26, b.neck[1] + 62], aim = Math.atan2(-HEAD[1] / 0.0042857 - p[1], (bx - HEAD[0]) / 0.0042857 - p[0]);
  const down = {p: [p[0] - kick * 6, p[1] - kick * 12], ang: aim - kick * 0.14};
  const pick = (i) => lerp(lerp(hip.p[i], low.p[i], settle), down.p[i], aimDown);
  b = packed(holdAkm(b, {p: [pick(0), pick(1)], ang: lerp(lerp(hip.ang, low.ang, settle), down.ang, aimDown)}, [0.9, 0.1], [0.95, 0.1]), lerp(0.2, 0.04, settle));
  const breath = Math.sin(u * 5.5) * (0.6 + 0.6 * settle);
  for (const k of ['neck', 'head', 'shN', 'shF', 'elN', 'elF', 'wrN', 'wrF']) b[k] = [b[k][0], b[k][1] + breath * 1.6];
  b.held = {...b.held, p: [b.held.p[0], b.held.p[1] + breath * 1.6]};
  b.tilt = (b.tilt || 0) - 0.3 * hears + 0.05 * Math.sin(u * 3.2) * idle;
  b.head = [b.head[0] - 15 * hears, b.head[1] - 3 * hears];
  const look = ease(sg(u, 2.4, 2.8)) * (1 - done);
  b.tilt = (b.tilt || 0) + look * 0.36;
  b.head = [b.head[0] + look * 8, b.head[1] + look * 6];
  const last = [{at: LAST + 0.02, shot: {from: HEAD, dir: 1, n: 64, seed: 401, power: 0.62}}];
  const f = sg(hit, 0, 0.5);
  scene([...base(W3), ...(hit > 0.9 ? smear(cx) : []), ...landed(u, C_HITS), ...landed(u, last), headPool(Math.pow(sg(u, LAST + 0.05, LAST + 4), 0.5)),
    ...(hit < 0 ? [] : [ground(CX - f * 0.7, AZ - 0.45 * f, () => { const s = lerp(SIZE / 0.0042857, 1, f); g.scale(s, s); axe([axeAt[0] * (1 - f), lerp(axeAt[1], -14, f * f)], lerp(-0.5, -1.62, f) - Math.sin(f * 3.14) * 2); })]),
    ground(cx, AZ, () => scav('butcher', q, {hit, dead, headHit: ease(sg(u, LAST + 0.01, LAST + 0.05)), wide: hit > 0 && !dead, hatOff: hit > 0.3, item: hit < 0 ? () => axe(axeAt, axeAng) : null})),
    ...(hit > 0.3 ? [flyingHat('butcher', ...HAT_PATH, hit - 0.3)] : []),
    ground(bx, AZ + 0.05, () => { g.scale(Math.max(0.55, Math.abs(side)), 1); ben(b, {hurt: 1, flip: side < 0}, {angry: u > TURN && u < 2.6, grit: u > TURN && u < 2.4}); })], outsideArena);
  spraying(u, C_HITS);
  spraying(u, last);
  R_SHOTS.concat(LAST).forEach((at, i) => casing(bx, AZ, u - at, -1, i));
  const gp = gunPoint(b.held, AKM.muzzle), m = scrOf(bx, AZ, -gp[0], gp[1]);
  dust(...scrOf(cx + 0.5, AZ - 0.1, 0, -4), sg(hit, 0.85, 1.5), 1.2, 9);
  dust(...scrOf(HEAD[0], AZ - 0.15, 0, -2), sg(u, LAST + 0.02, LAST + 0.6), 1.1, 5);
  return () => {
    R_SHOTS.forEach((at, i) => { const w = C_HITS[Math.min(i, 2)].shot.from; streak(m, scrAt(...w), (u - at) / 0.03); });
    streak(m, scrAt(...HEAD), (u - LAST) / 0.03);
    if (kick > 0.25) { g.save(); g.translate(...m); g.scale(-1, 1); g.rotate(b.held.ang); muzzle(0, 0, kick, 0.9, Math.round(u * 60)); g.restore(); }
  };
}
const HAT_PATH = [[CX + 0.4, 1.5, AZ - 0.2], [CX + 0.1, 0, AZ - 0.75]];

/* ---- 6. He walks off into the trees and leaves the bodies behind ---- */
const LANE = BX5 - 0.25, DRIFT = 0.3, COVERED = 4.75;
const laneX = (z) => LANE + DRIFT * (z - AZ - 1.1);
const lane = (o) => outsideArena(o) && !(Math.abs(o.x - laneX(o.z)) < 1.4 && o.z > AZ + 2 && o.z < AZ + 19);
// the tree he disappears behind
const lastTree = trunk(BX5 + 1.47, AZ + 6, 0.36, 9);
function gone(u, W3, len) {
  const z = AZ + 1.1 + u * WALK, x = laneX(z), step = u * 1.95, out = ease(u / len), far = sg(z, AZ + 2, AZ + 9);
  setCam(BX5 - 0.55, lerp(0.85, 0.8, out), AZ, lerp(4.4, 4, out), 0.09, 0);
  const b = backPose(walk(step), step, {pitch: 0.12, running: 0}), drips = [];
  b.head = [b.head[0], b.head[1] + 5];
  for (let i = 0; i < 22; i++) { const d = AZ + 1 + i * 0.5; if (d < z) drips.push(bloodPool(laneX(d) - 0.2 + rnd(i) * 0.16, d, 1, 0.035 + rnd(i * 3) * 0.05, i)); }
  // The mist hangs in front of the trees. He and the last tree are drawn over it, and fade by their own distance.
  const over = {x: AX, z: AZ + 2.5, bias: 0, fn: () => {
    if (u < COVERED) ground(x, z, () => actor(() => drawBenBack(b, {hat: true, sack: true, stain: () => { backBlood(b)(); soak(b.elL[0] * 0.6 + b.shL[0] * 0.4, b.elL[1] * 0.6 + b.shL[1] * 0.4, 17, 1, 12); }}), () => { g.fillStyle = `rgba(196,206,204,${0.36 * far})`; g.fillRect(-300, -700, 600, 800); })).fn();
    hazed(() => lastTree.fn(), 0.3);
  }};
  scene([...base(W3).filter((o) => o.z < AZ + 2 || o === mist || lane(o)), ...drips, ...smear(bodyAt), ...landed(9, C_HITS), headPool(1 + out * 0.15), over,
    ground(CX - 0.7, AZ - 0.45, () => axe([0, -14], -1.62)), flyingHat('butcher', ...HAT_PATH, 9),
    ground(bodyAt, AZ, () => scav('butcher', scavCrawl(0, 0), {hit: 9, hatOff: true, headHit: 1}))], lane);
  return () => {};
}

// Draws the scene and returns what glows on top of the graded picture.
export function drawForest(t, W3, len) {
  if (t < TREES_AT) return upThePath(t, W3);
  if (t < COVER) return throughTrees(t - TREES_AT, W3);
  if (t < DUEL) return inCover(t - COVER, W3);
  if (t < RUSH) return atTheTree(t - DUEL, W3);
  if (t < OUT) return theAxeMan(t - RUSH, W3);
  return gone(t - OUT, W3, len - OUT);
}

// Times the sound needs. Each list counts from the start of its own scene; AT counts from the village exit.
export const SOUND = {
  AT: {path: 0, trees: TREES_AT, cover: COVER, duel: DUEL, rush: RUSH, out: OUT},
  pathTrack, stumble, S1_HIT, S1_SHOTS, PATH_SHOTS, S1_HITS: S1_HITS.map((r) => r.at),
  NEAR, SLIDE_AT, GRAZE, CHIPS, RELOAD, COVER_SHOTS, M_SHOTS, M_HITS: M_HITS.map((r) => r.at),
  R_SHOTS, C_HITS: C_HITS.map((r) => r.at), STRUCK, PULLS, REACH, LAST, COVERED,
};
