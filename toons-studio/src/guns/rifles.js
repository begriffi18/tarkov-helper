// Rifles with a layout of their own: bullpups, SCARs, 9x39 guns and the older battle rifles.
import {path, line} from '../lib/draw.js';
import {C, part, box, slab, tube, disc, mark, shine, slots, pin, wire, guard, trigger, rail, railUnder, mag, gripAk, gripAr, stock, sporter, muzzle, post, flip, scope, bipod, gun} from './kit.js';
import {hk} from './smgs.js';

const rifle = (o) => gun({type: 'assault rifle', grip: [-3, 21], ...o});
// Bullpups keep the magazine behind the grip, so their butt is close.
const aug = (name, item, col, o = {}) => rifle({name, item, grip: [-2, 17], support: [58, 12], muzzle: [136, -8], butt: [-76, 6], at: [-42, 34], loose: () => mag(-52, 8, 19, 48, 7, '#5b5f58', 'window'), paint: () => {
  tube(44, 116, -8, 2.7); muzzle.flash(114, -8); tube(44, 84, -13, 1.9); part([[78, -16], [86, -16], [86, -4], [78, -4]], C.METAL);
  part([[-74, -12], [-60, -14], [34, -13], [44, -9], [44, 1], [32, 3], [31, 18, 27, 23], [8, 31], [2, 31], [-11, 29], [-9, 12], [-22, 11], [-24, 15], [-58, 15], [-64, 23], [-75, 23]], col);
  part([[11, 4], [27, 4], [25, 18], [7, 24]], '#1c1a1a', {w: 1, flat: true}); trigger(13, 3); mark([[-70, -5], [30, -5]], 1.5); mark([[-69, -8], [-69, 19]], 1.6); mark([[-48, -9], [-32, -9]], 4, C.DARK);
  if (o.rail) { rail(-14, 48, -15); flip(-8, -18); flip(42, -18); } else { part([[-6, -14], [-2, -20], [26, -20], [32, -14]], C.METAL); part([[-12, -30], [34, -31], [34, -20], [-12, -21]], C.METAL); mark([[31, -28], [31, -23]], 2, '#7f97a0'); }
  part([[54, -5], [64, -5], [62, 22], [55, 22]], col);
}});
const mdr = (name, item, mw, dx, cal) => rifle({name, item, support: [54, 4], muzzle: [124, -8], butt: [-78, 4], at: [-36, 30], loose: () => mag(-48, 6, mw, 42, dx, C.BLACK, 'window'), paint: () => {
  tube(82, 108, -8, cal); muzzle.brake(106, -8, 5, 3, 18); gripAr(C.BLACK, 3); guard(6, 20, 4); trigger(11, 4);
  part([[-78, -14], [60, -14], [60, 3], [20, 4], [-12, 6], [-22, 13], [-52, 13], [-58, 20], [-78, 20]], C.TAN); part([[58, -15], [88, -15], [88, -1], [58, 3]], C.BLACK); rail(-62, 88, -15); for (let x = 64; x < 84; x += 9) mark([[x, -7], [x + 4, -7]], 3); mark([[-73, -10], [-73, 16]], 1.8); mark([[-50, -8], [-30, -8]], 4, C.DARK); mark([[-20, -3], [52, -3]], 1.5, C.TAND); flip(-50, -17); flip(78, -17);
}});
const scar = (name, item, heavy, col, o = {}) => { const mw = heavy ? 25 : 19, e = heavy ? 124 : 112; return rifle({name, item, support: [62, 2], muzzle: [e + 18, -8], butt: [-88, 6], at: [30, 32], loose: () => mag(16, 8, mw, heavy ? 38 : 46, heavy ? 2 : 8, heavy ? col : C.GREY, heavy ? 'window' : 'rib'), paint: ({left}) => {
  tube(84, e, -8, 2.9); muzzle.brake(e, -8, 4, 3, 18); part([[88, -14], [98, -14], [98, -3], [88, -3]], C.METAL); flip(94, -14, 10);
  part([[-26, -14], [-34, -16], [-76, -16], [-88, -10], [-90, 24], [-78, 24], [-70, 8], [-38, 6], [-26, 4]], col); part([[-72, -18], [-44, -18], [-42, -12], [-74, -12]], col, {w: 3}); mark([[-82, -8], [-83, 20]], 1.8);
  gripAr(C.BLACK, 6); guard(6, 15, 7); trigger(9, 7); part([[-28, -2], [46, -2], [46, 5], [16 + mw + 3, 13], [14, 13], [12, 8], [-28, 7]], o.lower ?? C.BLACK); part([[-28, -17], [88, -17], [88, 1], [-28, 1]], col); rail(-24, 88, -17); railUnder(52, 86, 1); for (let x = 54; x < 84; x += 10) mark([[x, -8], [x + 5, -8]], 3); if (!left) mark([[8, -9], [26, -9]], 4, C.DARK); mark([[-22, -5], [84, -5]], 1.3); flip(-18, -19); pin(-10, 3);
}}); };
// The 9x39 silent rifles.
const silent = (o) => rifle({...o, support: [62, 4], muzzle: [118, -5], butt: [-92, 10], at: [26, 24], loose: () => mag(16, 5, 20, o.ml ?? 30, o.ml ? 9 : 5, C.BLACK, 'rib'), paint: ({left}) => {
  tube(48, 118, -5, 8, C.BLACK); mark([[112, -11], [112, 1]], 1.5); post(104, -12, 8);
  if (o.wood) { part([[-22, -8], [-88, -4], [-93, 28], [-84, 29], [-52, 24], [-18, 34], [-7, 31], [-8, 18], [-28, 16], [-70, 18], [-73, 7], [-22, 6]], C.WOOD); } else { if (o.mod) stock.ar(-24, -7, -88); else stock.skeleton(-24, -8, -90); (o.mod ? gripAr : gripAk)(C.BLACK, 5); }
  guard(6, 16, 7); trigger(9, 7); part([[-26, -11], [48, -11], [48, 7], [-26, 7]], C.METAL); part([[-24, -11], [-20, -17], [38, -17], [42, -11]], C.METAL); part([[46, -3], [82, -3], [80, 6], [48, 9]], o.fore ?? C.BLACK); slots(54, 74, 1, 4, 5, 1.5);
  if (o.mod) { rail(-20, 44, -17); flip(-12, -20); } else { flip(38, -17, 7); } if (o.scope) scope(-26, 40, -18, {bell: 6}); if (!left) { shine([[-8, 1], [16, -3]], 2.4); mark([[6, -9], [26, -9]], 2.6); }
}});
const kbp = (o) => rifle({...o, support: [54, 4], muzzle: [o.can ? 138 : 82, -6], butt: [-84, 8], at: [26, 24], loose: () => mag(16, 5, 20, o.ml ?? 30, o.ml ? 9 : 6, C.BLACK, 'rib'), paint: ({left}) => {
  if (o.foregrip) part([[54, 4], [65, 4], [64, 28], [56, 28]], C.BLACK);
  if (o.can) muzzle.can(68, -6, 70, 7); else { tube(66, 82, -6, 2.8); } stock[o.fixed ? 'folder' : 'under'](-24, -7, -84); gripAk(C.BLACK, 5); guard(6, 16, 7); trigger(9, 7);
  part([[-26, -14], [46, -14], [46, 7], [-26, 7]], C.METAL); part([[44, -14], [70, -13], [70, 2], [60, 7], [44, 8]], C.BLACK); slots(50, 66, -9, 2, 4, 1.6); post(64, -13, 9); flip(8, -14, 7); mark([[6, -8], [26, -8]], 3, C.DARK); mark([[-22, 2], [40, 2]], 1.4, C.EDGE); if (o.scope) scope(-26, 42, -16); pin(-18, 4);
}});
const sks = (name, item, o = {}) => rifle({name, item, type: 'carbine', grip: [-8, 12], support: [66, 4], muzzle: [170, -8], butt: [-98, 14], at: [28, 14], loose: () => part([[14, 4], [44, 4], [42, 12], [22, 19], [14, 14]], C.METAL), paint: ({left}) => {
  tube(110, 170, -8, 2.5); post(162, -10, 12); tube(104, 122, -13, 2.4); if (o.blade) part([[110, -3], [158, -2], [164, -0.5], [158, 1], [110, 1]], C.STEEL, {w: 3}); sporter(110, -6, -98, C.WOOD, {drop: 8, h: 30, tip: 8}); guard(4, 14, 9); trigger(8, 8);
  part([[62, -16], [106, -14], [106, -7], [62, -7]], C.WOOD); part([[-14, -10], [-10, -16], [50, -16], [62, -12], [62, -4], [-14, -4]], C.METAL); mark([[10, -11], [34, -11]], 3, C.DARK); flip(56, -14, 8); if (o.scope) scope(-14, 50, -16); mark([[50, 3], [100, -1]], 1.4, C.WOODD);
}});
const svt = (name, item, auto) => rifle({name, item, type: auto ? 'assault rifle' : 'carbine', grip: [-8, 12], support: [68, 4], muzzle: [212, -8], butt: [-104, 14], at: [30, 20], loose: () => mag(16, 4, 26, 24, 3, C.METAL, 'plain'), paint: ({left}) => {
  tube(140, 196, -8, 2.6); muzzle.brake(194, -8, 4.4, auto ? 2 : 4, 18); post(182, -10, 10); sporter(112, -6, -104, C.WOOD, {drop: 8, h: 31, tip: 8}); guard(4, 15, 9); trigger(8, 8); part([[108, -13], [146, -12], [146, -1], [108, 2]], C.METAL); for (let x = 114; x < 142; x += 8) { mark([[x, -9], [x + 3, -9]], 2.4); mark([[x, -3], [x + 3, -3]], 2.4); }
  part([[62, -14], [110, -13], [110, -6], [62, -6]], C.WOOD); for (let x = 76; x < 108; x += 10) mark([[x, -10], [x + 4, -10]], 2); part([[-16, -6], [-12, -15], [56, -15], [62, -11], [62, -4], [-16, -4]], C.METAL); mark([[10, -10], [34, -10]], 3.4, C.DARK); flip(58, -13, 7);
}});

