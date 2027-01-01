// Shotguns that are not Saigas.
import {path, line} from '../lib/draw.js';
import {C, part, box, slab, tube, disc, mark, shine, slots, pin, wire, guard, trigger, rail, railUnder, mag, drum, gripAk, gripAr, stock, sporter, muzzle, post, flip, gun} from './kit.js';

const sg = (o) => gun({type: 'shotgun', grip: [-6, 12], ...o});
// Tube-fed: barrel over magazine tube, with a pump or a fixed forend.
const tubeFed = (o) => { const f = o.furn ?? C.BLACK, e = o.end, t = o.tube ?? e - 24, [f0, f1] = o.fore ?? [56, 98]; return sg({...o, support: [Math.min(70, (f0 + f1) / 2), 6], muzzle: [e, -9], butt: [-96, 14], ...(o.pistol ? {grip: [-3, 20]} : {}), paint: ({left}) => {
  tube(38, e, -9, 3.6, o.metal); tube(38, t, 1, 3.2, o.metal); part([[t - 7, -11], [t - 2, -11], [t - 2, 5], [t - 7, 5]], C.METAL, {w: 3});
  if (o.pistol) { stock[o.stock ?? 'folder'](-20, -7, -94); gripAr(f, 4); } else sporter(-14, -7, -96, f, {drop: 8, h: 30});
  if (o.shield) { part([[52, -17], [e - 26, -17], [e - 26, -12], [52, -12]], C.METAL); slots(60, e - 32, -14.5, -14.5, 7, 2.6); }
  guard(4, 20, 7); trigger(10, 6); part([[-20, -13], [-14, -15], [44, -15], [46, -11], [46, 5], [34, 7], [-16, 7], [-20, 0]], o.recv ?? C.METAL);
  part([[f0, -4], [f1, -4], [f1 - 2, 8], [f0 + 2, 9]], f); if (o.pump !== false) slots(f0 + 7, f1 - 7, 0, 5, 7, 1.7); else mark([[f0 + 6, 3], [f1 - 7, 3]], 1.6);
  if (!left) { mark([[10, -9], [30, -9]], 5, C.DARK); shine([[10, -11.8], [30, -11.8]], 1.3); } mark([[14, 5], [34, 5]], 2.4, C.DARK); pin(-8, 2); pin(6, 3); if (o.rail) rail(-12, 40, -15); if (o.rib) { box(46, -14.5, e - 2, -12.8, C.METAL, {w: 2, flat: true}); } box(e - 6, -15, e - 2, -12, C.DARK, {w: 2, flat: true}); o.extra?.(e);
}}); };
const aa12 = (name, item, o) => sg({name, item, grip: [-3, 20], support: [62, 6], muzzle: [124, -6], butt: [-96, 6], at: [36, 34], loose: () => (o.drum ? drum(36, 34, 26, C.BLACK) : mag(20, 8, 27, 48, 6, C.BLACK, 'rib')), paint: () => {
  tube(96, 124, -6, 4.6); part([[-22, -14], [-92, -14], [-98, -10], [-98, 22], [-88, 22], [-60, 8], [-22, 8]], C.BLACK); gripAr(C.BLACK, 6); guard(6, 18, 8); trigger(10, 8);
  part([[-30, -17], [98, -17], [100, -12], [100, 4], [52, 10], [-30, 10]], C.BLACK); for (let x = 62; x < 94; x += 10) mark([[x, -2], [x + 5, -2]], 4); mark([[10, -9], [32, -9]], 5, C.DARK); mark([[-24, 2], [54, 2]], 1.5, C.EDGE);
  if (o.high) { part([[-20, -17], [-17, -29], [-10, -29], [-7, -17]], C.METAL); part([[84, -17], [87, -29], [92, -29], [95, -17]], C.METAL); } else { rail(-24, 90, -17); }
}});
const twin = (o) => { const e = o.end; return sg({...o, support: [54, 2], muzzle: [e, -8], paint: () => {
  if (o.sawn) part([[10, -10], [-4, -8], [-14, 4, -22, 26], [-10, 31], [-4, 16, 8, 10], [14, 6]], C.WOOD); else { sporter(4, -8, -98, C.WOOD, {drop: 10, h: 30}); }
  tube(28, e, -10, 3.6, C.BLUED); tube(28, e - 0.5, -5, 3.4, C.BLUED); part([[34, -3], [78, -3], [74, 5], [36, 7]], C.WOOD); mark([[40, 2], [70, 1]], 1.5, C.WOODD); guard(4, 20, 7); trigger(9, 6); trigger(14, 6);
  part([[-4, -12], [10, -15], [34, -14], [34, 5], [10, 8], [-2, 4]], C.STEEL); mark([[6, -6], [28, -7]], 1.5); pin(29, 0, 2); part([[-2, -12], [-9, -16], [-4, -18], [6, -14]], C.DARK, {w: 2.4, flat: true}); if (!o.sawn) disc(e - 3, -14.5, 1.3, C.BRASS, {w: 1.6, flat: true});
}}); };

