// Machine guns, launchers and signal flares.
import {path, line} from '../lib/draw.js';
import {C, part, box, slab, tube, disc, mark, shine, slots, pin, wire, guard, trigger, rail, railUnder, mag, drum, gripAk, gripAr, stock, muzzle, post, flip, bipod, scope, gun} from './kit.js';

const mg = (o) => gun({type: 'machine gun', grip: [-3, 21], ...o});
const ammoBox = (x, y, w, h, col) => { slab(x, y, x + w, y + h, col, 2); mark([[x + 4, y + 6], [x + w - 4, y + 6]], 1.6); mark([[x + 4, y + h - 5], [x + w - 4, y + h - 5]], 1.4); };
function belt(x, y, n = 5) { for (let i = 0; i < n; i++) line([[x + i * 4.2, y - i * 0.7], [x + i * 4.2 + 0.6, y + 7 - i * 0.7]], 3, C.BRASS); }

function pk(name, item, o = {}) {
  const thick = o.pkp ? 6 : 3.4, furn = o.furn;
  return mg({name, item, support: [64, 12], muzzle: [o.pkp ? 178 : 190, -6], butt: [-98, 10], at: [40, 30], loose: () => ammoBox(18, 12, 46, 34, '#4c5238'), paint: ({left, noMag}) => {
    tube(70, 168, -6, thick); if (o.pkp) { slots(82, 160, -8, -4, 14, 1.4); muzzle.brake(160, -6, 5, 2, 18); } else muzzle.flash(168, -6);
    tube(70, 130, 4, 2.8); part([[122, -10], [132, -10], [132, 7], [122, 7]], C.METAL); post(o.pkp ? 126 : 160, -9, 14); bipod(o.pkp ? 96 : 118, 6, 48, 16);
    part([[-26, -8], [-60, -7], [-98, -3], [-101, 28], [-92, 30], [-70, 18], [-26, 8]], furn); part([[-84, 2], [-56, 0], [-56, 7], [-84, 13]], C.DARK, {w: 2, flat: true});
    gripAk(furn, 7); guard(6, 18, 9); trigger(10, 9);
    part([[-28, -10], [70, -10], [74, -6], [74, 6], [64, 12], [-28, 9]], C.METAL); part([[-12, -18], [44, -18], [50, -10], [-14, -10]], C.METAL);
    if (!noMag) belt(28, -2, 5); else mark([[28, 2], [46, 2]], 4, C.DARK);
    wire([[62, -12], [66, -24], [88, -24]], 3.4, furn); flip(30, -18, 9); mark([[-20, 2], [20, 2]], 1.5, C.EDGE); pin(-18, 5); pin(56, 4);
  }});
}
function m60(name, item, col, short) {
  const e = short ? 128 : 140;
  return mg({name, item, support: [66, 14], muzzle: [e + 18, -7], butt: [-94, 8], at: [38, 32], loose: () => ammoBox(18, 12, 40, 38, '#5a5f46'), paint: ({noMag}) => {
    tube(80, e, -7, 3.6); muzzle.brake(e, -7, 4.6, 3, 18); tube(80, 116, 3, 3.4); post(e - 8, -10, 12); bipod(110, 6, 50, 10);
    part([[-26, -13], [-90, -11], [-94, -8], [-94, 24], [-86, 25], [-62, 8], [-26, 7]], col); gripAr(C.BLACK, 6); guard(6, 18, 8); trigger(10, 8);
    part([[-28, -14], [56, -14], [56, 8], [-28, 8]], C.METAL); part([[-10, -21], [44, -21], [50, -14], [-14, -14]], C.METAL); rail(-6, 42, -21);
    part([[54, -14], [92, -14], [92, 6], [54, 8]], col); slots(60, 88, -10, 0, 6, 2); part([[62, 7], [73, 7], [71, 30], [62, 30]], C.BLACK);
    if (!noMag) belt(26, -5, 5); else mark([[26, -2], [44, -2]], 4, C.DARK); wire([[58, -15], [62, -25], [84, -25]], 3, C.BLACK); mark([[-20, 0], [18, 0]], 1.5, C.EDGE);
  }});
}
const rpd = (name, item, side) => mg({name, item, support: [64, 7], muzzle: [176, -6], butt: [-94, 10], at: [30, 30], loose: () => drum(30, 28, 21, C.METAL), paint: ({left}) => {
  tube(84, 176, -6, 3); tube(84, 138, 3, 2.4); post(166, -8, 14); part([[130, -9], [139, -9], [139, 6], [130, 6]], C.METAL); bipod(148, -2, 52, 14);
  part([[-24, -8], [-52, -6], [-92, -3], [-97, 28], [-88, 30], [-62, 16], [-24, 8]], C.WOOD); part([[-9, 6], [7, 6], [2, 33], [-12, 31]], C.WOOD); guard(6, 18, 8); trigger(10, 8);
  part([[-26, -10], [52, -10], [52, 8], [-26, 8]], C.METAL); part([[-4, -16], [44, -16], [50, -10], [-8, -10]], C.METAL); part([[50, -12], [88, -10], [88, 5], [72, 9, 50, 8]], C.WOOD);
  if (side && left) slab(-20, -6, 10, 3, C.DARK); flip(40, -16, 8); mark([[-20, 2], [44, 2]], 1.5, C.EDGE); pin(-18, 5);
}});
// One hand-held flare tube. The colour band says which flare it is.
const flare = (name, item, cap, fw) => gun({name, type: 'signal flare', item, hands: 1, grip: [0, 0], support: [-14, 0], muzzle: [30, 0], paint: () => {
  tube(-26, 26, 0, 4.6, '#a9aca5'); tube(-26, -18, 0, 5.2, C.GREY); tube(20, 30, 0, 5.2, cap); tube(4, 9, 0, 4.6, cap); if (fw) { tube(11, 14, 0, 4.6, '#3d72b0'); tube(-2, 1, 0, 4.6, '#4f9a45'); }
  line([[-26, 0], [-32, 2, -33, 8]], 1.6); mark([[-14, -1], [0, -1]], 1.2);
}});

