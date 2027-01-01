// Guns, drawn side-on. The origin is the top of the pistol grip and the muzzle points along +x.
import {g, shape, union, path, line} from './draw.js';

const METAL = '#3a3c3b', DARK = '#28292a', WOOD = '#8a4f28', WOODD = '#5f351a', EDGE = '#70746f';

// gun = {p, ang, sx, left}: where the grip is, its tilt, how foreshortened it is, and whether it points left.
export function gunPoint({p, ang, sx = 1, left}, [x, y]) {
  const c = Math.cos(ang), s = Math.sin(ang);
  return [p[0] + (left ? -1 : 1) * sx * (x * c - y * s), p[1] + x * s + y * c];
}
export const AKM = {grip: [-3, 21], handguard: [64, 5], muzzle: [136, -3], butt: [-88, 14]};

function magazine() {
  shape(path([[13, 6], [33, 6], [36, 32, 52, 54], [37, 63], [17, 38, 13, 6]]), METAL);
  line([[24, 14], [28, 36, 41, 55]], 2, EDGE);
}
// A loose magazine, centred on p.
export function akmMag(p, ang = 0) {
  g.save();
  g.translate(...p);
  g.rotate(ang);
  g.translate(-30, -34);
  magazine();
  g.restore();
}

export function akm(gun) {
  const {p, ang, sx = 1, left} = gun;
  g.save();
  g.translate(...p);
  g.scale(left ? -sx : sx, 1);
  g.rotate(ang);
  // barrel, cleaning rod, gas block, front sight, slanted muzzle brake
  shape(path([[80, -5], [128, -5], [128, 0], [80, 0]]), METAL);
  line([[84, 4], [118, 4]], 2.4);
  shape(path([[84, -15], [97, -10], [99, 1], [86, 1]]), METAL);
  shape(path([[109, -6], [111, -20], [116, -20], [119, -6], [118, 2], [109, 2]]), METAL);
  shape(path([[126, -7], [134, -7], [139, 2], [126, 2]]), DARK);
  // stock
  union([[path([[-22, -9], [-54, -7], [-88, -1], [-91, 28], [-84, 30], [-52, 14], [-22, 8]]), WOOD, WOODD]]);
  line([[-83, 0], [-85, 28]], 2);
  // curved, ribbed magazine
  if (!gun.noMag) magazine();
  // grip and trigger guard
  shape(path([[-9, 6], [7, 6], [1, 34], [-13, 32]]), '#4b2c1d');
  line([[5, 9], [8, 19, 15, 9]], 2.6);
  // receiver, ribbed top cover, rear sight
  shape(path([[-26, -10], [46, -10], [46, 8], [-26, 8]]), METAL);
  shape(path([[-25, -10], [-22, -18, -12, -18], [34, -17], [34, -10]]), METAL);
  for (const x of [-8, 4, 16]) line([[x, -16], [x, -12]], 1.8);
  shape(path([[34, -10], [35, -20], [52, -16], [52, -8]]), DARK);
  // wooden handguards
  shape(path([[50, -15], [82, -14], [82, -7], [50, -7]]), WOOD);
  shape(path([[46, -5], [84, -4], [82, 6], [64, 11, 46, 8]]), WOOD);
  line([[52, 2], [78, 2]], 1.8, WOODD);
  // The selector lever and ejection port are on the right side of the gun only.
  if (!left) {
    line([[-10, 1], [22, -4]], 3, EDGE);
    line([[6, -9], [28, -9]], 3, DARK);
  } else line([[-20, 2], [38, 2]], 1.8, EDGE);
  g.restore();
}

// Every gun a character can hold, by name. Points are in the gun's own drawing space (top of the grip at 0,0, muzzle
// along +x, AKM scale): grip and handguard are where the two hands go, muzzle is where the flash and bullets start,
// butt goes to the shoulder. hold is 'long', or 'pistol' for guns held out in front with both hands on the grip.
// draw takes the gun pose above, mag draws a loose magazine centred on a point.
export const GUNS = {
  akm: {name: 'AKM', hold: 'long', draw: akm, mag: akmMag, ...AKM},
};
// A gun pose says which gun it is with kind. Without one it is an AKM.
export const gunSpec = (gun) => GUNS[(typeof gun === 'string' ? gun : gun?.kind) ?? 'akm'];
export const drawGun = (gun) => gunSpec(gun).draw(gun);
export const drawMag = (kind, p, ang) => gunSpec(kind).mag?.(p, ang);
