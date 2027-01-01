// AR-15 pattern rifles and close relatives.
import {line} from '../lib/draw.js';
import {C, part, box, slab, tube, mark, shine, slots, pin, guard, trigger, rail, railUnder, mag, gripAr, stock, muzzle, post, flip, scope, bipod, gun} from './kit.js';

const Y = -9;
const lengths = {cage: 11, flash: 22, brake: 18, none: 0, ak74: 20};
// big: the longer receiver of the 7.62 rifles. fore: [kind, end, colour].
function ar(o) {
  const col = o.col ?? C.BLACK, big = o.big ? 1 : 0, mw = o.mw ?? (big ? 25 : 19), mx = o.mx ?? 15, front = mx + mw + 5, mz = o.mz ?? 'cage';
  const [fore, fEnd, fCol = col] = o.fore, [style, mLen, mDx, mCol = C.BLACK] = o.mag ?? (big ? ['window', 40, 3] : ['window', 46, 8]);
  return gun({name: o.name, type: o.type ?? 'assault rifle', item: o.item, grip: [-3, 21], support: [Math.min(72, (front + fEnd) / 2 + 6), 1], muzzle: [o.can ? o.can[0] + o.can[1] : o.barrel + lengths[mz], Y], butt: [o.stock?.[1] ?? -84, 4],
    loose: () => mag(mx, 8, mw, mLen, mDx, mCol, style), at: [mx + mw / 2 + mDx / 2, 8 + mLen / 2], paint: ({left}) => {
      tube(fEnd - 4, o.barrel + 1, Y, o.thick ?? 2.5, C.METAL);
      if (fore === 'tri' || fore === 'round' || o.post) { part([[fEnd + 6, Y + 4], [fEnd + 8, Y - 6], [fEnd + 14, Y - 18], [fEnd + 18, Y - 18], [fEnd + 22, Y + 4]], C.METAL); }
      if (!o.can) muzzle[mz](o.barrel, Y, ...(o.mzArgs ?? []));
      stock[o.stock?.[0] ?? 'ar'](-28, Y + 1, o.stock?.[1] ?? -84, o.stock?.[2] ?? (o.furniture ?? C.BLACK));
      gripAr(o.furniture ?? C.BLACK);
      guard(6, mx - 1, 7); trigger(9, 7);
      // lower, magazine well, upper
      part([[-28, -3], [front, -3], [front, 6], [mx + mw + 2, 13], [mx - 2, 13], [mx - 3, 8], [-10, 9], [-28, 2]], col);
      part([[-28, -3], [-28, -14], [-22, -16], [front, -16], [front, -3]], col);
      if (o.carry) { part([[-20, -16], [-18, -27], [22, -27], [30, -16], [20, -16], [16, -21], [-10, -21], [-12, -16]], col); } else rail(-24, front, -16);
      fores[fore](front, fEnd, fCol);
      if (o.can) muzzle.can(o.can[0], Y, o.can[1], o.can[2] ?? 7.5, o.can[3] ?? C.BLACK);
      if (!o.carry && !o.scope && o.irons !== false) { flip(-18, -18); if (!o.post && fore !== 'tri' && fore !== 'round') flip(fEnd - 7, -18); }
      if (o.scope) scope(-22, 62, -18, {bell: 8});
      if (!left) { mark([[8, -10], [24, -10]], 4, C.DARK); shine([[8, -12.4], [24, -12.4]], 1.2); pin(-19, -7, 2); mark([[-30, -14], [-24, -14]], 2.4); } else { shine([[14, 2], [20, 2]], 2.2); }
      pin(-6, 3); pin(5, 2); pin(front - 4, 3); mark([[mx, 1], [mx, 10]], 1.2);
      if (o.bipod) bipod(fEnd - 10, 0, 50, -10);
      if (o.extra) o.extra(front, fEnd);
    }});
}
const fores = {
  tri(x, end, col) { part([[x, -17], [end, -15], [end, -2], [x, 1]], col); slots(x + 7, end - 5, -15, -11, 6, 1.5); slots(x + 7, end - 5, -4, -1, 6, 1.5); }, // old triangular guard
  round(x, end, col) { part([[x, -17], [end, -16], [end, -2], [x, 0]], col); for (let i = x + 5; i < end - 2; i += 5) mark([[i, -15], [i, -3]], 1.2); },
  quad(x, end, col) { box(x, -16, end, 0, col); rail(x, end, -16); railUnder(x + 3, end, 0); for (let i = x + 6; i < end - 5; i += 9) mark([[i, -11], [i + 4, -11]], 2); for (let i = x + 4; i < end - 2; i += 4) mark([[i, -6], [i, -4]], 1.6, C.EDGE); },
  slim(x, end, col) { part([[x, -16], [end, -16], [end, -5], [end - 3, -2], [x, -1]], col); rail(x, end, -16); for (let i = x + 5; i < end - 7; i += 12) mark([[i, -8], [i + 6, -8]], 3.2); },
};

