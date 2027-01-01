// Handguns, revolvers and the signal pistol.
import {g, path, line} from '../lib/draw.js';
import {C, part, box, slab, tube, disc, mark, shine, slots, pin, trigger, railUnder, muzzle, gun} from './kit.js';

const thin = {w: 3.6}, Y = -8;
// slide: x from and to, and its height. frame and slideCol are colours. style: round (Tokarev, 1911), square, open (Beretta), eagle.
function pistol(o) {
  const [x0, x1, h = 10] = o.slide, top = -13, col = o.slideCol ?? C.BLACK, frame = o.frame ?? C.BLACK, gripCol = o.gripCol ?? frame, rake = o.rake ?? 5, gl = o.gripLen ?? 27, end = o.can ? x1 + o.can : o.barrel ?? x1;
  return gun({name: o.name, type: 'pistol', item: o.item, hands: 1, grip: [-3, 12], support: [1, 16], muzzle: [end, Y], at: [-rake, 16],
    loose: () => part([[-6, 4], [5, 4], [5 - rake, gl + 2], [-7 - rake, gl + 1]], C.METAL, thin),
    paint: ({left, noMag}) => {
      if (o.barrel) tube(x1 - 3, o.barrel, Y, 2.2, o.barrelCol ?? C.STEEL);
      if (o.can) muzzle.can(x1 - 2, Y + (o.canDrop ?? 0), o.can + 2, o.canR ?? 5.6);
      // grip, then trigger guard, then frame
      part([[-9, 0], [7, 0], [6 - rake * 0.4, 12, 6 - rake, gl], [-9 - rake, gl - 1], [-9 - rake * 0.9, gl * 0.5, -12, 4]], gripCol, thin);
      if (o.panel) part([[-6, 5], [3, 5], [3 - rake, gl - 4], [-7 - rake, gl - 5]], o.panel, {w: 2.4});
      else slots(-5, -6 - rake * 0.5, 8, gl - 6, 2, 1.3, -rake * 0.6);
      if (!noMag) box(-9.5 - rake, gl - 0.5, 7 - rake, gl + 2.5, C.DARK, {w: 3, flat: true});
      line([[6, 2], [7, 11, 12, 11], [20, 11, 19, 1]], 2.2); trigger(10, 1);
      part([[-12, -5], [(o.dust ?? x1 - 4), -5], [(o.dust ?? x1 - 4), 1], [20, 2], [-9, 3], [-13, 0]], frame, thin);
      if (o.rail) { mark([[x1 - 14, -0.5], [x1 - 14, 1.5]], 1.4); mark([[x1 - 10, -0.5], [x1 - 10, 1.5]], 1.4); }
      // slide
      if (o.style === 'eagle') part([[x0, top - 1], [x0 + 18, top - 1], [x0 + 24, top - 3], [x1, top - 3], [x1, -4], [x0, -3]], col, thin);
      else if (o.style === 'open') { part([[x0, top], [x1, top], [x1, top + 5], [x1 - 20, top + 5.5], [x1 - 22, top + h], [x0, top + h]], col, thin); tube(x1 - 19, x1 + 2, Y + 0.6, 2, C.STEEL); }
      else if (o.style === 'round') part([[x0, top + 3], [x0 + 1, top, x0 + 5, top], [x1 - 1, top], [x1, top + 2], [x1, top + h - 1], [x0, top + h]], col, thin);
      else part([[x0, top], [x1 - 2, top], [x1, top + 3], [x1, top + h], [x0, top + h]], col, thin);
      slots(x0 + 3, x0 + 9, top + 2.5, top + h - 2, 4, 1.1);
      if (o.frontCuts) slots(x1 - 11, x1 - 5, top + 2.5, top + h - 2, 3, 1.1);
      if (!left) mark([[10, top + 2], [19, top + 2]], 3, o.portCol ?? C.STEEL); else { mark([[4, -3], [10, -3]], 1.6); }
      box(x1 - 6, top - 3 - (o.style === 'eagle' ? 2 : 0), x1 - 3, top - (o.style === 'eagle' ? 2 : 0), C.DARK, {w: 2, flat: true}); box(x0 + 1, top - 3, x0 + 5, top, C.DARK, {w: 2, flat: true});
      if (o.hammer) part([[x0 - 1, -6], [x0 - 5, -12], [x0 - 2, -13], [x0 + 2, -7]], C.DARK, {w: 2.6, flat: true});
      if (o.extra) o.extra(x0, x1);
    }});
}
const eagle = (name, item, o) => pistol({name, item: `magnum-research-desert-eagle-${item}-pistol${o?.suffix ?? ''}`, slide: [-16, 52, 11], style: 'eagle', slideCol: C.BLUED, frame: C.BLUED, gripCol: C.DARK, hammer: true, gripLen: 31, dust: 46, ...o});

