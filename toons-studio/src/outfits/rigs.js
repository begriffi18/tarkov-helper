// Worn over the top: chest rigs and armour. P(t, x) is a point on the torso, see along() in body.js.
import {path, shape, line, union} from '../lib/draw.js';
import {C} from './cloth.js';

// Pouches across the chest.
const pouches = {
  side(P) {
    line([P(0.02, -26), P(0.46, -10)], 13); line([P(0.02, -26), P(0.46, -10)], 8, C.RIGD);
    line([P(0.02, 20), P(0.46, 26)], 13); line([P(0.02, 20), P(0.46, 26)], 8, C.RIGD);
    for (const x of [-32, -8, 16]) {
      shape(path([P(0.42, x), P(0.42, x + 22), P(0.74, x + 22), P(0.74, x)]), C.RIG);
      shape(path([P(0.4, x - 1), P(0.4, x + 23), P(0.51, x + 22), P(0.51, x)]), C.RIGD);
    }
  },
  back(P) { // two straps that cross, and a belt
    for (const s of [-1, 1]) line([P(0.0, s * 30), P(0.56, -s * 34)], 13), line([P(0.0, s * 30), P(0.56, -s * 34)], 8, C.RIGD);
    line([P(0.58, -44), [...P(0.63, 0), ...P(0.58, 44)]], 13); line([P(0.58, -44), [...P(0.63, 0), ...P(0.58, 44)]], 8, C.RIGD);
  },
};
// An armour plate carrier with magazine pouches and a radio.
const carrier = {
  side(P) {
    // side panel under the arm, then the front plate
    union([[path([P(0.34, -44), [...P(0.37, -10), ...P(0.34, 20)], P(0.72, 20), [...P(0.75, -10), ...P(0.71, -33)]]), C.RIGD]]);
    for (const t of [0.46, 0.58]) line([P(t, -38), [...P(t + 0.02, -18), ...P(t, 4)]], 2);
    for (const [a, b] of [[-30, -16], [22, 14]]) line([P(-0.01, a), P(0.16, b + 4)], 17), line([P(-0.01, a), P(0.16, b + 4)], 12, C.RIGD);
    union([[path([P(0.12, -14), P(0.09, 30), [...P(0.2, 46), ...P(0.3, 47)], [...P(0.52, 42), ...P(0.76, 38)], [...P(0.79, 12), ...P(0.76, -12)], P(0.3, -18)]), C.RIG, C.RIGD]]);
    line([P(0.24, -12), P(0.24, 42)], 2); line([P(0.33, -12), P(0.33, 42)], 2);
    for (const x of [-10, 7, 24]) {
      shape(path([P(0.47, x), P(0.47, x + 15), P(0.75, x + 15), P(0.76, x)]), C.RIG);
      shape(path([P(0.41, x + 2), P(0.41, x + 13), P(0.51, x + 13), P(0.51, x + 2)]), '#2c2d2b');
    }
    shape(path([P(0.2, -22), P(0.2, -9), P(0.42, -9), P(0.42, -22)]), '#2c2d2b');
    line([P(0.2, -19), P(0.0, -23)], 3);
  },
  back(P) {
    union([[path([P(0.38, -49), [...P(0.43, 0), ...P(0.38, 49)], P(0.72, 45), [...P(0.77, 0), ...P(0.72, -45)]]), C.RIGD]]);
    for (const s of [-1, 1]) line([P(-0.01, s * 27), P(0.18, s * 24)], 19), line([P(-0.01, s * 27), P(0.18, s * 24)], 14, C.RIGD);
    union([[path([P(0.1, -24), P(0.1, 24), P(0.2, 36), P(0.76, 34), P(0.76, -34), P(0.2, -36)]), C.RIG, C.RIGD]]);
    for (const t of [0.32, 0.42, 0.52, 0.62]) line([P(t, -32), P(t, 32)], 3, C.RIGD);
    shape(path([P(0.16, -12), P(0.16, 12), P(0.25, 12), P(0.25, -12)]), C.RIGD);
  },
};
export const RIGS = {pouches, carrier};
