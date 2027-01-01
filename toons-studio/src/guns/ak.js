// Kalashnikovs and the guns built on the same receiver.
import {path, line} from '../lib/draw.js';
import {C, part, box, slab, tube, mark, shine, slots, pin, wire, guard, trigger, rail, railUnder, mag, drum, gripAk, gripAr, stock, sporter, muzzle, post, flip, bipod, gun} from './kit.js';

const MAGS = {
  545: [13, 20, 56, 11], 762: [13, 21, 55, 19], 556: [13, 20, 55, 12], 308: [13, 25, 42, 5], 9: [18, 13, 58, 5], 12: [12, 24, 48, 9], 366: [13, 21, 34, 9], 300: [13, 20, 50, 15],
};
// o: barrel (x where it ends), stock [kind, end, colour], guard (colour and shape of the handguard), mag [size, colour, style].
function ak(o) {
  const y = -2.5, mz = o.mz ?? 'ak74', [size, magCol = C.BLACK, style = 'rib'] = o.mag, M = MAGS[size], metal = o.metal ?? C.METAL;
  const guardEnd = o.guardEnd ?? 84, gasEnd = o.gasEnd ?? guardEnd + 14, sight = o.sight ?? o.barrel - 14;
  const loose = o.drum ? () => { box(16, 4, 34, 18, magCol); drum(27, 38, 25, magCol); } : () => mag(M[0], 5, M[1], M[2], M[3], magCol, style);
  const end = muzzleEnd[mz](o.barrel);
  return gun({name: o.name, type: o.type ?? 'assault rifle', item: o.item, grip: [-3, 21], support: [Math.min(66, guardEnd - 14), 5], muzzle: [end, y], butt: o.stock ? [o.stock[1], 14] : [-26, 2],
    loose, at: [30, 32], paint: ({left}) => {
      tube(guardEnd - 4, o.barrel + 1, y, o.thick ?? 2.6, metal);
      if (o.rod !== false && !o.can) line([[guardEnd, 4], [Math.max(guardEnd, sight + 8), 4]], 2.2);
      if (o.gas !== false) { part([[gasEnd - 14, -15], [gasEnd - 1, -10], [gasEnd + 1, 1], [gasEnd - 12, 1]], metal); }
      if (o.sight !== null) part([[sight - 4, 1], [sight - 4, -6], [sight - 2, -20], [sight + 3, -20], [sight + 6, -6], [sight + 5, 1]], metal);
      muzzle[mz](o.barrel, y, ...(o.mzArgs ?? []));
      if (o.stock) stock[o.stock[0]](-26, -7, o.stock[1], o.stock[2]);
      if (o.stock?.[0] === 'thumbhole') { /* the grip is part of the stock */ } else if (o.pistol === 'ar') gripAr(o.grip ?? C.BLACK); else gripAk(o.grip ?? C.BLACK);
      guard(6, 17, 8); trigger(9, 8);
      box(-26, -10, 46, 8, metal);
      part([[-25, -10], [-22, -18, -12, -18], [34, -17], [34, -10]], metal);
      if (o.topRail) rail(-20, 48, -17); else {
        for (const x of [-8, 4, 16]) line([[x, -16], [x, -12]], 1.6);
        part([[34, -10], [35, -20], [52, -16], [52, -8]], C.DARK);
      }
      handguard[o.guard[0]](guardEnd, o.guard[1]);
      if (o.can) { const [x0, l, r = 7.5] = o.can; muzzle.can(x0, y, l, r); }
      if (o.extra) o.extra();
      if (o.sideRail && left) { slab(-18, -5, 12, 3, C.DARK, 2); pin(-12, -1); pin(6, -1); }
      if (!left) { shine([[-10, 1], [22, -4]], 2.6); mark([[6, -9], [28, -9]], 2.6); } else shine([[-20, 5], [38, 5]], 1.5);
      pin(-20, 5); pin(4, 5);
    }});
}
const muzzleEnd = {ak74: (x) => x + 20, slant: (x) => x + 12, cone: (x) => x + 16, none: (x) => x, brake: (x) => x + 18, cage: (x) => x + 11, flash: (x) => x + 22};
const handguard = {
  classic(x, col) { // two rounded halves with a gap for the gas tube
    part([[50, -15], [x - 2, -14], [x - 2, -7], [50, -7]], col);
    part([[46, -5], [x, -4], [x - 2, 6], [x - 20, 11, 46, 8]], col);
    mark([[52, 2], [x - 6, 2]]);
  },
  ribbed(x, col) {
    part([[50, -15], [x - 2, -14], [x - 2, -7], [50, -7]], col);
    part([[46, -5], [x, -4], [x - 2, 6], [x - 20, 11, 46, 8]], col);
    for (const y of [0, 4]) mark([[54, y], [x - 7, y]], 1.3);
    slots(56, x - 8, -13, -9, 4, 1.3);
  },
  rails(x, col) { part([[46, -14], [x, -14], [x, 7], [46, 8]], col); rail(50, x, -14); railUnder(52, x - 1, 7); for (let i = 56; i < x - 6; i += 12) mark([[i, -4], [i + 6, -4]], 3); },
  long(x, col) { part([[46, -14], [x, -12], [x, 5], [46, 8]], col); rail(50, x, -14); for (let i = 54; i < x - 8; i += 11) mark([[i, -4], [i + 5, -4]], 3.2); },
  sport(x, col) { part([[44, -6], [x, -5], [x + 2, 0, x - 2, 4], [46, 10]], col); part([[50, -15], [x - 12, -14], [x - 12, -7], [50, -7]], col); mark([[52, 2], [x - 8, 1]]); },
};

