// Every gun, twenty to a page, and a page of very different ones.
import {g} from '../lib/draw.js';
import {GUNS, SHORT, drawGun} from '../guns/index.js';
import {drawCharacter} from '../outfits/index.js';
import {aiming} from './outfit-sheet.js';

export const SHOWCASE = ['ak-74m', 'aks-74u', 'm4a1', 'mp5', 'p90', 'mosin-sniper', 'svds', 'mp-133', 'pkm', 'glock-17', 'tt', 'rsh-12', 'msgl', 'rpk-16', 'aug-a1'];
const PER_PAGE = 20, all = Object.values(SHORT);
export const PAGES = Math.ceil(all.length / PER_PAGE);

function sheet(ids, cols, rows, zoom, text) {
  g.fillStyle = '#8d9289';
  g.fillRect(0, 0, 1280, 720);
  const w = 1280 / cols, h = 720 / rows;
  ids.forEach((id, i) => {
    const gun = GUNS[id] ?? GUNS[SHORT[id]], x0 = gun.butt ? Math.min(gun.butt[0], -30) : -24, x1 = gun.muzzle[0];
    const k = gun.butt ? zoom : zoom * 1.5, cx = (i % cols + 0.5) * w, cy = (Math.floor(i / cols) + 0.34) * h;
    g.save();
    g.translate(cx, cy);
    g.scale(k, k);
    drawGun({id, p: [-(x0 + x1) / 2, 0], ang: 0});
    g.restore();
    g.fillStyle = '#1c1a1a';
    g.font = `600 ${text}px sans-serif`;
    g.textAlign = 'center';
    g.fillText(gun.name, cx, (Math.floor(i / cols) + 1) * h - 8);
  });
}
export const showcase = () => sheet(SHOWCASE, 3, 5, 1.2, 15);
// One page a second.
export const drawSheets = (t) => { const p = Math.min(PAGES - 1, Math.floor(t)); sheet(all.slice(p * PER_PAGE, (p + 1) * PER_PAGE), 4, 5, 0.96, 14); };

// Each type of gun in a character's hands.
const HELD = [['usec', 'm4a1'], ['bear', 'ak-12'], ['worker', 'mp-133'], ['masked', 'tt'], ['drifter', 'mosin-infantry'], ['usec', 'p90'], ['bear', 'pkm'],
  ['usec', 'axmc'], ['butcher', 'mp-43-sawn'], ['bear', 'rsh-12'], ['usec', 'msgl'], ['masked', 'aks-74u'], ['worker', 'rshg-2'], ['drifter', 'flare-red']];
export function inHands() {
  g.fillStyle = '#a9a79f';
  g.fillRect(0, 0, 1280, 720);
  HELD.forEach(([who, id], i) => {
    g.save();
    g.translate(76 + (i % 7) * 180, i < 7 ? 310 : 670);
    g.scale(0.5, 0.5);
    drawCharacter(who, aiming(id));
    g.restore();
  });
}