function revolver(o) {
  const r = o.r ?? 9, cy = o.cy ?? -8, by = o.by ?? cy - 5, col = o.col ?? C.STEEL, x = o.cx ?? 14;
  return gun({name: o.name, type: o.type ?? 'revolver', item: o.item, hands: 1, grip: [-4, 13], support: [1, 17], muzzle: [o.barrel, by], paint: () => {
    part([[-10, -4], [5, 0], [4, 10, -2, o.gl ?? 28], [-17, (o.gl ?? 28) - 3], [-13, 10, -13, 2]], o.gripCol ?? C.BLACK, thin);
    line([[5, 2], [6, 12, 13, 12], [20, 11, 19, 2]], 2.2); trigger(11, 2);
    part([[x + r - 2, by - 5], [o.barrel, by - 5], [o.barrel, by + (o.lug ?? 8)], [x + r - 2, cy + 7]], col, thin);
    part([[-11, -5], [-8, cy - r - 2], [x + r + 3, cy - r - 2], [x + r + 3, cy + r + 3], [4, cy + r + 4], [-8, 2]], col, thin);
    slab(x - r, cy - r + 1, x + r, cy + r, o.drumCol ?? C.GREY, 2.5, thin);
    slots(x - r + 6, x + r - 4, cy - r + 4, cy + r - 3, 2, 2);
    part([[-9, -9], [-14, -15], [-10, -17], [-5, -10]], C.DARK, {w: 2.6, flat: true});
    box(o.barrel - 6, by - 8, o.barrel - 2, by - 5, C.DARK, {w: 2, flat: true});
    for (let i = x + r + 8; i < o.barrel - 8; i += 8) mark([[i, by - 1.5], [i + 3, by - 1.5]], 1.6);
  }});
}

