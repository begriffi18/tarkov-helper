// The colours and fabrics of whoever is being drawn now. The body and every clothing piece read them from C.
import {g} from '../lib/draw.js';

export const BEN = {
  SKIN: '#e9b992', SKIND: '#cc9270', HAIR: '#6b4228', HAIRL: '#8d5c38', // arms, and Ben's own face and hair
  FACE: '#dcae8c', FACED: '#b98767', BEARD: 'rgba(52,38,30,.42)', BEARDC: '#7a5236', BEARDL: '#563722', // everyone else's face
  VEST: '#33343a', VESTD: '#222327', VESTL: '#4b4d55', CLOTH: () => plaid(), // the top, and the sleeves or shirt
  PANTS: '#3d434b', PANTSD: '#2b3037', PANTSH: '#2b3037', PANTSF: '#20242a', KNEE: '#2a2d32', KNEED: '#1f2226',
  BOOT: '#2a2624', BOOTD: '#1e1b1a', GLOVE: '#d8d4c6', GLOVED: '#b0ab9b', CUFF: '#bdb8a8', CUFFD: '#8f8a7c', NECK: '#17191d',
  RIG: '#5d6143', RIGD: '#474a33', PACK: '#6f6444', PACKD: '#544b33', PACKL: '#7b7050',
  HAT: '#3e4538', HATD: '#2c3228', HATL: '#4d5545', MASK: '#303236', MASKD: '#1f2023', MASKL: '#4a4d52', SET: '#5b5d4c',
};
export let C = BEN;
// Put a set of colours on. Fabrics are functions, made fresh so each character can pin its own.
export function wear(colors) {
  C = {};
  for (const [k, v] of Object.entries({...BEN, ...colors})) C[k] = typeof v === 'function' ? v() : v;
}

const tiles = new Map();
function fabric(key, size, paint) {
  if (!tiles.has(key)) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    paint(c.getContext('2d'));
    tiles.set(key, c);
  }
  return g.createPattern(tiles.get(key), 'repeat');
}
export const plaid = () => fabric('plaid', 26, (x) => {
  const box = (c, ...r) => { x.fillStyle = c; x.fillRect(...r); };
  box('#b23a2e', 0, 0, 26, 26);
  box('rgba(30,10,10,.55)', 3, 0, 9, 26); box('rgba(30,10,10,.55)', 0, 3, 26, 9);
  box('rgba(255,170,140,.45)', 19, 0, 2, 26); box('rgba(255,170,140,.45)', 0, 19, 26, 2);
});
// Blotchy camouflage. blots are the colours laid over the base, in order.
export const camo = (base, ...blots) => () => fabric([base, ...blots].join(), 72, (x) => {
  const rnd = (i) => { const v = Math.sin(i * 91.7 + 13.1) * 43758.5; return v - Math.floor(v); };
  x.fillStyle = base;
  x.fillRect(0, 0, 72, 72);
  blots.forEach((c, n) => {
    x.fillStyle = c;
    for (let i = 0; i < 6; i++) {
      const k = n * 50 + i * 7, cx = rnd(k) * 72, cy = rnd(k + 1) * 72, r = 8 + rnd(k + 2) * 7;
      // repeat over the edges so the tile has no seams
      for (const dx of [-72, 0, 72]) for (const dy of [-72, 0, 72]) {
        x.beginPath();
        for (let j = 0; j < 9; j++) { const a = j / 9 * 6.283, q = r * (0.55 + 0.6 * rnd(k + 3 + j)); x.lineTo(cx + dx + Math.cos(a) * q * 1.5, cy + dy + Math.sin(a) * q * 0.7); }
        x.fill();
      }
    }
  });
});
// Lock a fabric pattern to a bone, so it moves and turns with the body instead of staying put on screen.
export function pin(cloth,a,b){if(cloth&&cloth.setTransform)cloth.setTransform(new DOMMatrix().translate(a[0],a[1]).rotate(Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI))}
