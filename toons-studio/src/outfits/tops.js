// What he wears on his upper body. side and back draw it from each side, shirt is the part that hangs out below,
// and long means the sleeves reach his gloves. P(t, x) is a point on the torso, see along() in body.js.
// C.VEST is already pinned to the torso. The collar of the shirt is C.CLOTH.
import {g,OL,path,ink,shape,union,line} from '../lib/draw.js';
import {C} from './cloth.js';

// Ben's quilted vest over a shirt with rolled sleeves.
const puffer={
 shirt:P=>shape(path([P(.55,-30),P(.55,32),P(1.08,31),P(1.02,8),P(1.1,-30)]),C.CLOTH),
 side(P){
 const vest=path([P(-.03,-16),[...P(.02,-42),...P(.22,-47)],[...P(.48,-42),...P(.62,-30)],P(.83,-33),[...P(.89,0),...P(.83,34)],[...P(.6,32),...P(.46,40)],[...P(.22,52),...P(.04,34)],P(-.04,18),P(.14,8),P(-.03,-4)]);
 union([[vest,C.VEST,C.VESTD]]);g.save();g.clip(vest);for(let i=1;i<6;i++){const t=i*.145;line([P(t,-55),[...P(t+.075,4),...P(t-.005,58)]],2.6,'#141417');line([P(t-.045,-30),[...P(t+.02,6),...P(t-.05,34)]],3,C.VESTL)}g.restore();ink(vest,OL);
 line([P(.14,8),P(.84,12)],4,'#101012');line([P(.14,8),P(.84,12)],1.4,'#9a9da3');line([P(.2,9),P(.27,13)],4,'#c3c5ca');
 line([P(.56,-28),P(.68,-10)],3,'#101012');line([P(.55,24),P(.68,34)],3,'#101012');
 // neck gaiter and shirt collar
 shape(path([P(-.06,-13),P(-.07,15),[...P(.08,14),...P(.1,4)],P(.06,-10)]),C.NECK);
 shape(path([P(-.05,13),P(.15,12),P(.02,28)]),C.CLOTH);shape(path([P(-.04,-12),P(.09,-6),P(-.01,-26)]),C.CLOTH)},
 shirtBack:P=>shape(path([P(0.7, -40), P(0.7, 40), P(0.94, 41), [...P(0.99, 0), ...P(0.94, -41)]]), C.CLOTH),
 back(P){
  // quilted vest
  const vest = path([P(-0.05, -20), [...P(0.0, -46), ...P(0.12, -55)], [...P(0.28, -47), ...P(0.45, -47)], P(0.84, -42), [...P(0.9, 0), ...P(0.84, 42)], P(0.45, 47), [...P(0.28, 47), ...P(0.12, 55)], [...P(0.0, 46), ...P(-0.05, 20)]]);
  union([[vest, C.VEST, C.VESTD]]);
  g.save();
  g.clip(vest);
  for (let i = 1; i < 7; i++) {
    const t = i * 0.13;
    line([P(t, -60), [...P(t + 0.05, 0), ...P(t, 60)]], 2.6, '#141417');
    line([P(t - 0.045, -40), [...P(t, 0), ...P(t - 0.045, 40)]], 3, C.VESTL);
  }
  g.restore();
  ink(vest, OL);
 }};

// A long-sleeved combat shirt tucked into the belt, made to go under armour.
const combat = {
  long: true,
  side(P) {
    const shirt = path([P(-0.03, -16), [...P(0.02, -42), ...P(0.2, -46)], [...P(0.5, -42), ...P(0.66, -31)], P(0.92, -32), [...P(0.98, 0), ...P(0.92, 32)], [...P(0.6, 32), ...P(0.46, 39)], [...P(0.22, 50), ...P(0.04, 34)], P(-0.04, 18)]);
    union([[shirt, C.VEST, C.VESTD]]);
    line([P(0.72, -30), [...P(0.78, -14), ...P(0.74, 2)]], 2);
    line([P(0.8, 31), [...P(0.84, 18), ...P(0.8, 8)]], 2);
    shape(path([P(-0.06, -13), P(-0.07, 15), [...P(0.08, 14), ...P(0.1, 4)], P(0.06, -10)]), C.NECK);
    shape(path([P(-0.05, 13), P(0.11, 18), P(0.03, 30)]), C.VEST);
    shape(path([P(-0.04, -12), P(0.06, -6), P(0.01, -28)]), C.VEST);
  },
  back(P) {
    const shirt = path([P(-0.05, -20), [...P(0.0, -46), ...P(0.12, -54)], [...P(0.3, -47), ...P(0.5, -44)], P(0.93, -39), [...P(0.99, 0), ...P(0.93, 39)], P(0.5, 44), [...P(0.3, 47), ...P(0.12, 54)], [...P(0.0, 46), ...P(-0.05, 20)]]);
    union([[shirt, C.VEST, C.VESTD]]);
    line([P(0.2, 0), P(0.9, 0)], 2, C.VESTD);
    for (const s of [-1, 1]) line([P(0.78, s * 36), [...P(0.84, s * 22), ...P(0.8, s * 10)]], 2);
  },
};
// A zipped jacket with a hood, worn loose over the belt.
const hoodie = {
  long: true,
  side(P) {
    shape(path([P(-0.06, 4), [...P(-0.14, -22), ...P(-0.02, -42)], [...P(0.16, -56), ...P(0.24, -36)], [...P(0.18, -14), ...P(0.08, 2)]]), C.VESTD);
    const coat = path([P(-0.02, -18), [...P(0.02, -42), ...P(0.22, -47)], [...P(0.5, -43), ...P(0.68, -36)], P(1.08, -39), [...P(1.15, 0), ...P(1.08, 40)], [...P(0.7, 36), ...P(0.46, 41)], [...P(0.22, 51), ...P(0.04, 34)], P(-0.04, 18)]);
    union([[coat, C.VEST, C.VESTD]]);
    line([P(0.1, 14), P(1.09, 14)], 4, '#101012'); line([P(0.1, 14), P(1.09, 14)], 1.4, '#9a9da3');
    line([P(1.01, -38), [...P(1.07, 0), ...P(1.01, 39)]], 2);
    line([P(0.68, -22), P(0.88, -12)], 3, '#101012');
    shape(path([P(-0.06, -13), P(-0.07, 15), [...P(0.08, 14), ...P(0.1, 4)], P(0.06, -10)]), C.NECK);
    shape(path([P(-0.05, 12), P(0.15, 16), P(0.02, 32)]), C.VEST);
    line([P(0.1, 20), P(0.3, 22)], 2, '#c9c5b8');
  },
  back(P) {
    const coat = path([P(-0.05, -20), [...P(0.0, -46), ...P(0.12, -55)], [...P(0.3, -48), ...P(0.5, -46)], P(1.09, -44), [...P(1.15, 0), ...P(1.09, 44)], P(0.5, 46), [...P(0.3, 48), ...P(0.12, 55)], [...P(0.0, 46), ...P(-0.05, 20)]]);
    union([[coat, C.VEST, C.VESTD]]);
    line([P(1.01, -43), [...P(1.06, 0), ...P(1.01, 43)]], 2);
    shape(path([P(-0.05, -24), [...P(0.02, -40), ...P(0.16, -28)], [...P(0.36, 0), ...P(0.16, 28)], [...P(0.02, 40), ...P(-0.05, 24)]]), C.VESTD);
  },
};
export const TOPS = {puffer, combat, hoodie};
