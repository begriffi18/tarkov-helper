// Bolt-action, single-shot and lever-action rifles, and the Dragunov rifles.
import {path, line} from '../lib/draw.js';
import {C, part, box, slab, tube, disc, mark, shine, slots, pin, wire, guard, trigger, rail, railUnder, mag, gripAk, gripAr, stock, sporter, muzzle, post, flip, scope, bipod, gun} from './kit.js';

const bolt = (x, y, down = 1) => { mark([[x - 10, y], [x + 4, y]], 4.4); mark([[x - 10, y], [x + 4, y]], 2.2, C.STEEL); line([[x, y], [x - 4, y + 9 * down]], 4.6); line([[x, y], [x - 4, y + 9 * down]], 2, C.STEEL); disc(x - 5, y + 10 * down, 2.6, C.STEEL, {w: 2.4, flat: true}); };
const sr = (o) => gun({type: 'sniper rifle', grip: [-4, 14], ...o});

// Full-length military wood.
const mosin = (name, item, sniper) => sr({name, item, grip: [-6, 12], support: [68, 6], muzzle: [212, -7], butt: [-106, 14], paint: ({left}) => {
  tube(170, 212, -7, 2.5); post(205, -9, 10);
  part([[176, -9], [176, -2], [60, 5], [34, 6], [8, 8], [-16, 12, -30, 18], [-102, 31], [-107, 30], [-104, 1], [-40, 0, -24, -4], [-10, -9], [60, -11]], C.WOOD);
  part([[18, 6], [38, 6], [34, 15], [20, 15]], C.METAL); guard(4, 18, 9); trigger(9, 8);
  for (const x of [96, 146]) tube(x, x + 5, -6, 5.4, C.METAL); tube(-6, 58, -9, 4.2, C.METAL); flip(66, -10, 6);
  if (!left) bolt(8, -9, sniper ? 1 : 0.2); else mark([[-4, -9], [20, -9]], 2, C.STEEL); if (sniper) scope(-18, 52, -14, {high: 8, bell: 5.6, r: 3.6}); mark([[74, -2], [168, -5]], 1.4, C.WOODD); mark([[-102, 4], [-103, 27]], 1.6);
}});
// Dragunov pattern: open stock, long ribbed handguard.
const svd = (o) => sr({type: 'marksman rifle', ...o, grip: [-3, 20], support: [68, 4], muzzle: [o.end + 22, -6], butt: [-94, 10], at: [28, 26], loose: () => mag(16, 4, 27, 36, 5, C.METAL, 'rib'), paint: ({left}) => {
  tube(100, o.end, -6, o.thick ?? 2.8); muzzle.flash(o.end, -6); part([[106, -13], [120, -11], [120, -3], [106, -3]], C.METAL); post(o.end - 7, -8, 11);
  if (o.fixed) part([[-24, -8], [-92, -4], [-96, 28], [-88, 29], [-50, 24], [-16, 32], [-8, 30], [-10, 20], [-28, 16], [-74, 18], [-76, 7], [-24, 5]], o.furn); else { stock.skeleton(-24, -8, -92); part([[-90, -6], [-58, -7], [-58, -1], [-90, 1]], o.furn, {w: 3}); gripAk(o.furn); }
  guard(6, 17, 8); trigger(10, 8); part([[-26, -11], [48, -11], [48, 7], [-26, 7]], C.METAL); part([[-25, -11], [-20, -17], [36, -17], [40, -11]], C.METAL);
  part([[46, -14], [104, -13], [104, 3], [62, 7, 46, 7]], o.furn); for (let x = 56; x < 100; x += 12) mark([[x, -6], [x + 6, -6]], 3); if (o.rail) rail(-20, 46, -17); scope(-26, 42, -19, {bell: 6.4}); if (!left) { shine([[-14, 1], [16, -4]], 2.4); mark([[6, -9], [28, -9]], 2.6); } if (o.bipod) bipod(98, 3, 48, 6);
}});
// Modern precision rifle in a metal chassis.
const chassis = (o) => { const col = o.col ?? C.BLACK, r = o.r ?? 3.4, e = o.end; return sr({...o, grip: [-3, 20], support: [68, 6], muzzle: [e + (o.can ?? 20), -8], butt: [o.buttX ?? -94, 8], at: [30, 24], loose: () => mag(17, 6, o.mw ?? 26, o.ml ?? 26, 2, C.METAL, 'plain'), paint: ({left}) => {
  tube(o.fore - 2, e, -8, r, o.barrelCol ?? C.METAL); if (o.can) muzzle.can(e - 2, -8, o.can + 2, 7.5); else muzzle.brake(e, -8, r + 2.2, 3, 20);
  const b = o.buttX ?? -94; part([[-22, -6], [b + 30, -5], [b + 30, -10], [b + 6, -10], [b, -6], [b, 27], [b + 9, 27], [b + 24, 13], [-22, 7]], col); mark([[b + 30, 2], [-30, 1]], 3.2); mark([[b + 6, -6], [b + 6, 23]], 1.6);
  gripAr(o.gripCol ?? C.BLACK, 5); guard(6, 17, 7); trigger(10, 7); part([[-26, -5], [o.fore, -6], [o.fore, 3], [52, 7], [46, 11], [14, 11], [12, 7], [-26, 7]], col); tube(-22, 56, -9, 4.6, o.actionCol ?? C.METAL); rail(-16, o.railEnd ?? 54, -14); if (!left) bolt(4, -8); scope(-20, 62, -16, {bell: 8.4}); for (let x = 62; x < o.fore - 8; x += 13) mark([[x, -1], [x + 7, -1]], 3); bipod(o.fore - 10, 3, 48, 8);
}}); };
// Hunting rifle with a one-piece stock.
const hunting = (o) => sr({...o, grip: [-8, 12], support: [66, 4], muzzle: [o.end, -8], butt: [-96, 14], paint: ({left}) => {
  tube(90, o.end, -8, 2.8, o.metal); sporter(100, -5, -96, o.wood, {drop: 7, h: 30, pad: o.pad, tip: 8}); guard(4, 18, 9); trigger(9, 8); o.action(left);
}});

