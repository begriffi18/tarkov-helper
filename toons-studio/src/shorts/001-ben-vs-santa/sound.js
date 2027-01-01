// What you hear in Ben vs Santa, and when. Times come from the animation itself, so when a scene moves,
// restart the Studio and the sound moves with it. No voices and no music yet.
import * as S from './short.js';
import {SOUND as F} from './forest.js';
import {WALK, SANTA_RATE} from './cast.js';
import {cyclesPerSecond} from '../../characters/skeleton.js';
import {DEATH} from '../../characters/scav-death.js';
import * as fx from '../../lib/sfx.js';

// Times when a foot lands: phase(t) counts cycles, and a foot comes down every half cycle.
function steps(phase, from, to) {
  const out = [];
  for (let t = from; t < to; t += 1 / 480) if (Math.floor(phase(t) * 2) > Math.floor(phase(t - 1 / 480) * 2)) out.push(t);
  return out;
}

// add(time, samples, gain, pan): pan is -1 left to 1 right. echo is how much goes to the space around it.
export function cues(add) {
  fx.reseed(1225);
  const {rand} = fx, W = cyclesPerSecond('walk'), R = cyclesPerSecond('run');
  const walkTo = (at, phase, from, to, gain, pan, heavy = 0) => { for (const t of steps(phase, from, to)) { const p = typeof pan === 'function' ? pan(t) : pan, k = typeof gain === 'function' ? gain(t) : gain; add(at + t, fx.step(heavy), k * (0.85 + rand() * 0.3), p, 0.12); if (heavy && rand() < 0.7) add(at + t + 0.03, fx.rattle(2, 0.08), k * 0.22, p, 0.1); } };
  const ours = (t, pan = -0.2, k = 1) => { add(t, fx.shot(), 0.8 * k, pan, 0.55); add(t + 0.32 + rand() * 0.15, fx.casing(), 0.035 * k, pan, 0.1); };
  const theirs = (t, pan, k = 1) => add(t, fx.farShot(), 0.42 * k, pan, 0.8);
  const hit = (t, pan, k = 1) => add(t, fx.fleshHit(), 0.5 * k, pan, 0.15);
  const dirt = (t, pan, k = 1) => add(t, fx.dirtHit(), 0.34 * k, pan, 0.2);

  /* ---- beds ---- */
  const V = S.RUNOUT, deep = V + F.AT.trees, end = S.DUR;
  add(0, fx.shape(fx.wind(deep + 1, 380), [[0, 0.5], [1.2, 1], [3.4, 0.5], [deep, 0.5], [deep + 0.6, 0]]), 0.1, -0.15, 0);
  add(0, fx.shape(fx.wind(3.8, 900, 0.3), [[0, 0], [0.4, 0.5], [1.7, 1], [3.4, 0], [3.8, 0]]), 0.2, 0, 0.2); // the drop from the sky
  add(0, fx.shape(fx.fire(deep + 0.6), [[0, 0], [1.5, 0.3], [3.4, 0.75], [S.SEE, 1], [V, 0.9], [V + 3, 1.1], [deep, 0.7], [deep + 0.4, 0]]), 0.13, 0.35, 0.05);
  add(deep - 0.4, fx.shape(fx.wind(end - deep + 0.4, 640, 0.75), [[0, 0], [0.6, 0.75], [end - deep - 5, 0.8], [end - deep - 3, 1.15], [end - deep + 0.4, 1.15]]), 0.12, 0.1, 0);
  for (const [t, k, p] of [[0.6, 0.3, 0.5], [5.9, 0.2, -0.6], [12.3, 0.26, 0.4], [22.6, 0.22, -0.5], [30.4, 0.26, 0.5], [39.9, 0.13, 0.6], [53.6, 0.14, -0.4], [57.6, 0.24, 0.3]]) add(t, fx.boom(), k * 0.45, p, 0.3);

  /* ---- village ---- */
  add(2.1, fx.rummage(0.9), 0.12, 0, 0.1);
  for (let i = 0; i < 3; i++) {
    const at = S.LOOT + i * S.LOOT_EACH;
    add(at, fx.rummage(0.45), 0.24, 0.1, 0.12);
    add(at + 0.4, fx.cloth(0.3), 0.1, 0, 0.05);
    add(at + 1.04, fx.cloth(0.34), 0.12, -0.1, 0.05);
    add(at + 1.37, fx.rattle(3, 0.07), 0.16, -0.15, 0.1); // it drops into the pack
  }
  add(S.GRAB + 0.3, fx.cloth(0.25), 0.1, 0, 0.05);
  add(S.GRAB + 0.56, fx.rattle(4, 0.14), 0.26, 0.1, 0.12);
  walkTo(S.STROLL, (t) => t * W, 0, S.SEE - S.STROLL, 0.2, -0.05);
  [[0.5, 0.45], [1.2, 0.35], [1.9, 0.5]].forEach(([a, p]) => { const t = S.STROLL + a; add(t + 0.09, fx.flyby(), 0.4, p, 0.25); dirt(t + 0.16, p); theirs(t + 0.27, 0.7); });
  add(S.SEE + 0.06, fx.rattle(4, 0.16), 0.24, 0, 0.1);
  walkTo(S.SEE, (t) => t * SANTA_RATE, 0.6, S.GIVE - S.SEE, 0.24, 0.1);
  walkTo(S.GIVE, (t) => t * W, 0, 2.1, 0.17, -0.45);
  add(S.GIVE + 0.42, fx.cloth(0.4), 0.15, 0.45, 0.1);
  add(S.GIVE + 1.95, fx.boxDrop(), 0.34, 0.05, 0.12);
  add(S.GIVE + 2.68, fx.rattle(4, 0.2), 0.24, -0.45, 0.1);
  add(S.GIVE + 3.05, fx.metal(1.1), 0.2, -0.45, 0.1);
  S.MISS_AT.forEach((a, i) => { const t = S.T0 + a, [x, y] = S.MISS[i], p = x / 640 - 1; ours(t, -0.4); y < 300 ? add(t + 0.1, fx.woodHit(), 0.2, p, 0.5) : dirt(t + 0.1, p); });
  add(S.T0 + S.CLOSE[0] + 0.12, fx.breath(0.34, false), 0.11, 0, 0.02);
  for (const a of S.SNAP) ours(S.T0 + a, 0, 1.1);
  for (const a of [0, 0.09, 0.2]) { ours(S.HIT + a - 0.05, -0.35); hit(S.HIT + a, 0.4); }
  add(S.HIT + 0.24, fx.step(1), 0.2, 0.4, 0.1); add(S.HIT + 0.42, fx.step(1), 0.2, 0.45, 0.1);
  add(S.HIT + DEATH.sit, fx.bodyFall(), 0.5, 0.5, 0.18);
  add(S.HIT + DEATH.sit + 0.05, fx.rattle(5, 0.25), 0.16, 0.5, 0.12);
  // Santa's last breaths
  for (let k = 0; k < 2; k++) { const t = S.DOWN + k * Math.PI * 2 / 8.5; add(t, fx.breath(0.26, false), 0.13, 0.1, 0.05); add(t + 0.34, fx.breath(0.32), 0.17, 0.1, 0.05); add(t + 0.36, fx.wet(0.26), 0.06, 0.1, 0.02); }
  add(S.DOWN + 1.48, fx.breath(0.7), 0.17, 0.1, 0.08);
  walkTo(S.DOWN, (t) => t * 0.72 * W, 0, Math.min(1.8, 2.2 / WALK / 0.72), 0.17, (t) => -0.5 + t * 0.2);
  add(S.DOWN + 1.95, fx.cloth(0.35), 0.13, 0, 0.05);
  add(S.DOWN + 2.3, fx.rattle(4, 0.1), 0.26, 0, 0.1); add(S.DOWN + 2.34, fx.step(1), 0.16, 0, 0.1);
  // the robbery
  add(S.ROB + 0.3, fx.cloth(0.3), 0.16, 0.1, 0.05); add(S.ROB + 0.74, fx.cloth(0.2), 0.11, 0, 0.05);
  add(S.ROB + 1.32, fx.rip(0.17), 0.22, 0.1, 0.08); add(S.ROB + 1.58, fx.cloth(0.2), 0.1, 0, 0.05);
  add(S.ROB + 1.74, fx.cloth(0.25), 0.12, -0.1, 0.05); add(S.ROB + 2.02, fx.bodyFall(0.7), 0.24, -0.1, 0.1);
  add(S.ROB + 2.14, fx.scrape(0.3), 0.18, 0.1, 0.05); add(S.ROB + 2.2, fx.whoosh(0.42, 250, 800), 0.13, 0, 0.05);
  add(S.ROB + 2.5, fx.bodyFall(), 0.27, 0.25, 0.1); add(S.ROB + 2.6, fx.rattle(5, 0.14), 0.24, -0.05, 0.1);
  add(S.ROB + 3.1, fx.rattle(4, 0.14), 0.27, 0, 0.1); add(S.ROB + 3.2, fx.cloth(0.3), 0.1, 0, 0.05);
  walkTo(S.LEAVE, (t) => t * W, 0, V - S.LEAVE, 0.2, (t) => 0.2 - t * 0.2);

  /* ---- up the path ---- */
  const P = V + F.AT.path, track = (t) => F.pathTrack(Math.max(0, t))[1];
  walkTo(P, track, 0.01, 2.6, 0.2, 0); walkTo(P, track, 2.6, 4.7, 0.24, 0); walkTo(P, track, 4.7, F.AT.trees, 0.28, 0, 1);
  walkTo(P, (t) => (t + 0.2) * R, 1.9, 2.85, (t) => 0.05 + (t - 1.9) * 0.06, -0.6, 1);
  F.S1_SHOTS.forEach((a, i) => { add(P + a, fx.shot(), 0.36, -0.55, 0.8); add(P + a + 0.06, fx.flyby(), 0.3, 0, 0.2); dirt(P + a + 0.08, [-0.3, 0.3, -0.35][i]); });
  F.PATH_SHOTS.forEach((a, i) => { ours(P + a, -0.05); if (i < 2 || i === 3) add(P + a + 0.06, fx.woodHit(), 0.16, -0.6, 0.5); });
  for (const a of F.S1_HITS) hit(P + a, -0.5, 0.6);
  add(P + F.S1_HIT + 0.45, fx.rattle(3, 0.08), 0.14, -0.45, 0.2);
  add(P + F.S1_HIT + DEATH.sit, fx.bodyFall(), 0.28, -0.55, 0.25);

  /* ---- through the trees ---- */
  const T = V + F.AT.trees;
  walkTo(T, (t) => F.stumble(t) * R, 0, F.SLIDE_AT, 0.32, -0.15, 1);
  for (const [a, , h] of F.NEAR) { add(T + a + 0.06, fx.flyby(), 0.46, h ? -0.1 : 0.2, 0.3); if (!h) dirt(T + a + 0.11, 0.15); theirs(T + a + 0.24, 0.75); }
  add(T + F.GRAZE - 0.01, fx.flyby(), 0.5, 0, 0.3); hit(T + F.GRAZE, -0.15, 1.1); add(T + F.GRAZE + 0.05, fx.breath(0.28), 0.24, -0.15, 0.1); theirs(T + F.GRAZE + 0.2, 0.75);
  add(T + F.SLIDE_AT, fx.scrape(0.65), 0.4, 0, 0.12); add(T + F.SLIDE_AT + 0.3, fx.rattle(5, 0.2), 0.2, 0, 0.1);

  /* ---- behind the log ---- */
  const C = V + F.AT.cover, L = F.RELOAD;
  F.CHIPS.forEach((a) => { add(C + a + 0.02, fx.woodHit(), 0.5, 0.35, 0.3); theirs(C + a + 0.17, 0.8, 0.9); });
  for (const a of [0.55, 1.75]) { add(C + a, fx.breath(0.3, false), 0.1, -0.15, 0.03); add(C + a + 0.36, fx.breath(0.36), 0.12, -0.15, 0.03); }
  add(C + L.off + 0.12, fx.metal(1.25), 0.24, -0.05, 0.1); add(C + L.out, fx.metal(0.8), 0.3, -0.05, 0.1); add(C + L.out + 0.26, fx.rattle(2, 0.05), 0.15, 0, 0.1);
  add(C + L.belt - 0.06, fx.cloth(0.22), 0.13, -0.15, 0.05); add(C + L.seat - 0.04, fx.metal(0.7, 0.02), 0.38, -0.05, 0.12);
  add(C + L.rack + 0.01, fx.boltBack(), 0.34, -0.05, 0.12); add(C + L.slam, fx.boltSlam(), 0.42, -0.05, 0.15);
  add(C + 3.18, fx.cloth(0.3), 0.13, -0.1, 0.05);
  for (const a of F.COVER_SHOTS) ours(C + a, -0.1);

  /* ---- the masked scav ---- */
  const D = V + F.AT.duel;
  for (const a of F.M_SHOTS) add(D + a, fx.shot(), 0.7, -0.15, 0.6);
  add(D + 0.64, fx.flyby(), 0.3, -0.2, 0.3); add(D + 0.73, fx.woodHit(), 0.45, 0.25, 0.3); theirs(D + 0.68, -0.8, 1.3);
  for (const a of F.M_HITS) { hit(D + a, 0.1, 1.15); add(D + a + 0.015, fx.woodHit(), 0.16, 0.2, 0.2); theirs(D + a + 0.03, -0.8, 1.3); }
  const M = D + F.M_HITS[0];
  add(M + 0.07, fx.bodyFall(0.6), 0.28, 0.15, 0.12); add(M + 0.5, fx.rattle(4, 0.08), 0.24, -0.25, 0.12);
  add(M + 0.75, fx.scrape(0.85), 0.2, 0.15, 0.08); add(M + 1.62, fx.bodyFall(), 0.38, 0.15, 0.12); add(M + 1.85, fx.breath(0.6), 0.14, 0.1, 0.05);

  /* ---- the axe man ---- */
  const A = V + F.AT.rush;
  walkTo(A, (t) => (t + 0.1) * R, 0.05, F.STRUCK, (t) => 0.1 + 0.2 * t, (t) => -0.9 + t * 0.35, 1);
  add(A + 0.72, fx.whoosh(0.4, 300, 1300), 0.2, -0.5, 0.1); add(A + 0.9, fx.cloth(0.22), 0.14, 0.15, 0.05);
  for (const a of F.R_SHOTS) ours(A + a, 0.2);
  for (const a of F.C_HITS) hit(A + a, -0.35);
  const H = A + F.STRUCK;
  add(H + 0.5, fx.boltSlam(), 0.18, -0.55, 0.12); add(H + 0.51, fx.dirtHit(), 0.18, -0.55, 0.1); add(H + 0.85, fx.bodyFall(1.1), 0.5, -0.3, 0.18);
  add(A + 2.38, fx.step(), 0.2, 0.25, 0.1); add(A + 2.66, fx.step(), 0.18, 0.28, 0.1);
  for (let i = 0; i < F.PULLS; i++) { const t = H + 1.35 + i * 1.95 / F.PULLS; add(t, fx.scrape(0.36), 0.24, -0.25 + i * 0.07, 0.08); add(t + 0.05, fx.wet(0.3), 0.1, -0.25 + i * 0.07, 0.03); add(t + 0.1, fx.breath(0.3), 0.15, -0.2 + i * 0.07, 0.05); }
  add(A + F.REACH + 0.22, fx.cloth(0.18), 0.18, 0.1, 0.05); add(A + 3.9, fx.rattle(3, 0.15), 0.18, 0.2, 0.1);
  ours(A + F.LAST, 0.1, 1.15); hit(A + F.LAST + 0.02, 0.05, 1.2);
  add(A + 5.7, fx.rattle(3, 0.2), 0.14, 0.2, 0.1); add(A + 6.05, fx.breath(0.5), 0.12, 0.2, 0.05);

  /* ---- gone ---- */
  const G = V + F.AT.out;
  walkTo(G, (t) => t * W, 0.01, F.COVERED, (t) => 0.19 * (1 - t / F.COVERED) ** 1.1 + 0.02, 0.1);
  for (const a of [0.45, 1.3, 2.6, 3.4, 4.3]) add(G + a, fx.drip(), 0.035, -0.1, 0.25);
}
// Where the sound of each space changes: open village, then close trees.
export const FOREST_AT = S.RUNOUT + F.AT.trees;
export {DUR} from './short.js';
