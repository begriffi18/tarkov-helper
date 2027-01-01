// Every outfit in the same moves, and single pieces swapped. Still sheets for checking looks, not a short.
import {g, line} from '../lib/draw.js';
import {W, H} from '../lib/fx.js';
import {POSES, mixQ} from '../characters/poses.js';
import {walk, run} from '../characters/skeleton.js';
import {holdGun, aimGun, lowReadyGun} from '../characters/rig.js';
import {scavDeath, scavPitch} from '../characters/scav-death.js';
import {backPose} from '../characters/back.js';
import {OUTFITS, dress, drawCharacter, drawCharacterBack} from '../outfits/index.js';

const back = () => { g.fillStyle = '#a9a79f'; g.fillRect(0, 0, W, H); };
function at(x, y, size, fn) {
  g.save();
  g.translate(x, y);
  g.scale(size, size);
  line([[-110, 3], [130, 3]], 3, '#77756e');
  fn();
  g.restore();
}
export const ready = (id, q = walk(0.05)) => holdGun(q, lowReadyGun(q, 1, id));
export function aiming(id, o) {
  const {gun, hdN, hdF, ...q} = mixQ(POSES.shoot, POSES.shoot, 0);
  return holdGun(q, aimGun(q, id, o), [1, -0.1], [1, -0.1]);
}

// One row per outfit: standing with a gun, running, aiming, dying, and two views from behind.
const MOVES = [
  (o) => drawCharacter(o, ready()),
  (o) => drawCharacter(o, run(0.1), {grit: true}),
  (o) => drawCharacter(o, aiming()),
  (o) => drawCharacter(o, scavPitch(0.3), {wide: true}),
  (o) => drawCharacter(o, scavDeath(2), {dead: true, hatOff: true}),
  (o) => drawCharacterBack(o, backPose(run(0.1), 0.1)),
  (o) => drawCharacterBack(o, backPose(walk(0.2), 0.2, {running: 0, aim: 1})),
];
function rows(names) {
  g.save();
  back();
  names.forEach((name, r) => MOVES.forEach((move, i) => at([85, 250, 430, 640, 890, 1040, 1185][i], 232 + r * 238, 0.5, () => move(name))));
  g.restore();
}
export const scavLooks = () => rows(['worker', 'masked', 'drifter']);
export const pmcLooks = () => rows(['usec', 'bear', dress('usec', {head: 'ben', headwear: null})]);

// The whole cast on top, and below it Ben and others in borrowed pieces.
export function lineup() {
  g.save();
  back();
  const all = Object.keys(OUTFITS);
  all.forEach((name, i) => at(75 + i * 154, 330, 0.64, () => drawCharacter(name, ready())));
  [dress('usec', {head: 'ben'}), dress('bear', {head: 'ben', headwear: null}), dress('ben', {rig: 'carrier'}), dress('worker', {head: 'balaclava', headwear: 'covered'}),
    dress('masked', {headwear: 'cap'}), dress('drifter', {rig: 'pouches', pack: 'small'}), dress('bear', {headwear: 'highcut'}), dress('usec', {colors: {RIG: '#3b3d3f', RIGD: '#2a2b2d', HAT: '#3b3d3f', HATD: '#2a2b2d'}})]
    .forEach((o, i) => at(75 + i * 154, 690, 0.64, () => drawCharacter(o, ready())));
  g.restore();
}

// Ben's current hair on the left and the one that is flatter from the side on the right: close up, whole body and from behind.
export function benHair() {
  g.save();
  back();
  line([[W / 2, 0], [W / 2, H]], 3, '#77756e');
  ['ben', 'benTrim'].forEach((head, i) => {
    const o = dress('ben', {head}), x = i * W / 2;
    g.save();
    g.beginPath();
    g.rect(x + 2, 0, 316, 590);
    g.clip();
    at(x + 120, 1330, 2.7, () => drawCharacter(o, ready()));
    g.restore();
    at(x + 400, 330, 0.66, () => drawCharacter(o, ready()));
    at(x + 560, 330, 0.66, () => drawCharacterBack(o, backPose(walk(0.2), 0.2, {running: 0})));
    at(x + 470, 690, 0.66, () => drawCharacter(o, run(0.1), {grit: true}));
  });
  g.restore();
}
