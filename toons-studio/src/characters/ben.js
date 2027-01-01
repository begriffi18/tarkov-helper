// Ben in his own clothes, and the names older shorts import. To put anyone in other clothes use src/outfits/index.js.
import {drawCharacter} from '../outfits/index.js';
export {POSES, mixQ, ik2} from './poses.js';
export {santaHat, beard, beardBlood} from '../outfits/headwear.js';
export {bag, smallPack} from '../outfits/packs.js';

export const drawBen = (x, y, s, q, f, extra) => drawCharacter('ben', q, f, {...extra, at: [x, y, s]});