export const HEAVY = {
  pkm: pk('PKM', 'kalashnikov-pkm-762x54r-machine-gun', {furn: C.WOOD}),
  pkp: pk('PKP', 'kalashnikov-pkp-762x54r-infantry-machine-gun', {furn: C.BLACK, pkp: true}),
  m60e4: m60('M60E4', 'us-ordnance-m60e4-762x51-light-machine-gun', C.BLACK),
  m60e6: m60('M60E6', 'us-ordnance-m60e6-762x51-light-machine-gun', C.BLACK, true),
  'm60e6-fde': m60('M60E6 (FDE)', 'us-ordnance-m60e6-762x51-light-machine-gun-fde', C.TAN, true),
  rpd: rpd('RPD', 'degtyarev-rpd-762x39-machine-gun'),
  rpdn: rpd('RPDN', 'degtyarev-rpdn-762x39-machine-gun', true),
  msgl: gun({name: 'M32A1 MSGL', type: 'grenade launcher', item: 'milkor-m32a1-msgl-40mm-grenade-launcher', grip: [-3, 20], support: [68, 16], muzzle: [98, -12], butt: [-76, 6], paint: () => {
    tube(60, 98, -12, 7, C.METAL); tube(92, 98, -12, 8, C.METAL); stock.ar(-16, -6, -76); gripAr(C.BLACK, 4); guard(6, 18, 7); trigger(10, 7);
    part([[-18, -14], [16, -18], [16, 6], [-18, 6]], C.BLACK); slab(14, -25, 60, 16, '#474b43', 6); for (const y of [-14, -3, 7]) { mark([[22, y], [52, y]], 3); }
    part([[10, -30], [72, -30], [72, -24], [10, -24]], C.METAL); rail(12, 70, -30); part([[58, 2], [76, 0], [76, 6], [72, 7], [70, 30], [61, 30], [60, 16]], C.BLACK);
  }}),
  fn40gl: gun({name: 'FN40GL', type: 'grenade launcher', item: 'fn40gl-mk2-40mm-grenade-launcher', grip: [-3, 20], support: [44, 4], muzzle: [72, -6], butt: [-82, 6], paint: () => {
    tube(18, 72, -6, 7, C.METAL); tube(66, 72, -6, 8, C.METAL); stock.ar(-16, -6, -82, C.TAN); gripAr(C.TAN, 4); guard(6, 18, 6); trigger(10, 6);
    part([[-20, -14], [22, -14], [22, 6], [-20, 6]], C.TAN); part([[24, -2], [60, -2], [58, 7], [26, 8]], C.TAN); slots(30, 54, 1, 5, 6, 1.6); rail(-16, 60, -15); flip(-8, -18, 10);
  }}),
  'rshg-2': gun({name: 'RShG-2', type: 'rocket launcher', item: 'rshg-2-725mm-rocket-launcher', grip: [0, 12], support: [30, 12], muzzle: [104, -6], butt: [-44, 4], paint: () => {
    tube(-92, 104, -6, 9.5, C.GREEN); tube(-98, -88, -6, 11.5, '#3c4232'); tube(96, 108, -6, 11.5, '#3c4232'); for (const x of [-62, 52]) tube(x, x + 5, -6, 10, '#3c4232');
    part([[-10, 4], [32, 4], [30, 9], [-8, 9]], C.METAL); trigger(6, 9); flip(20, -16, 14); flip(-28, -16, 12); mark([[-80, -6], [-40, -6]], 3, '#b9a944'); line([[-58, 5], [0, 26, 54, 5]], 2.6);
  }}),
  'flare-white': flare('ROP-30 flare (white)', 'rop-30-reactive-flare-cartridge-white', '#e6e4da'),
  'flare-red': flare('RSP-30 flare (red)', 'rsp-30-reactive-signal-cartridge-red', '#b5322a'),
  'flare-green': flare('RSP-30 flare (green)', 'rsp-30-reactive-signal-cartridge-green', '#4f9a45'),
  'flare-blue': flare('RSP-30 flare (blue)', 'rsp-30-reactive-signal-cartridge-blue', '#3d72b0'),
  'flare-yellow': flare('RSP-30 flare (yellow)', 'rsp-30-reactive-signal-cartridge-yellow', '#d8b231'),
  'flare-special-yellow': flare('RSP-30 flare (special yellow)', 'rsp-30-reactive-signal-cartridge-special-yellow', '#e08a24'),
  'flare-firework': flare('RSP-30 flare (firework)', 'rsp-30-reactive-signal-cartridge-firework', '#c34a8a', true),
};