export const ARS = {
  m4a1: ar({name: 'M4A1', item: 'colt-m4a1-556x45-assault-rifle', barrel: 124, fore: ['round', 84], carry: true, mag: ['rib', 42, 7, C.GREY], post: true}),
  m16a1: ar({name: 'M16A1', item: 'colt-m16a1-556x45-assault-rifle', barrel: 158, fore: ['tri', 116], carry: true, mag: ['rib', 28, 2, C.GREY], stock: ['a2', -92], col: '#3d4043'}),
  m16a2: ar({name: 'M16A2', item: 'colt-m16a2-556x45-assault-rifle', barrel: 158, fore: ['round', 116], carry: true, mag: ['rib', 42, 7, C.GREY], stock: ['a2', -96]}),
  'adar-2-15': ar({name: 'ADAR 2-15', item: 'adar-2-15-556x45-carbine', type: 'carbine', barrel: 134, fore: ['round', 88, C.WOOD], furniture: C.WOOD, stock: ['a2', -90, C.WOOD], post: true}),
  'tx-15': ar({name: 'TX-15 DML', item: 'lone-star-tx-15-dml-556x45-carbine', type: 'carbine', barrel: 138, fore: ['slim', 124], mz: 'brake', col: '#4a4c4b'}),
  'model-1': ar({name: 'Radian Model 1', item: 'radian-weapons-model-1-fa-556x45-assault-rifle', barrel: 126, fore: ['slim', 112], mz: 'brake', col: '#595c5b', mag: ['window', 46, 8]}),
  'hk-416a5': ar({name: 'HK 416A5', item: 'hk-416a5-556x45-assault-rifle', barrel: 104, fore: ['quad', 86], thick: 3}),
  'hk-416a5-tan': ar({name: 'HK 416A5 (tan)', item: 'hk-416a5-556x45-assault-rifle-ral-8000', barrel: 104, fore: ['quad', 86], thick: 3, col: C.SAND, furniture: C.SAND}),
  'hk-417a2': ar({name: 'HK 417A2', item: 'hk-417a2-762x51-battle-rifle', big: true, barrel: 142, fore: ['quad', 100], thick: 3.2, stock: ['ar', -92]}),
  g28: ar({name: 'HK G28', item: 'hk-g28-762x51-marksman-rifle', type: 'marksman rifle', big: true, barrel: 150, fore: ['quad', 118], thick: 3.4, col: C.SAND, furniture: C.SAND, stock: ['ar', -94], scope: true, bipod: true}),
  'sr-25': ar({name: 'SR-25', item: 'knights-armament-company-sr-25-762x51-marksman-rifle', type: 'marksman rifle', big: true, barrel: 142, fore: ['slim', 118], scope: true, mag: ['rib', 40, 2], stock: ['ar', -92]}),
  'sr-25-taupe': ar({name: 'SR-25 (taupe)', item: 'knights-armament-company-sr-25-762x51-marksman-rifle-taupe', type: 'marksman rifle', big: true, barrel: 142, fore: ['slim', 118], scope: true, col: '#85786a', furniture: '#85786a', mag: ['rib', 40, 2], stock: ['ar', -92]}),
  rsass: ar({name: 'R11 RSASS', item: 'remington-r11-rsass-762x51-marksman-rifle', type: 'marksman rifle', big: true, barrel: 158, fore: ['quad', 122], thick: 3.4, stock: ['a2', -96], mz: 'brake', scope: true, bipod: true}),
  'mk-18': ar({name: 'Mk-18 Mjölnir', item: 'sword-international-mk-18-338-lm-marksman-rifle', type: 'marksman rifle', big: true, mw: 31, barrel: 186, thick: 4, fore: ['slim', 138], mz: 'brake', mzArgs: [7, 3, 22], mag: ['rib', 42, 2], stock: ['ar', -100], col: C.SAND, furniture: C.BLACK, scope: true, bipod: true}),
  mk47: ar({name: 'Mk47 Mutant', item: 'cmmg-mk47-mutant-762x39-assault-rifle', mw: 21, barrel: 120, fore: ['slim', 108], mz: 'brake', mag: ['rib', 50, 19]}),
  'nl545-di': ar({name: 'NL545 (DI)', item: 'custom-guns-nl545-di-545x39-assault-rifle', barrel: 120, fore: ['slim', 106], mz: 'ak74', mag: ['rib', 52, 11]}),
  'nl545-gp': ar({name: 'NL545 (GP)', item: 'custom-guns-nl545-gp-545x39-assault-rifle', barrel: 120, fore: ['quad', 94], mz: 'ak74', mag: ['rib', 52, 11], extra: (x) => box(x + 48, -23, x + 62, -18, C.METAL)}),
  mcx: ar({name: 'MCX', item: 'sig-mcx-300-blackout-assault-rifle', barrel: 88, fore: ['slim', 78], stock: ['wireSide', -78], mag: ['window', 44, 8]}),
  spear: ar({name: 'MCX-SPEAR', item: 'sig-mcx-spear-68x51-assault-rifle', big: true, barrel: 104, fore: ['slim', 92], can: [102, 46, 8, C.TAND], stock: ['ar', -84], col: C.TAN, furniture: C.TAN}),
  'stm-9': ar({name: 'STM-9', item: 'soyuz-tm-stm-9-gen2-9x19-carbine', type: 'carbine', mw: 13, barrel: 110, fore: ['slim', 98], mz: 'brake', mag: ['plain', 46, -6]}),
  mpx: ar({name: 'MPX', item: 'sig-mpx-9x19-submachine-gun', type: 'submachine gun', mw: 13, barrel: 78, fore: ['slim', 70], stock: ['wireSide', -74], mag: ['window', 50, 5]}),
  'qbz-191': ar({name: 'QBZ-191', item: 'norinco-qbz-191-58x42-assault-rifle', barrel: 118, fore: ['slim', 92], mag: ['rib', 48, 13], col: '#4a4d45', furniture: '#4a4d45'}),
  'type-20': ar({name: 'Howa Type 20', item: 'howa-type-20-556x45-assault-rifle', barrel: 108, fore: ['slim', 88], mag: ['window', 46, 8], stock: ['folder', -84, '#55585a'], col: '#3c3f41', furniture: '#55585a', extra: (x, e) => part([[e - 16, 1], [e - 6, 1], [e - 8, 27], [e - 15, 27]], C.BLACK)}),
};
