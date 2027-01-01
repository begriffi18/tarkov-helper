// Who wears what. Every look fits every move: walking, running, looting, shooting and dying are poses, and a look is
// only drawn on top of them.
//   drawCharacter('usec', walk(u))                          side view, with a pose from skeleton.js, rig.js or scav-death.js
//   drawCharacterBack('usec', backPose(run(u), u))          from behind
//   drawCharacter(dress('bear', {head: 'ben'}), ...)        Ben in BEAR gear
//   dress('worker', {headwear: null, colors: {VEST: '#333'}})   change or drop single pieces
import {drawBody} from '../characters/body.js';
import {drawBodyBack} from '../characters/back.js';
import {camo} from './cloth.js';
import {HEADS} from './heads.js';
import {HEADWEAR} from './headwear.js';
import {TOPS} from './tops.js';
import {RIGS} from './rigs.js';
import {PACKS} from './packs.js';

const MULTI = camo('#a3916c', '#7d7350', '#5d6140', '#c2b490', '#5a4632'), MULTI_FAR = camo('#7f7154', '#615a3e', '#484b32', '#968b6f', '#463727');
const GREEN = camo('#65714a', '#3f4f33', '#7f8a5a', '#2c3528', '#55452f'), GREEN_FAR = camo('#4e5839', '#313e28', '#626b46', '#222920', '#423625');

// pieces: head, headwear, top, rig, pack (names from the files next to this one, or null for none)
export const OUTFITS = {
  ben: {head: 'ben', top: 'puffer', pack: 'small', watch: true},
  santa: {head: 'gasmask', top: 'puffer', watch: true, scale: 0.98,
    colors: {VEST: '#b59763', VESTD: '#8f7446', VESTL: '#c9ad78', CLOTH: '#a98c58', PANTS: '#6a624a', PANTSD: '#4f4936', PANTSH: '#4f4936', GLOVE: '#6d5236', GLOVED: '#52391f'}},
  // scavs: green beanie and brown work jacket
  worker: {head: 'scav', headwear: 'beanie', top: 'puffer', rig: 'pouches', watch: true,
    colors: {CLOTH: '#6b5038', VEST: '#77593d', VESTD: '#573f2a', VESTL: '#8d6e4f', PANTS: '#4a4f57', PANTSD: '#353a41', PANTSH: '#353a41', GLOVE: '#4a4038', GLOVED: '#372f29'}},
  // black balaclava, blue tracksuit
  masked: {head: 'balaclava', top: 'puffer', rig: 'pouches', watch: true, scale: 0.99,
    colors: {CLOTH: '#2f3e58', VEST: '#364766', VESTD: '#253248', VESTL: '#4d6186', PANTS: '#2f3e58', PANTSD: '#212c40', PANTSH: '#212c40', GLOVE: '#2d2e31', GLOVED: '#1f2022', RIG: '#3a3b3d', RIGD: '#28292b'}},
  // fur hat, grey-green army coat
  butcher: {head: 'scav', headwear: 'ushanka', top: 'puffer', watch: true, scale: 1.05,
    colors: {CLOTH: '#5b614e', VEST: '#676d57', VESTD: '#4a4f3e', VESTL: '#7d846b', PANTS: '#544a3c', PANTSD: '#3d352b', PANTSH: '#3d352b', GLOVE: '#8a6a4c', GLOVED: '#694f38'}},
  // cap, grey hooded jacket, jeans
  drifter: {head: 'scav', headwear: 'cap', top: 'hoodie',
    colors: {CLOTH: '#77746c', VEST: '#77746c', VESTD: '#55534d', PANTS: '#46587a', PANTSD: '#33415b', PANTSH: '#33415b', PANTSF: '#27324a', KNEE: '#3c4c6a', KNEED: '#2b374d', GLOVE: '#5a4a3a', GLOVED: '#43372b', CUFF: '#4a3d30', CUFFD: '#362d24', HAT: '#6b2f2a', HATD: '#4b201d', HAIR: '#4a3526'}},
  // PMCs: USEC is the western contractor, BEAR the Russian one
  usec: {head: 'operator', headwear: 'highcut', top: 'combat', rig: 'carrier', pack: 'small',
    colors: {CLOTH: MULTI, VEST: MULTI, VESTD: '#6e6347', PANTS: MULTI, PANTSD: MULTI_FAR, PANTSH: '#6e6347', PANTSF: '#4b4431', KNEE: '#4f4a3a', KNEED: '#3b372b', BOOT: '#6b563c', BOOTD: '#4e3f2c', GLOVE: '#54503f', GLOVED: '#3e3b2f', CUFF: '#3b382d', CUFFD: '#2b2921', NECK: '#8a7b5b',
      RIG: '#9a8459', RIGD: '#75633f', PACK: '#93805a', PACKD: '#6d5d3e', PACKL: '#a28e66', HAT: '#a08c63', HATD: '#786845', SET: '#4f5142', FACE: '#e0b18c', FACED: '#bd8a69'}},
  bear: {head: 'balaclava', headwear: 'covered', top: 'combat', rig: 'carrier', pack: 'small',
    colors: {CLOTH: GREEN, VEST: GREEN, VESTD: '#36422b', PANTS: GREEN, PANTSD: GREEN_FAR, PANTSH: '#36422b', PANTSF: '#262f1f', KNEE: '#2f382a', KNEED: '#222920', GLOVE: '#2e302c', GLOVED: '#20221f', CUFF: '#232521', CUFFD: '#191a17', NECK: '#23261f',
      RIG: '#566040', RIGD: '#3d462e', PACK: '#4d563a', PACKD: '#363d28', PACKL: '#5b6546', HAT: GREEN, HATD: '#36422b', MASK: '#33382c', MASKD: '#20231b', MASKL: '#4c5342'}},
};
export const SCAV_LOOKS = ['worker', 'masked', 'butcher', 'drifter'], PMC_LOOKS = ['usec', 'bear'];

const SHELVES = {head: HEADS, headwear: HEADWEAR, top: TOPS, rig: RIGS, pack: PACKS};

// Take an outfit and swap any of its pieces or colours.
export function dress(name, changes = {}) {
  const base = typeof name === 'string' ? OUTFITS[name] : name;
  if (!base) throw new Error(`No outfit called "${name}". Pick one of: ${Object.keys(OUTFITS).join(', ')}`);
  return {...base, ...changes, colors: {...base.colors, ...changes.colors}};
}
function look(outfit) {
  const o = dress(outfit), out = {scale: 1, ...o};
  for (const [slot, shelf] of Object.entries(SHELVES)) {
    if (!o[slot]) { out[slot] = null; continue; }
    out[slot] = shelf[o[slot]];
    if (!out[slot]) throw new Error(`No ${slot} called "${o[slot]}". Pick one of: ${Object.keys(shelf).join(', ')}`);
  }
  return out;
}
export const scaleOf = (outfit) => dress(outfit).scale ?? 1;
export const drawCharacter = (outfit, q, f, extra) => drawBody(look(outfit), q, f, extra);
export const drawCharacterBack = (outfit, b, f) => drawBodyBack(look(outfit), b, f);