export const RIFLES = {
  'aug-a1': aug('AUG A1', 'steyr-aug-a1-556x45-assault-rifle', '#5d6650'),
  'aug-a3': aug('AUG A3', 'steyr-aug-a3-556x45-assault-rifle', '#5d6650', {rail: true}),
  'aug-a3-black': aug('AUG A3 (black)', 'steyr-aug-a3-556x45-assault-rifle-black', C.BLACK, {rail: true}),
  famas: rifle({name: 'FAMAS G2', item: 'giat-famas-g2-556x45-assault-rifle', support: [50, 2], muzzle: [118, -6], butt: [-82, 2], at: [-36, 30], loose: () => mag(-46, 6, 19, 44, 7, C.METAL, 'rib'), paint: () => {
    tube(66, 98, -6, 2.8); muzzle.flash(96, -6); part([[-9, 2], [7, 2], [3, 29], [-12, 28]], C.BLACK);
    part([[-82, -14], [-30, -16], [-22, -12], [64, -12], [70, -8], [70, 1], [48, 7], [32, 5], [26, 18], [7, 20], [6, 6], [-16, 9], [-50, 11], [-64, 18], [-82, 18]], C.BLACK); part([[9, 5], [25, 5], [22, 14], [8, 16]], '#1c1a1a', {w: 1, flat: true}); trigger(13, 4);
    part([[-26, -14], [-16, -32], [52, -32], [62, -13], [54, -13], [47, -25], [-11, -25], [-18, -14]], C.BLACK); mark([[-76, -9], [-78, 14]], 1.8); mark([[-52, -8], [-34, -8]], 4, C.DARK); mark([[36, -3], [64, -3]], 1.5, C.EDGE);
  }}),
  'mdr-556': mdr('MDR 5.56', 'desert-tech-mdr-556x45-assault-rifle', 19, 8, 2.6),
  'mdr-762': mdr('MDR 7.62', 'desert-tech-mdr-762x51-assault-rifle', 25, 2, 3.2),
  rfb: rifle({name: 'RFB', item: 'kel-tec-rfb-762x51-rifle', type: 'marksman rifle', support: [54, 4], muzzle: [116, -8], butt: [-78, 4], at: [-38, 28], loose: () => mag(-52, 6, 26, 36, 2, C.METAL, 'rib'), paint: () => {
    tube(76, 100, -8, 2.9); muzzle.cage(99, -8); tube(66, 84, -14, 2.2); gripAr(C.BLACK, 3); guard(6, 20, 4); trigger(11, 4);
    part([[-78, -13], [28, -13], [34, -16], [76, -16], [78, -2], [44, 5], [-10, 6], [-24, 13], [-56, 13], [-62, 20], [-78, 20]], C.BLACK); rail(-20, 34, -14); slots(44, 70, -10, -1, 7, 1.6, -3); mark([[-73, -9], [-73, 16]], 1.8); mark([[-62, -3], [30, -3]], 1.5, C.EDGE);
  }}),
  'ash-12': rifle({name: 'ASh-12', item: 'ash-12-127x55-assault-rifle', support: [50, 8], muzzle: [110, -7], butt: [-88, 4], at: [-40, 32], loose: () => mag(-56, 8, 29, 42, 4, C.BLACK, 'rib'), paint: () => {
    tube(74, 88, -7, 4); muzzle.brake(86, -7, 7, 3, 24); gripAk(C.BLACK, 3); guard(6, 20, 4); trigger(11, 4); part([[-88, -13], [-20, -14], [76, -14], [76, 2], [30, 6], [-12, 7], [-24, 14], [-60, 14], [-66, 22], [-88, 22]], C.BLACK); for (let x = 36; x < 70; x += 11) mark([[x, -5], [x + 5, -5]], 3.4);
    part([[-20, -14], [-14, -30], [50, -30], [58, -14], [50, -14], [45, -23], [-9, -23], [-13, -14]], C.METAL); rail(-10, 46, -30); mark([[-83, -9], [-83, 18]], 1.8); mark([[-58, -7], [-34, -7]], 4, C.DARK); part([[44, 4], [54, 3], [52, 27], [44, 27]], C.BLACK);
  }}),
  'scar-l': scar('SCAR-L', 'fn-scar-l-556x45-assault-rifle', false, C.BLACK),
  'scar-l-fde': scar('SCAR-L (FDE)', 'fn-scar-l-556x45-assault-rifle-fde', false, C.TAN),
  'scar-h': scar('SCAR-H', 'fn-scar-h-762x51-assault-rifle', true, C.BLACK),
  'scar-h-fde': scar('SCAR-H (FDE)', 'fn-scar-h-762x51-assault-rifle-fde', true, C.TAN),
  'scar-h-x17': scar('SCAR-H X-17', 'fn-scar-h-x-17-762x51-assault-rifle', true, '#7a6f5b', {lower: '#4d463a'}),
  g36: rifle({name: 'G36', item: 'hk-g36-556x45-assault-rifle', support: [66, 2], muzzle: [148, -7], butt: [-88, 6], at: [30, 32], loose: () => mag(15, 6, 20, 48, 13, '#5f5a50', 'window'), paint: () => {
    tube(96, 128, -7, 2.6); muzzle.flash(126, -7); stock.folder(-24, -7, -88); gripAk(C.BLACK, 4); guard(6, 15, 7); trigger(9, 7); part([[-28, -13], [46, -13], [46, 4], [38, 12], [14, 12], [12, 7], [-28, 6]], C.BLACK); part([[44, -14], [98, -12], [98, 0], [88, 4], [44, 5]], C.BLACK); for (let x = 52; x < 92; x += 10) mark([[x, -6], [x + 5, -6]], 3.4);
    part([[-24, -13], [-20, -32], [-4, -32], [2, -28], [44, -28], [54, -13], [44, -13], [38, -21], [-6, -21], [-10, -13]], C.BLACK); mark([[6, -6], [24, -6]], 4, C.DARK); mark([[-24, 0], [10, 0]], 1.4, C.EDGE);
  }}),
  g3: hk({name: 'G3', type: 'assault rifle', item: 'hk-g3-sef-762x51-battle-rifle', poly: '#4a5142', end: 130, guardEnd: 108, mz: true, mx: 16, mw: 26, ml: 36, mdx: 2, rx: -36, butt: [-94, 6], stock: () => stock.a2(-34, -7, -94, '#4a5142'), fore: () => { part([[47, -11], [106, -11], [106, 0], [98, 5], [47, 6]], '#4a5142'); slots(56, 100, -5, 1, 9, 1.5); }}),
  sa58: rifle({name: 'SA58', item: 'ds-arms-sa58-762x51-assault-rifle', support: [68, 4], muzzle: [150, -8], butt: [-94, 8], at: [30, 26], loose: () => mag(16, 5, 26, 38, 3, C.METAL, 'rib'), paint: ({left}) => {
    tube(96, 130, -8, 2.8); muzzle.flash(128, -8); tube(88, 112, -13, 2.2); post(114, -10, 12); part([[-24, -8], [-90, -3], [-94, 0], [-95, 28], [-86, 28], [-60, 14], [-24, 7]], C.BLACK); gripAk(C.BLACK, 5); guard(6, 16, 7); trigger(9, 7);
    part([[-28, -6], [48, -6], [46, 7], [-28, 7]], C.METAL); part([[-27, -15], [50, -15], [50, -5], [-27, -5]], C.METAL); part([[48, -15], [98, -14], [98, 1], [48, 6]], C.BLACK); for (let x = 56; x < 94; x += 9) mark([[x, -6], [x + 4, -6]], 3); wire([[30, -15], [34, -24], [54, -24]], 2.6, C.BLACK); flip(-20, -15, 7); if (!left) mark([[6, -10], [26, -10]], 4, C.DARK); mark([[-90, 2], [-90, 24]], 1.7); pin(44, 0, 1.8); pin(-18, 3);
  }}),
  m1a: rifle({name: 'M1A', item: 'springfield-armory-m1a-762x51-rifle', type: 'marksman rifle', grip: [-8, 12], support: [68, 4], muzzle: [188, -8], butt: [-100, 14], at: [30, 22], loose: () => mag(16, 5, 26, 32, 3, C.METAL, 'plain'), paint: ({left}) => {
    tube(112, 168, -8, 2.5); muzzle.flash(166, -8); post(158, -10, 11); tube(104, 138, -2, 2.6); sporter(104, -6, -100, C.WOOD, {drop: 8, h: 31, tip: 8}); guard(4, 15, 9); trigger(8, 8); part([[54, -14], [112, -13], [112, -6], [54, -6]], '#4b3a2c'); part([[-16, -5], [-14, -13], [-4, -16], [44, -15], [56, -12], [56, -4]], C.METAL); mark([[10, -9], [36, -9]], 3.4, C.DARK); flip(-10, -15, 7); if (!left) line([[40, -8], [46, -5]], 3.4);
  }}),
  sks: sks('SKS', 'toz-simonov-sks-762x39-carbine', {blade: true}),
  'op-sks': sks('OP-SKS', 'molot-arms-simonov-op-sks-762x39-carbine'),
  'svt-40': svt('SVT-40', 'tokarev-svt-40-762x54r-rifle'),
  'avt-40': svt('AVT-40', 'tokarev-avt-40-762x54r-automatic-rifle', true),
  'as-val': silent({name: 'AS VAL', item: 'as-val-9x39-special-assault-rifle', ml: 40}),
  'as-val-mod4': silent({name: 'AS VAL MOD.4', item: 'as-val-mod4-9x39-special-assault-rifle', ml: 46, mod: true}),
  vss: silent({name: 'VSS Vintorez', item: 'vss-vintorez-9x39-special-sniper-rifle', type: 'marksman rifle', wood: true, scope: true}),
  'sr-3m': kbp({name: 'SR-3M', ml: 42, foregrip: true, item: 'sr-3m-9x39-compact-assault-rifle'}),
  '9a-91': kbp({name: '9A-91', item: 'kbp-9a-91-9x39-compact-assault-rifle'}),
  'vsk-94': kbp({name: 'VSK-94', item: 'kbp-vsk-94-9x39-rifle', type: 'marksman rifle', can: true, fixed: true, scope: true}),
};
