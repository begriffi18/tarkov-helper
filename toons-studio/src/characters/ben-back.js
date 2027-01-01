// Ben from behind in his own clothes. hat and sack are the ones he takes from Santa.
import {drawCharacterBack} from '../outfits/index.js';
export {backPose} from './back.js';

export const drawBenBack = (b, {sack, ...f} = {}) => drawCharacterBack('ben', b, {...f, bag: sack});