export const SNIPERS = {
  'mosin-infantry': mosin('Mosin (Infantry)', 'mosin-762x54r-bolt-action-rifle-infantry'),
  'mosin-sniper': mosin('Mosin (Sniper)', 'mosin-762x54r-bolt-action-rifle-sniper', true),
  svds: svd({name: 'SVDS', item: 'svds-762x54r-sniper-rifle', end: 158, furn: C.BLACK}),
  tkpd: svd({name: 'TKPD', item: 'tkpd-93x64-carbine', end: 164, thick: 3.6, furn: '#4b4f45', fixed: true, rail: true, bipod: true}),
  'sv-98': chassis({name: 'SV-98', item: 'sv-98-762x54r-bolt-action-sniper-rifle', end: 176, fore: 108, col: C.WOOD, gripCol: C.WOOD}),
  'dvl-10': chassis({name: 'DVL-10', item: 'lobaev-arms-dvl-10-762x51-bolt-action-sniper-rifle', end: 84, can: 72, fore: 86, col: '#50544e', ml: 22}),
  't-5000m': chassis({name: 'T-5000M', item: 'orsis-t-5000m-762x51-bolt-action-sniper-rifle', end: 184, fore: 112, col: '#3b3d3c'}),
  axmc: chassis({name: 'AXMC', item: 'accuracy-international-axmc-338-lm-bolt-action-sniper-rifle', end: 190, fore: 120, r: 4, col: C.SAND, mw: 30, ml: 30}),
  'trg-m10': chassis({name: 'TRG M10', item: 'sako-trg-m10-338-lm-bolt-action-sniper-rifle', end: 188, fore: 116, r: 4, col: C.GREEN, mw: 30, ml: 30}),
  m700: hunting({name: 'Model 700', item: 'remington-model-700-762x51-bolt-action-sniper-rifle', end: 172, wood: C.BLACK, action: (left) => { tube(-18, 54, -9, 4.6); box(22, 7, 40, 11, C.METAL, {w: 3}); scope(-18, 60, -14, {bell: 8}); if (!left) bolt(2, -8); }}),
  'vpo-215': hunting({name: 'VPO-215 Gornostay', item: 'molot-arms-vpo-215-gornostay-366-tkm-bolt-action-rifle', end: 154, wood: C.BLACK, action: (left) => { tube(-16, 50, -9, 4.4); box(20, 7, 36, 18, C.METAL); scope(-16, 50, -13); if (!left) bolt(2, -8); }}),
  'mp-18': hunting({name: 'MP-18', item: 'mp-18-762x54r-single-shot-rifle', end: 158, wood: C.WOOD, action: () => { part([[-14, -10], [34, -12], [34, 6], [8, 10], [-12, 4]], C.STEEL); tube(34, 100, -9, 3.2); post(150, -10, 6); mark([[-6, -4], [26, -5]], 1.4); part([[-12, -9], [-17, -15], [-12, -17], [-7, -10]], C.DARK, {w: 2.4, flat: true}); pin(30, 3, 1.8); }}),
  mxlr: hunting({name: 'MXLR', item: 'marlin-mxlr-308-me-lever-action-rifle', end: 156, wood: '#6a5a4c', metal: '#a3a8a8', action: () => { tube(98, 148, -1, 2.6, '#a3a8a8'); tube(96, 103, -5, 7, '#a3a8a8'); part([[-16, -11], [42, -13], [42, 7], [-10, 8]], '#a3a8a8'); wire([[22, 9], [8, 20], [-8, 20], [-26, 27], [-30, 22], [-12, 12]], 2.6, '#a3a8a8'); mark([[6, -7], [26, -7]], 4, C.DARK); scope(-16, 56, -14, {bell: 7}); }}),
};
