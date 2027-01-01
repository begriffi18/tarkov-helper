// Ben in his own clothes, and the names older shorts import. To put anyone in other clothes use src/outfits/index.js.
import {drawCharacter, dress} from '../outfits/index.js';
export {POSES, mixQ, ik2} from './poses.js';
export {santaHat, beard, beardBlood} from '../outfits/headwear.js';
export {bag, smallPack} from '../outfits/packs.js';

// Ben vs Santa keeps the thicker hair it was published with. New shorts use drawCharacter('ben', ...).
const THEN = dress('ben', {head: 'benFluffy'});
export const drawBen = (x, y, s, q, f, extra) => drawCharacter(THEN, q, f, {...extra, at: [x, y, s]});
