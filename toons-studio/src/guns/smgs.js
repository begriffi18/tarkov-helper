// Submachine guns that are not built on a rifle receiver.
import {path, line} from '../lib/draw.js';
import {C, part, box, slab, tube, disc, mark, shine, slots, pin, wire, guard, trigger, rail, railUnder, mag, gripAk, gripAr, stock, muzzle, post, flip, gun} from './kit.js';

const smg = (o) => gun({type: 'submachine gun', grip: [-3, 20], ...o});
// HK's roller-delayed family: tube on top, pressed receiver below.
export function hk(o) {
  const {end, guardEnd, rx = -34, mx = 17, mw = 14} = o, y = -9;
  return gun({type: 'submachine gun', ...o, grip: [-3, 20], support: [Math.min(70, (mx + mw + 4 + guardEnd) / 2), 2], muzzle: [end + (o.mz ? 20 : 0), y], butt: o.butt, at: [mx + mw / 2 + 3, 32],
    loose: () => mag(mx, 4, mw, o.ml ?? 48, o.mdx ?? 9, C.METAL, o.mstyle ?? 'rib'), paint: ({left}) => {
      tube(guardEnd - 2, end, y, 2.6, C.METAL); if (o.mz) muzzle.flash(end - 2, y);
      if (o.wood !== false) o.stock?.();
      part([[-9, 4], [7, 4], [5, 14, 2, 31], [-13, 29], [-9, 14, -11, 7]], o.poly ?? C.BLACK); guard(6, mx - 1, 6); trigger(10, 6);
      tube(mx + 8, guardEnd + 1, y - 7, 2.6, C.METAL);
      part([[rx, -14], [mx + mw + 5, -14], [mx + mw + 5, 2], [mx + mw + 1, 9], [mx - 2, 9], [mx - 4, 5], [rx + 14, 5], [rx, 1]], C.METAL);
      part([[-14, -2], [13, -2], [12, 6], [-13, 6]], o.poly ?? C.BLACK);
      o.fore();
      part([[guardEnd - 2, -5], [guardEnd - 1, -21], [guardEnd + 5, -21], [guardEnd + 6, -5]], C.METAL);
      part([[rx + 6, -14], [rx + 8, -21], [rx + 17, -21], [rx + 19, -14]], C.DARK);
      if (left) { mark([[mx + 16, -16], [mx + 24, -16]], 3, C.EDGE); } else { mark([[8, -10], [24, -10]], 4, C.DARK); shine([[8, -12.4], [24, -12.4]], 1.2); }
      mark([[rx + 6, -6], [mx + mw, -6]], 1.3, C.EDGE); pin(-9, 2); pin(10, 2);
    }});
}
const wideGuard = (x0, x1, col = C.BLACK) => () => { part([[x0, -12], [x1, -12], [x1, -1], [x1 - 8, 5, x0, 4]], col); slots(x0 + 8, x1 - 7, -8, 0, 5, 1.4); };
// Dragunov's little Kedr family.
function kedr(o) {
  return smg({...o, support: [36, 2], muzzle: [o.can ? 102 : 52, -7], butt: [-60, 6], at: [28, 26], loose: () => mag(21, 4, 12, 44, 4, C.METAL, 'rib'), paint: () => {
    if (o.can) muzzle.can(44, -7, 58, 6.5); else tube(44, 52, -7, 2.4);
    wire([[-22, -13], [-60, -10], [-60, 18]], 3); wire([[-22, -10], [-54, -6]], 2.4);
    gripAk(C.BLACK, 3); guard(6, 19, 4); trigger(10, 4);
    part([[-24, -14], [38, -14], [46, -11], [46, -2], [36, 4], [-22, 4]], C.METAL); post(40, -12, 8); flip(-16, -14, 6);
    mark([[6, -9], [20, -9]], 3, C.DARK); mark([[-18, -4], [34, -4]], 1.3, C.EDGE);
  }});
}

