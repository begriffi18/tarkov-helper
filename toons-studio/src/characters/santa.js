import {drawCharacter} from '../outfits/index.js';
export const santa = (x, y, q, f, extra) => drawCharacter('santa', q, f, {flip: true, ...extra, at: [x, y, 0.98]});