export const PISTOLS = {
  'glock-17': pistol({name: 'Glock 17', item: 'glock-17-9x19-pistol', slide: [-13, 35], rail: true, rake: 7}),
  'glock-18c': pistol({name: 'Glock 18C', item: 'glock-18c-9x19-machine-pistol', slide: [-13, 35], rail: true, rake: 7, extra: (a, b) => slots(b - 14, b - 8, -12, -10.5, 2, 2)}),
  'glock-19x': pistol({name: 'Glock 19X', item: 'glock-19x-9x19-pistol', slide: [-13, 32], rail: true, rake: 7, frame: C.TAN, slideCol: C.TAND}),
  tt: pistol({name: 'TT-33', item: 'tokarev-tt-33-762x25-tt-pistol', slide: [-13, 36, 9], style: 'round', frame: C.BLUED, slideCol: C.BLUED, panel: '#2a2422', rake: 2, hammer: true, dust: 30}),
  'tt-gold': pistol({name: 'TT-33 (golden)', item: 'tokarev-tt-33-762x25-tt-pistol-golden', slide: [-13, 36, 9], style: 'round', frame: C.GOLD, slideCol: C.GOLD, panel: '#3b2a20', rake: 2, hammer: true, dust: 30}),
  pm: pistol({name: 'Makarov PM', item: 'makarov-pm-9x18pm-pistol', slide: [-12, 28, 9], style: 'round', frame: C.BLUED, slideCol: C.BLUED, panel: '#6b2f20', gripLen: 24, hammer: true, dust: 20}),
  'pm-t': pistol({name: 'Makarov PM (t)', item: 'makarov-pm-t-9x18pm-pistol', slide: [-12, 28, 9], barrel: 34, style: 'round', frame: C.BLUED, slideCol: C.BLUED, panel: '#6b2f20', gripLen: 24, hammer: true, dust: 20}),
  pb: pistol({name: 'PB silenced', item: 'pb-9x18pm-silenced-pistol', slide: [-12, 20, 9], can: 48, canR: 5.4, style: 'round', frame: C.BLUED, slideCol: C.BLUED, panel: '#2a2422', gripLen: 25, hammer: true, dust: 19}),
  aps: pistol({name: 'Stechkin APS', item: 'stechkin-aps-9x18pm-machine-pistol', slide: [-14, 42, 9.5], style: 'round', frame: C.BLUED, slideCol: C.BLUED, panel: '#6b2f20', gripLen: 30, rake: 4, hammer: true, dust: 34}),
  apb: pistol({name: 'Stechkin APB', item: 'stechkin-apb-9x18pm-silenced-machine-pistol', slide: [-14, 38, 9.5], can: 48, canR: 5.4, style: 'round', frame: C.BLUED, slideCol: C.BLUED, panel: '#2a2422', gripLen: 30, rake: 4, hammer: true, dust: 34}),
  m1911a1: pistol({name: 'M1911A1', item: 'colt-m1911a1-45-acp-pistol', slide: [-14, 41, 9.5], style: 'round', frame: C.GREY, slideCol: '#565b5d', panel: '#5d3320', gripLen: 30, rake: 6, hammer: true, dust: 30}),
  m45a1: pistol({name: 'M45A1', item: 'colt-m45a1-45-acp-pistol', slide: [-14, 41, 9.5], style: 'round', frame: C.TAN, slideCol: C.TAND, panel: '#5b5345', gripLen: 30, rake: 6, hammer: true, rail: true, frontCuts: true}),
  'usp-45': pistol({name: 'USP .45', item: 'hk-usp-45-acp-pistol', slide: [-14, 37, 11], gripLen: 30, hammer: true, rail: true, slideCol: '#3c3f42'}),
  m9a3: pistol({name: 'M9A3', item: 'beretta-m9a3-9x19-pistol', slide: [-14, 40, 10], style: 'open', frame: C.TAN, slideCol: C.TAND, gripCol: C.TAN, gripLen: 29, hammer: true, rail: true}),
  p226r: pistol({name: 'P226R', item: 'sig-p226r-9x19-pistol', slide: [-14, 36, 10.5], gripLen: 29, hammer: true, rail: true, frame: '#3b3e41'}),
  grach: pistol({name: 'MP-443 Grach', item: 'yarygin-mp-443-grach-9x19-pistol', slide: [-14, 37, 10.5], gripLen: 29, rake: 6, hammer: true, slideCol: C.METAL, rail: true}),
  'pl-15': pistol({name: 'PL-15', item: 'lebedev-pl-15-9x19-pistol', slide: [-14, 40, 9], gripLen: 29, rake: 7, rail: true, frontCuts: true}),
  'sr-1mp': pistol({name: 'SR-1MP Gyurza', item: 'serdyukov-sr-1mp-gyurza-9x21-pistol', slide: [-14, 32, 10], barrel: 37, barrelCol: C.METAL, gripLen: 30, rake: 4, hammer: true, rail: true}),
  'five-seven': pistol({name: 'Five-seveN', item: 'fn-five-seven-mk2-57x28-pistol', slide: [-14, 40, 10.5], gripLen: 29, rail: true, frontCuts: true}),
  'five-seven-fde': pistol({name: 'Five-seveN (FDE)', item: 'fn-five-seven-mk2-57x28-pistol-fde', slide: [-14, 40, 10.5], gripLen: 29, rail: true, frontCuts: true, frame: C.TAN, slideCol: C.TAND}),
  'deagle-l5': eagle('Desert Eagle L5 .50', 'l5-50-ae', {slide: [-16, 46, 11], dust: 40, extra: (a, b) => slots(b - 10, b - 5, -14, -11, 2, 2.2)}),
  'deagle-l5-357': eagle('Desert Eagle L5 .357', 'l5-357', {slide: [-16, 46, 11], dust: 40, slideCol: '#2b2d30', frame: '#2b2d30', extra: (a, b) => slots(b - 10, b - 5, -14, -11, 2, 2.2)}),
  'deagle-l6': eagle('Desert Eagle L6', 'l6-50-ae', {slideCol: C.STEEL, frame: C.STEEL, portCol: C.DARK, rail: true}),
  // The tiger finish is our own stripes, not the game's artwork.
  'deagle-l6-wts': eagle('Desert Eagle L6 (tiger)', 'l6-50-ae', {suffix: '-wts', slideCol: '#c98f35', frame: '#c98f35', rail: true, extra: (a, b) => { for (let i = a + 14; i < b - 3; i += 7) mark([[i, -14.5], [i + 2.4, -6]], 2); }}),
  'deagle-xix': eagle('Desert Eagle Mk XIX', 'mk-xix-50-ae', {rail: true}),
  'rsh-12': revolver({name: 'RSh-12', item: 'rsh-12-127x55-revolver', r: 12, cx: 18, cy: -8, by: -1, lug: 7, barrel: 72, col: C.METAL, drumCol: '#4b4e4e', gl: 32}),
  'rhino-50ds': revolver({name: 'Chiappa Rhino 50DS', item: 'chiappa-rhino-50ds-357-revolver', by: -5, barrel: 54, lug: 7, drumCol: '#4b4e4e', col: C.BLACK, gripCol: C.WOOD}),
  'rhino-200ds': revolver({name: 'Chiappa Rhino 200DS', item: 'chiappa-rhino-200ds-9x19-revolver', by: -5, barrel: 36, lug: 7, drumCol: C.STEEL, col: C.STEEL, gripCol: C.BLACK, gl: 25}),
  'sp-81': gun({name: 'SP-81 signal pistol', type: 'signal pistol', item: 'zid-sp-81-26x75-signal-pistol', hands: 1, grip: [-4, 13], support: [1, 17], muzzle: [36, -9], paint: () => {
    part([[-10, -4], [5, 0], [3, 10, -3, 27], [-16, 24], [-12, 10, -12, 2]], C.BLACK, thin);
    line([[5, 2], [6, 11, 12, 11], [18, 10, 17, 1]], 2.2); trigger(10, 1);
    part([[-11, -6], [-7, -14], [8, -15], [8, 1], [-8, 3]], C.METAL, thin);
    part([[6, -16], [32, -15.5], [36, -17], [36, -1.5], [32, -3], [6, -2]], C.GREY, thin);
    part([[-9, -10], [-14, -15], [-10, -17], [-5, -12]], C.DARK, {w: 2.6, flat: true}); pin(6, 0, 1.6);
  }}),
  // A plastic disc shooter of our own design.
  'toy-gun': gun({name: 'Toy disc gun', type: 'toy gun', item: '20x1mm-toy-gun', hands: 1, grip: [-3, 12], support: [1, 16], muzzle: [36, -8], paint: () => {
    part([[-9, -2], [6, -2], [3, 24], [-12, 23]], '#d9a62e', thin);
    line([[6, 2], [7, 11, 12, 11], [18, 11, 17, 1]], 2.2); trigger(10, 1);
    part([[-13, -14], [22, -16], [36, -12], [36, -4], [18, 2], [-12, 2]], '#2f7d86', thin);
    disc(4, -7, 5, '#d9a62e', {w: 2.6}); mark([[16, -8], [33, -8]], 2.4);
  }}),
};