// FN P90. The magazine lies along the top.
function p90(name, item, body, decorate) {
  return smg({name, item, grip: [2, 10], support: [30, 12], muzzle: [66, -7], butt: [-72, 4], magOver: true, at: [-14, -20], loose: () => { part([[-50, -24], [20, -24], [24, -17], [-50, -17]], '#6a5a45'); for (let x = -45; x < 18; x += 5) mark([[x, -22], [x + 1, -19]], 1.6, C.BRASS); }, paint: () => {
    tube(50, 58, -7, 3); muzzle.cage(56, -7);
    const p = path([[-72, -15], [-68, -18], [30, -18], [44, -12], [54, -12], [54, -1], [46, 2], [45, 14, 38, 24], [26, 26], [20, 12, 13, 10], [6, 11, 5, 18], [3, 25], [-10, 25], [-14, 14, -22, 10], [-34, 8, -38, 22], [-68, 22], [-72, 18]]);
    part(p, body); decorate?.(p);
    line([[20, 11], [21, 3, 14, 2], [6, 2, 5, 11]], 2.2); trigger(12, 2);
    part([[-6, -28], [28, -28], [32, -18], [-10, -18]], C.DARK); rail(-2, 26, -28);
    mark([[-66, -8], [-20, -8]], 1.5, C.EDGE); mark([[-68, -12], [-68, 18]], 1.6); disc(33, -6, 2.6, C.METAL, {w: 2});
  }});
}
const mp9 = (name, item, o = {}) => smg({name, item, support: [32, 6], muzzle: [46, -8], butt: [-64, 8], at: [-5, 32], loose: () => mag(-6, 6, 11, 44, -6, '#4a4b46', 'plain'), paint: () => {
  tube(36, 46, -8, 3); wire([[-18, -8], [-64, -8], [-64, 20], [-54, 20]], 3, C.BLACK);
  part([[-20, -2], [44, -2], [44, 4], [36, 5], [34, 19], [25, 19], [24, 12], [10, 13], [6, 8], [3, 30], [-11, 30], [-9, 8], [-20, 4]], o.col ?? C.BLACK);
  slab(10, 2, 21, 9, '#1c1a1a', 3, {w: 1, flat: true}); trigger(13, 1);
  part([[-20, -14], [40, -14], [42, -2], [-20, -2]], C.METAL); rail(-16, 38, -14); mark([[6, -9], [18, -9]], 3.4, C.DARK);
}});
const mp7 = (name, item, o = {}) => smg({name, item, support: [38, 12], muzzle: [66, -8], butt: [-62, 4], at: [-6, 30], loose: () => mag(-7, 6, 12, 40, -4, C.METAL, 'plain'), paint: () => {
  tube(48, 56, -8, 2.6); muzzle.cage(54, -8); tube(-58, -22, -10, 2); tube(-58, -22, 0, 2); slab(-64, -14, -57, 20, C.BLACK, 2);
  part([[-24, -14], [46, -14], [50, -10], [50, 1], [20, 3], [16, 10], [7, 10], [4, 29], [-11, 29], [-9, 8], [-20, 5], [-24, 0]], o.col ?? C.BLACK);
  slab(9, 1, 18, 7, '#1c1a1a', 2, {w: 1, flat: true}); trigger(12, 0);
  rail(-20, 46, -14); part([[32, 1], [43, 1], [40, 24], [32, 24]], C.BLACK); flip(-14, -16); flip(40, -16); mark([[4, -8], [18, -8]], 3.6, C.DARK); mark([[24, -6], [45, -6]], 1.4, C.EDGE);
}});
const vector = (name, item, w) => smg({name, item, grip: [-4, 16], support: [42, 2], muzzle: [62, 1], butt: [-72, 4], at: [26, 38], loose: () => mag(19, 14, w, 40, -2, C.METAL, 'plain'), paint: () => {
  tube(44, 52, 1, 3); muzzle.cage(51, 1);
  wire([[-18, -8], [-70, -8]], 4, C.BLACK); part([[-74, -12], [-66, -12], [-66, 20], [-74, 20]], C.BLACK); wire([[-44, -6], [-68, 14]], 3, C.BLACK);
  part([[-10, 0], [6, 0], [0, 29], [-15, 27]], C.BLACK);
  part([[6, 5], [14, 5], [16, 18], [30, 24], [36, 20], [46, 7], [46, -8], [-20, -8], [-20, 2]], C.BLACK); slab(7, 2, 15, 12, '#1c1a1a', 3, {w: 2, flat: true}); trigger(10, 2);
  part([[-22, -18], [44, -18], [48, -12], [48, -4], [-22, -4]], C.METAL); rail(-20, 44, -18); mark([[18, -10], [34, -10]], 4, C.DARK); mark([[20, 2], [30, 16]], 1.6, C.EDGE); flip(-14, -20); flip(38, -20);
}});
const uziPro = (name, item, stocked) => smg({name, item, support: [30, 8], muzzle: [46, -8], ...(stocked ? {butt: [-62, 6]} : {hands: 1}), at: [-4, 32], loose: () => mag(-6, 6, 11, 46, 0, C.METAL, 'plain'), paint: () => {
  tube(38, 46, -8, 3); if (stocked) { wire([[-22, -6], [-62, -4], [-62, 20]], 3, C.BLACK); wire([[-22, 1], [-56, 3]], 2.6, C.BLACK); }
  part([[-22, -3], [42, -3], [42, 6], [30, 9], [20, 6], [17, 24], [7, 26], [6, 30], [-9, 30], [-10, 4], [-22, 3]], C.BLACK); slab(8, 4, 17, 20, '#1c1a1a', 3, {w: 1, flat: true}); trigger(11, 3);
  box(-22, -15, 40, -3, C.METAL); rail(-18, 38, -15); mark([[4, -9], [16, -9]], 3.6, C.DARK);
}});

