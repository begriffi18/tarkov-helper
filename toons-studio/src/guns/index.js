// Every gun a character can hold, by id. A held gun is {id, p, ang, sx, left, noMag}, and without an id it is an AKM.
// Points are in the gun's own space (see src/lib/guns.js): grip and support are where the two hands go.
// Guns without a butt (pistols) are held out in front.
import {akm, AKM} from '../lib/guns.js';

export const AKM_ID = 'kalashnikov-akm-762x39-assault-rifle';
export const GUNS = {
  [AKM_ID]: {name: 'Kalashnikov AKM', short: 'AKM', type: 'rifle', caliber: '7.62x39', hands: 2,
    grip: AKM.grip, support: AKM.handguard, muzzle: AKM.muzzle, butt: AKM.butt, draw: akm},
};
export const gunSpec = (gun) => GUNS[gun?.id ?? AKM_ID];
export const drawGun = (gun) => gunSpec(gun).draw(gun);