export const SHOTGUNS = {
  'mp-133': tubeFed({name: 'MP-133', item: 'mp-133-12ga-pump-action-shotgun', end: 148, furn: C.WOOD}),
  'mp-153': tubeFed({name: 'MP-153', item: 'mp-153-12ga-semi-automatic-shotgun', end: 172, tube: 112, fore: [48, 104], pump: false, rib: true}),
  'mp-155': tubeFed({name: 'MP-155', item: 'mp-155-12ga-semi-automatic-shotgun', end: 172, tube: 108, fore: [48, 102], pump: false, rib: true, furn: C.WOOD, recv: C.BLACK}),
  m870: tubeFed({name: 'Model 870', item: 'remington-model-870-12ga-pump-action-shotgun', end: 140, tube: 122, recv: C.BLACK}),
  '590a1': tubeFed({name: '590A1', item: 'mossberg-590a1-12ga-pump-action-shotgun', end: 146, tube: 138, shield: true, furn: '#3a4038'}),
  m3: tubeFed({name: 'M3 Super 90', item: 'benelli-m3-super-90-12ga-dual-mode-shotgun', end: 142, tube: 124, pistol: true, fore: [50, 100], recv: C.BLACK}),
  'ks-23m': tubeFed({name: 'KS-23M', item: 'toz-ks-23m-23x75mm-pump-action-shotgun', end: 132, tube: 108, fore: [58, 104], pistol: true, stock: 'wireSide', metal: '#4a4d4c'}),
  'mp-43': twin({name: 'MP-43-1C', item: 'mp-43-1c-12ga-double-barrel-shotgun', end: 176, butt: [-98, 14]}),
  'mp-43-sawn': twin({name: 'MP-43 sawed-off', item: 'mp-43-12ga-sawed-off-double-barrel-shotgun', end: 86, sawn: true, hands: 1}),
  'aa-12-gen1': aa12('AA-12 Gen 1', 'mps-auto-assault-12-gen-1-12ga-automatic-shotgun', {high: true}),
  'aa-12-gen2': aa12('AA-12 Gen 2', 'mps-auto-assault-12-gen-2-12ga-automatic-shotgun', {drum: true}),
  'toz-106': sg({name: 'TOZ-106', item: 'toz-106-20ga-bolt-action-shotgun', grip: [-3, 20], support: [52, 4], muzzle: [88, -8], butt: [-82, 10], at: [27, 20], loose: () => mag(18, 4, 18, 26, 0, C.METAL, 'plain'), paint: ({left}) => {
    tube(58, 88, -8, 3.4); wire([[-18, -2], [-82, -2], [-82, 22]], 3.2); part([[-86, -4], [-79, -4], [-79, 24], [-86, 24]], C.METAL); gripAk(C.WOOD, 2); guard(6, 17, 5); trigger(10, 5); part([[-20, -5], [72, -6], [68, 4], [40, 7], [-20, 5]], C.WOOD); tube(-18, 46, -9, 4.4); mark([[4, -9], [18, -9]], 3, C.DARK); post(82, -11, 6);
    if (!left) { line([[-6, -9], [-10, 0]], 4.4); line([[-6, -9], [-10, 0]], 2, C.STEEL); }
  }}),
  'mts-255': sg({name: 'MTs-255-12', item: 'mts-255-12-12ga-shotgun', support: [64, 4], muzzle: [158, -11], butt: [-96, 14], paint: () => {
    tube(44, 158, -11, 3.8, C.BLUED); sporter(-4, -8, -96, C.WOOD, {drop: 10, h: 30}); guard(4, 18, 9); trigger(10, 8); part([[-14, -14], [-6, -21], [50, -21], [50, -13], [46, -13], [46, 9], [-10, 8]], C.METAL); slab(13, -17, 42, 11, '#4b4e4e', 4); for (const y of [-9, -1, 6]) mark([[18, y], [35, y]], 2.6);
    part([[48, -6], [98, -6], [94, 4], [50, 7]], C.WOOD); mark([[56, 1], [90, 0]], 1.5, C.WOODD); box(50, -17, 154, -15.4, C.METAL, {w: 2, flat: true}); part([[-10, -14], [-16, -20], [-11, -22], [-5, -15]], C.DARK, {w: 2.4, flat: true});
  }}),
};