const WOOD = ['classic', C.WOOD], POLY = ['ribbed', C.BLACK], fixedW = ['akFixed', -89, C.WOOD], fixedB = ['folder', -89], skel = ['skeleton', -84];
const K = 'kalashnikov-', R = '-545x39-assault-rifle';
const ak74 = (name, item, o) => ak({name, item, barrel: 126, mag: [545, C.BAKE], guard: WOOD, grip: C.BAKE, stock: fixedW, ...o});
const krink = (name, item, o) => ak({name, item, barrel: 72, guardEnd: 62, gasEnd: 72, sight: 67, rod: false, mz: 'cone', mag: [545, C.BAKE], guard: WOOD, grip: C.BAKE, stock: ['skeleton', -84], ...o});
const ak100 = (name, item, size, o) => ak({name, item, barrel: 126, mag: [size], guard: POLY, stock: fixedB, sideRail: true, ...o});
const SHORT = {barrel: 104, mz: 'cone', rod: false, sight: 97, gasEnd: 94, guardEnd: 80};
const akms = (name, item, o) => ak({name, item, barrel: 125, mz: 'slant', mag: [762, C.METAL], guard: WOOD, grip: '#4b2c1d', stock: ['under', -84], ...o});

export const AKS = {
  akmn: ak({name: 'AKMN', item: K + 'akmn-762x39-assault-rifle', barrel: 125, mz: 'slant', mag: [762, C.METAL], guard: WOOD, grip: '#4b2c1d', stock: fixedW, sideRail: true}),
  akms: akms('AKMS', K + 'akms-762x39-assault-rifle'),
  akmsn: akms('AKMSN', K + 'akmsn-762x39-assault-rifle', {sideRail: true}),
  'ak-74': ak74('AK-74', K + 'ak-74' + R),
  'ak-74n': ak74('AK-74N', K + 'ak-74n' + R, {sideRail: true}),
  'aks-74': ak74('AKS-74', K + 'aks-74' + R, {stock: skel}),
  'aks-74n': ak74('AKS-74N', K + 'aks-74n' + R, {stock: skel, sideRail: true}),
  'ak-74m': ak100('AK-74M', K + 'ak-74m' + R, 545),
  'aks-74u': krink('AKS-74U', K + 'aks-74u' + R),
  'aks-74un': krink('AKS-74UN', K + 'aks-74un' + R, {sideRail: true}),
  'aks-74ub': krink('AKS-74UB', K + 'aks-74ub' + R, {mz: 'none', can: [70, 52, 7.5]}),
  'ak-101': ak100('AK-101', K + 'ak-101-556x45-assault-rifle', 556),
  'ak-102': ak100('AK-102', K + 'ak-102-556x45-assault-rifle', 556, SHORT),
  'ak-103': ak100('AK-103', K + 'ak-103-762x39-assault-rifle', 762),
  'ak-104': ak100('AK-104', K + 'ak-104-762x39-assault-rifle', 762, SHORT),
  'ak-105': ak100('AK-105', K + 'ak-105' + R, 545, SHORT),
  'ak-12': ak({name: 'AK-12', item: K + 'ak-12' + R, barrel: 120, mag: [545, C.BLACK, 'window'], guard: ['rails', C.BLACK], guardEnd: 90, gasEnd: 104, topRail: true, stock: ['ar', -90], pistol: 'ar', rod: false}),
  'ak-308': ak({name: 'AK-308', item: K + 'ak-308-762x51-assault-rifle', barrel: 126, mag: [308, C.BLACK, 'window'], guard: ['rails', C.BLACK], guardEnd: 90, gasEnd: 104, topRail: true, stock: ['ar', -92], pistol: 'ar', rod: false, mz: 'brake'}),
  'ak-50': ak({name: 'AK-50', item: 'theakguy-ak-50-50-bmg-anti-materiel-rifle', type: 'marksman rifle', barrel: 190, thick: 4.4, mag: [308, C.METAL], guard: ['rails', C.BLACK], guardEnd: 118, gasEnd: 136, sight: null, topRail: true, stock: ['ar', -98], pistol: 'ar', rod: false, mz: 'brake', mzArgs: [9, 3, 26],
    extra: () => bipod(112, 8, 50, -6)}),
  'rpk-16': ak({name: 'RPK-16', item: 'rpk-16-545x39-light-machine-gun', type: 'machine gun', barrel: 158, thick: 3.2, drum: true, mag: [545], guard: ['rails', C.BLACK], guardEnd: 90, gasEnd: 106, topRail: true, stock: ['ar', -90], rod: false, mz: 'cage', extra: () => bipod(104, 3, 48, -10)}),
  'rd-704': ak({name: 'RD-704', item: 'rifle-dynamics-rd-704-762x39-assault-rifle', ...SHORT, mz: 'brake', mag: [762, C.METAL], guard: ['long', C.BLACK], stock: ['ar', -88], pistol: 'ar', guardEnd: 86, gasEnd: 98, topRail: true}),
  velociraptor: ak({name: 'Velociraptor', item: 'aklys-defense-velociraptor-300-blackout-assault-rifle', barrel: 90, guardEnd: 76, sight: null, gas: false, rod: false, mz: 'none', can: [74, 66, 8.5], mag: [300], guard: ['long', C.BLACK], stock: ['ar', -88], pistol: 'ar', topRail: true}),
  'sag-ak-545': ak({name: 'SAG AK-545', item: 'sag-ak-545-545x39-carbine', type: 'carbine', barrel: 126, guardEnd: 98, gasEnd: 109, mag: [545], guard: ['long', C.BLACK], stock: ['ar', -88], pistol: 'ar', topRail: true, rod: false, mz: 'brake'}),
  'sag-ak-545-short': ak({name: 'SAG AK-545 Short', item: 'sag-ak-545-short-545x39-carbine', type: 'carbine', barrel: 100, guardEnd: 84, gas: false, sight: 94, mag: [545], guard: ['long', C.BLACK], stock: ['ar', -88], pistol: 'ar', topRail: true, rod: false, mz: 'brake'}),
  'vpo-136': ak({name: 'VPO-136 Vepr-KM', item: 'molot-arms-vpo-136-vepr-km-762x39-carbine', type: 'carbine', barrel: 125, mz: 'none', mag: [762, C.METAL], guard: WOOD, grip: '#4b2c1d', stock: fixedW}),
  'vpo-209': ak({name: 'VPO-209', item: 'molot-arms-vpo-209-366-tkm-carbine', type: 'carbine', barrel: 125, mz: 'slant', mag: [366, C.METAL], guard: ['classic', '#9a6030'], grip: '#4b2c1d', stock: ['akFixed', -89, '#9a6030']}),
  'vpo-101': ak({name: 'VPO-101 Vepr-Hunter', item: 'molot-arms-vpo-101-vepr-hunter-762x51-carbine', type: 'carbine', barrel: 140, thick: 3.4, mz: 'none', mag: [308, C.METAL], guardEnd: 88, guard: ['sport', C.WOOD], rod: false, grip: C.WOOD, stock: ['thumbhole', -94, C.WOOD]}),
  'saiga-9': ak({name: 'Saiga-9', item: 'saiga-9-9x19-carbine', type: 'carbine', barrel: 112, guardEnd: 80, gas: false, sight: 92, rod: false, mz: 'none', mag: [9], guard: POLY, stock: skel}),
  'pp-19-01': ak({name: 'PP-19-01 Vityaz', item: 'pp-19-01-vityaz-9x19-submachine-gun', type: 'submachine gun', barrel: 90, guardEnd: 78, gas: false, sight: 88, rod: false, mz: 'cage', mag: [9], guard: POLY, stock: skel}),
  'saiga-12k-v10': ak({name: 'Saiga-12K ver.10', item: 'saiga-12k-ver10-12ga-semi-automatic-shotgun', type: 'shotgun', barrel: 124, thick: 4.2, guardEnd: 82, rod: false, mz: 'none', mag: [12], guard: POLY, stock: fixedB}),
  'saiga-12k-auto': ak({name: 'Saiga-12K automatic', item: 'saiga-12k-12ga-automatic-shotgun', type: 'shotgun', barrel: 118, thick: 4.2, guardEnd: 88, rod: false, mz: 'brake', mzArgs: [7], mag: [12], drum: true, guard: ['rails', C.BLACK], topRail: true, pistol: 'ar', stock: ['ar', -90]}),
  'saiga-12k-redline': ak({name: 'Saiga-12K Redline', item: 'saiga-12k-12ga-automatic-shotgun-redline', type: 'shotgun', barrel: 118, thick: 4.2, guardEnd: 98, gas: false, sight: null, rod: false, mz: 'brake', mzArgs: [7], mag: [12], drum: true, guard: ['long', '#8e2a26'], topRail: true, pistol: 'ar', stock: ['ar', -90, '#8e2a26']}),
};