export const SMGS = {
  mp5: hk({name: 'MP5', item: 'hk-mp5-9x19-submachine-gun-navy-3-round-burst', end: 86, guardEnd: 76, butt: [-88, 6], stock: () => stock.a2(-32, -7, -88, C.BLACK), fore: wideGuard(37, 75)}),
  mp5k: hk({name: 'MP5K', item: 'hk-mp5k-9x19-submachine-gun', end: 54, guardEnd: 50, rx: -28, ml: 36, mdx: 5, butt: [-76, 6], stock: () => stock.folder(-26, -7, -76), fore: () => part([[35, -12], [50, -12], [50, 2], [47, 24], [38, 24], [35, 6]], C.BLACK)}),
  ump: smg({name: 'UMP 45', item: 'hk-ump-45-acp-submachine-gun', support: [52, 2], muzzle: [78, -8], butt: [-76, 6], at: [26, 34], loose: () => mag(18, 6, 16, 50, 0, C.METAL, 'window'), paint: () => {
    tube(64, 78, -8, 3.2); stock.folder(-24, -7, -76); gripAr(C.BLACK, 3); guard(6, 17, 6); trigger(10, 6);
    part([[-26, -15], [66, -15], [68, -10], [68, 0], [58, 4], [38, 4], [36, 12], [16, 12], [14, 6], [-20, 6], [-26, 0]], C.BLACK);
    rail(-20, 24, -15); mark([[10, -8], [26, -8]], 4, C.DARK); mark([[-20, -2], [14, -2]], 1.4, C.EDGE); for (let x = 42; x < 64; x += 8) mark([[x, -5], [x + 3, -5]], 3); post(62, -15, 7);
  }}),
  mp7a1: mp7('MP7A1', 'hk-mp7a1-46x30-submachine-gun'),
  mp7a2: mp7('MP7A2', 'hk-mp7a2-46x30-submachine-gun', {col: '#3d4144'}),
  mp9: mp9('MP9', 'bt-mp9-9x19-submachine-gun'),
  'mp9-n': mp9('MP9-N', 'bt-mp9-n-9x19-submachine-gun', {col: '#3f4345'}),
  p90: p90('P90', 'fn-p90-57x28-submachine-gun', C.BLACK),
  // The red finish is our own, not the game's artwork.
  'p90-scourge': p90('P90 (red)', 'fn-p90-57x28-submachine-gun-scourge', '#7c2723', () => { for (let x = -60; x < 50; x += 22) mark([[x, 18], [x + 12, -4]], 3, '#2a1414'); }),
  ppsh: smg({name: 'PPSh-41', item: 'ppsh-41-762x25-submachine-gun', support: [44, 2], muzzle: [112, -8], butt: [-100, 16], at: [34, 26], loose: () => { part([[26, 0], [42, 0], [42, 14], [26, 14]], C.METAL); disc(34, 26, 20, C.METAL); disc(34, 26, 9, C.METAL, {w: 2}); }, paint: () => {
    part([[28, -3], [-6, -3], [-22, 0], [-40, 0, -98, 2], [-102, 34], [-92, 35], [-30, 20, -6, 17], [4, 8], [28, 8]], C.WOOD); guard(6, 19, 8); trigger(11, 8);
    box(-16, -15, 42, -3, C.METAL);
    part([[42, -15], [104, -15], [114, -2], [104, -2], [42, -2]], C.METAL); for (let x = 50; x < 100; x += 12) mark([[x, -8.5], [x + 6, -8.5]], 4); post(100, -15, 7); flip(6, -15, 7); mark([[4, -10], [16, -10]], 3, C.DARK);
  }}),
  kedr: kedr({name: 'PP-91 Kedr', item: 'pp-91-kedr-9x18pm-submachine-gun'}),
  'kedr-b': kedr({name: 'PP-91-01 Kedr-B', item: 'pp-91-01-kedr-b-9x18pm-submachine-gun', can: true}),
  klin: kedr({name: 'PP-9 Klin', item: 'pp-9-klin-9x18pmm-submachine-gun'}),
  uzi: smg({name: 'UZI', item: 'iwi-uzi-9x19-submachine-gun', support: [40, 2], muzzle: [72, -8], butt: [-68, 8], at: [-3, 34], loose: () => mag(-7, 6, 12, 46, 0, C.METAL, 'plain'), paint: () => {
    tube(54, 72, -8, 2.6); tube(54, 60, -8, 4.4); wire([[-24, 0], [-50, 6], [-68, -4], [-68, 24]], 3); part([[-9, 2], [7, 2], [7, 30], [-9, 30]], C.BLACK); guard(7, 20, 4); trigger(12, 4);
    part([[-26, -16], [52, -16], [54, -12], [54, 0], [-26, 4]], C.METAL); part([[24, -6], [53, -6], [53, 5], [24, 7]], C.BLACK); slots(29, 48, -2, 3, 5, 1.4); mark([[2, -9], [16, -9]], 3.6, C.DARK); mark([[-22, -12], [48, -12]], 1.3, C.EDGE); flip(-20, -16); flip(44, -16); box(10, -20, 16, -16, C.DARK, {w: 2.4});
  }}),
  'uzi-pro-pistol': uziPro('UZI PRO Pistol', 'iwi-uzi-pro-pistol-9x19-submachine-gun', false),
  'uzi-pro-smg': uziPro('UZI PRO SMG', 'iwi-uzi-pro-smg-9x19-submachine-gun', true),
  'vector-45': vector('Vector .45', 'tdi-kriss-vector-gen2-45-acp-submachine-gun', 14),
  'vector-9': vector('Vector 9x19', 'tdi-kriss-vector-gen2-9x19-submachine-gun', 11),
  'sr-2m': smg({name: 'SR-2M Veresk', item: 'sr-2m-veresk-9x21-submachine-gun', support: [44, 10], muzzle: [64, -7], butt: [-62, 4], at: [-4, 32], loose: () => mag(-7, 6, 12, 46, -2, C.METAL, 'plain'), paint: () => {
    muzzle.cage(54, -7); wire([[-20, -15], [-60, -15]], 2.6); part([[-65, -17], [-59, -17], [-59, 14], [-65, 14]], C.METAL); part([[-9, 2], [7, 2], [4, 29], [-11, 29]], C.BLACK); guard(6, 19, 4); trigger(11, 4);
    part([[-24, -14], [30, -14], [30, 4], [-24, 4]], C.METAL); part([[28, -13], [54, -13], [54, 0], [50, 3], [47, 22], [38, 22], [37, 4], [28, 4]], C.BLACK); mark([[4, -8], [18, -8]], 3.4, C.DARK); post(50, -13, 7); rail(-16, 24, -14);
  }}),
};
