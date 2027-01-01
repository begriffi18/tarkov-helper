// Every gun a character can hold, by id. A held gun is {id, p, ang, sx, left, noMag}, and without an id it is an AKM.
// An id is the gun's name on tarkov.dev. The short names work too, for example 'mp5' or 'ak-74m'.
// Points are in the gun's own space (see kit.js): grip and support are where the two hands go, muzzle is where the
// flash starts and butt goes to the shoulder. Guns without a butt are held out in front, with both hands on the grip.
// mag(p, ang) draws a loose magazine centred on p. Guns without one (revolvers, pump shotguns) have no mag.
import {akm, akmMag, AKM} from '../lib/guns.js';
import {CALIBERS} from './calibers.js';
import {AKS} from './ak.js';
import {ARS} from './ar.js';
import {RIFLES} from './rifles.js';
import {SNIPERS} from './snipers.js';
import {SHOTGUNS} from './shotguns.js';
import {SMGS} from './smgs.js';
import {PISTOLS} from './pistols.js';
import {HEAVY} from './heavy.js';

export const AKM_ID = 'kalashnikov-akm-762x39-assault-rifle';
const all = {
  akm: {name: 'AKM', type: 'assault rifle', item: AKM_ID, hands: 2, grip: AKM.grip, support: AKM.handguard, muzzle: AKM.muzzle, butt: AKM.butt, draw: akm, mag: akmMag},
  ...AKS, ...ARS, ...RIFLES, ...SNIPERS, ...SHOTGUNS, ...SMGS, ...PISTOLS, ...HEAVY};

export const GUNS = {}, SHORT = {};
for (const [short, {item, ...gun}] of Object.entries(all)) {
  GUNS[item] = {short, caliber: CALIBERS[item], ...gun};
  SHORT[short] = item;
}
export const gunSpec = (gun) => {
  const id = gun?.id ?? AKM_ID, spec = GUNS[id] ?? GUNS[SHORT[id]];
  if (!spec) throw new Error(`There is no gun called "${id}". See src/guns/index.js.`);
  return spec;
};
export const drawGun = (gun) => gunSpec(gun).draw(gun);
